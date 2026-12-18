
from decimal import Decimal
import secrets

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from database import get_db
from models import Account, Transaction, Customer
from dependencies import get_current_customer
from schemas import MoneyRequest, TransferRequest


router = APIRouter(
    prefix="/accounts",
    tags=["Bank Accounts"]
)


# ==========================================
# ACCOUNT NUMBER GENERATOR
# ==========================================

def generate_account_number():
    return str(secrets.randbelow(900000000000) + 100000000000)


# ==========================================
# CREATE BANK ACCOUNT
# ==========================================

@router.post("/create")
def create_account(
    db: Session = Depends(get_db),
    customer: Customer = Depends(get_current_customer)
):
    for attempt in range(5):
        account_number = generate_account_number()

        existing = (
            db.query(Account)
            .filter(Account.account_number == account_number)
            .first()
        )

        if not existing:
            break
    else:
        raise HTTPException(
            status_code=500,
            detail="Could not generate account number"
        )

    new_account = Account(
        account_number=account_number,
        customer_id=customer.id,
        balance=Decimal("0.00"),
        status="active"
    )

    try:
        db.add(new_account)
        db.commit()
        db.refresh(new_account)

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not create account"
        )

    return {
        "message": "Account created successfully",
        "account_number": new_account.account_number,
        "balance": str(new_account.balance)
    }


# ==========================================
# VIEW MY ACCOUNTS
# ==========================================

@router.get("/my-accounts")
def get_my_accounts(
    db: Session = Depends(get_db),
    customer: Customer = Depends(get_current_customer)
):
    accounts = (
        db.query(Account)
        .filter(Account.customer_id == customer.id)
        .all()
    )

    return [
        {
            "account_number": account.account_number,
            "balance": str(account.balance),
            "status": account.status
        }
        for account in accounts
    ]


# ==========================================
# DEPOSIT MONEY
# ==========================================

@router.post("/{account_number}/deposit")
def deposit_money(
    account_number: str,
    request: MoneyRequest,
    db: Session = Depends(get_db),
    customer: Customer = Depends(get_current_customer)
):
    account = (
        db.query(Account)
        .filter(
            Account.account_number == account_number,
            Account.customer_id == customer.id
        )
        .with_for_update()
        .first()
    )

    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    if account.status != "active":
        raise HTTPException(status_code=400, detail="Account is not active")

    account.balance += request.amount

    transaction = Transaction(
        transaction_type="deposit",
        amount=request.amount,
        to_account_id=account.id,
        description="Cash deposit"
    )

    try:
        db.add(transaction)
        db.commit()
        db.refresh(account)

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(status_code=500, detail="Deposit failed")

    return {
        "message": "Deposit successful",
        "new_balance": str(account.balance)
    }


# ==========================================
# WITHDRAW MONEY
# ==========================================

@router.post("/{account_number}/withdraw")
def withdraw_money(
    account_number: str,
    request: MoneyRequest,
    db: Session = Depends(get_db),
    customer: Customer = Depends(get_current_customer)
):
    account = (
        db.query(Account)
        .filter(
            Account.account_number == account_number,
            Account.customer_id == customer.id
        )
        .with_for_update()
        .first()
    )

    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    if account.status != "active":
        raise HTTPException(status_code=400, detail="Account is not active")

    if account.balance < request.amount:
        raise HTTPException(status_code=400, detail="Insufficient balance")

    account.balance -= request.amount

    transaction = Transaction(
        transaction_type="withdrawal",
        amount=request.amount,
        from_account_id=account.id,
        description="Cash withdrawal"
    )

    try:
        db.add(transaction)
        db.commit()
        db.refresh(account)

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(status_code=500, detail="Withdrawal failed")

    return {
        "message": "Withdrawal successful",
        "new_balance": str(account.balance)
    }


# ==========================================
# TRANSFER MONEY
# ==========================================

@router.post("/{account_number}/transfer")
def transfer_money(
    account_number: str,
    request: TransferRequest,
    db: Session = Depends(get_db),
    customer: Customer = Depends(get_current_customer)
):
    if account_number == request.recipient_account_number:
        raise HTTPException(
            status_code=400,
            detail="Cannot transfer to the same account"
        )

    sender = (
        db.query(Account)
        .filter(
            Account.account_number == account_number,
            Account.customer_id == customer.id
        )
        .first()
    )

    if not sender:
        raise HTTPException(status_code=404, detail="Sender account not found")

    recipient = (
        db.query(Account)
        .filter(
            Account.account_number == request.recipient_account_number
        )
        .first()
    )

    if not recipient:
        raise HTTPException(status_code=404, detail="Recipient account not found")

    # Lock both accounts in a consistent order.
    account_ids = sorted([sender.id, recipient.id])

    locked_accounts = (
        db.query(Account)
        .filter(Account.id.in_(account_ids))
        .order_by(Account.id)
        .with_for_update()
        .all()
    )

    accounts_by_id = {account.id: account for account in locked_accounts}

    sender = accounts_by_id[sender.id]
    recipient = accounts_by_id[recipient.id]

    if sender.status != "active" or recipient.status != "active":
        raise HTTPException(status_code=400, detail="Both accounts must be active")

    if sender.balance < request.amount:
        raise HTTPException(status_code=400, detail="Insufficient balance")

    sender.balance -= request.amount
    recipient.balance += request.amount

    transaction = Transaction(
        transaction_type="transfer",
        amount=request.amount,
        from_account_id=sender.id,
        to_account_id=recipient.id,
        description="Bank account transfer"
    )

    try:
        db.add(transaction)
        db.commit()

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(status_code=500, detail="Transfer failed")

    return {
        "message": "Transfer successful",
        "sender_balance": str(sender.balance),
        "recipient_account": recipient.account_number
    }


# ==========================================
# TRANSACTION HISTORY
# ==========================================

@router.get("/{account_number}/transactions")
def get_transaction_history(
    account_number: str,
    db: Session = Depends(get_db),
    customer: Customer = Depends(get_current_customer)
):
    account = (
        db.query(Account)
        .filter(
            Account.account_number == account_number,
            Account.customer_id == customer.id
        )
        .first()
    )

    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    transactions = (
        db.query(Transaction)
        .filter(
            (Transaction.from_account_id == account.id)
            | (Transaction.to_account_id == account.id)
        )
        .order_by(Transaction.created_at.desc(), Transaction.id.desc())
        .all()
    )

    return [
        {
            "transaction_id": transaction.id,
            "type": transaction.transaction_type,
            "amount": str(transaction.amount),
            "direction": (
                "in"
                if transaction.to_account_id == account.id
                and transaction.from_account_id != account.id
                else "out"
            ),
            "description": transaction.description,
            "date": transaction.created_at
        }
        for transaction in transactions
    ]
