
from sqlalchemy import (
    Column,
    Integer,
    String,
    Numeric,
    DateTime,
    ForeignKey,
    CheckConstraint,
    func,
)
from sqlalchemy.orm import relationship

from database import Base


# ==========================================
# CUSTOMER TABLE
# ==========================================

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String(100), nullable=False)

    email = Column(
        String(150),
        unique=True,
        nullable=False,
        index=True
    )

    phone = Column(String(20), unique=True, nullable=True)

    password_hash = Column(String(255), nullable=False)

    role = Column(String(20), nullable=False, default="customer")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    accounts = relationship(
        "Account",
        back_populates="customer",
        cascade="all, delete-orphan"
    )


# ==========================================
# ACCOUNT TABLE
# ==========================================

class Account(Base):
    __tablename__ = "accounts"

    __table_args__ = (
        CheckConstraint(
            "balance >= 0",
            name="check_account_balance"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    account_number = Column(
        String(20),
        unique=True,
        nullable=False,
        index=True
    )

    customer_id = Column(
        Integer,
        ForeignKey("customers.id"),
        nullable=False
    )

    balance = Column(
        Numeric(12, 2),
        nullable=False,
        default=0.00
    )

    status = Column(
        String(20),
        nullable=False,
        default="active"
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    customer = relationship(
        "Customer",
        back_populates="accounts"
    )

    outgoing_transactions = relationship(
        "Transaction",
        foreign_keys="Transaction.from_account_id",
        back_populates="sender"
    )

    incoming_transactions = relationship(
        "Transaction",
        foreign_keys="Transaction.to_account_id",
        back_populates="receiver"
    )


# ==========================================
# TRANSACTION TABLE
# ==========================================

class Transaction(Base):
    __tablename__ = "transactions"

    __table_args__ = (
        CheckConstraint(
            "amount > 0",
            name="check_transaction_amount"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    transaction_type = Column(
        String(20),
        nullable=False
    )

    amount = Column(
        Numeric(12, 2),
        nullable=False
    )

    from_account_id = Column(
        Integer,
        ForeignKey("accounts.id"),
        nullable=True
    )

    to_account_id = Column(
        Integer,
        ForeignKey("accounts.id"),
        nullable=True
    )

    description = Column(String(255), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    sender = relationship(
        "Account",
        foreign_keys=[from_account_id],
        back_populates="outgoing_transactions"
    )

    receiver = relationship(
        "Account",
        foreign_keys=[to_account_id],
        back_populates="incoming_transactions"
    )
