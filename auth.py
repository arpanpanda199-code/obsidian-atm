
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from database import get_db
from models import Customer
from dependencies import get_current_customer
from schemas import CustomerCreate, CustomerResponse
from security import hash_password, verify_password, create_access_token


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# ==========================================
# CUSTOMER REGISTRATION
# ==========================================

@router.post("/register", status_code=status.HTTP_201_CREATED)
def register_customer(
    customer_data: CustomerCreate,
    db: Session = Depends(get_db)
):
    email = customer_data.email.strip().lower()
    phone = customer_data.phone.strip() if customer_data.phone else None

    existing_customer = (
        db.query(Customer)
        .filter(Customer.email == email)
        .first()
    )

    if existing_customer:
        raise HTTPException(
            status_code=400,
            detail="Email is already registered"
        )

    if phone:
        existing_phone = (
            db.query(Customer)
            .filter(Customer.phone == phone)
            .first()
        )

        if existing_phone:
            raise HTTPException(
                status_code=400,
                detail="Phone number is already registered"
            )

    new_customer = Customer(
        full_name=customer_data.full_name.strip(),
        email=email,
        phone=phone,
        password_hash=hash_password(customer_data.password),
        role="customer"
    )

    try:
        db.add(new_customer)
        db.commit()
        db.refresh(new_customer)

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not register customer"
        )

    return {
        "message": "Customer registered successfully",
        "customer_id": new_customer.id,
        "full_name": new_customer.full_name,
        "email": new_customer.email
    }


# ==========================================
# CUSTOMER LOGIN
# ==========================================

@router.post("/login")
def login_customer(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    email = form_data.username.strip().lower()

    customer = (
        db.query(Customer)
        .filter(Customer.email == email)
        .first()
    )

    if not customer or not verify_password(
        form_data.password,
        customer.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    access_token = create_access_token(
        data={"sub": str(customer.id)}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


# ==========================================
# CURRENT CUSTOMER PROFILE
# ==========================================

@router.get("/me", response_model=CustomerResponse)
def get_me(customer: Customer = Depends(get_current_customer)):
    return customer
