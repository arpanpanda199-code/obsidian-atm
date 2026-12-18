
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from datetime import datetime
from decimal import Decimal
from typing import Optional


# ==========================================
# CUSTOMER REGISTRATION
# ==========================================

class CustomerCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    phone: Optional[str] = Field(default=None, max_length=20)
    password: str = Field(min_length=8, max_length=72)


# ==========================================
# CUSTOMER LOGIN
# ==========================================

class CustomerLogin(BaseModel):
    email: EmailStr
    password: str


# ==========================================
# CUSTOMER RESPONSE
# ==========================================

class CustomerResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    phone: Optional[str] = None
    role: str

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# ACCOUNT RESPONSE
# ==========================================

class AccountResponse(BaseModel):
    id: int
    account_number: str
    balance: Decimal
    status: str

    model_config = ConfigDict(from_attributes=True)


# ==========================================
# DEPOSIT / WITHDRAWAL
# ==========================================

class MoneyRequest(BaseModel):
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)


# ==========================================
# TRANSFER
# ==========================================

class TransferRequest(BaseModel):
    recipient_account_number: str
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)


# ==========================================
# TRANSACTION RESPONSE
# ==========================================

class TransactionResponse(BaseModel):
    id: int
    transaction_type: str
    amount: Decimal
    from_account_id: Optional[int] = None
    to_account_id: Optional[int] = None
    description: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
