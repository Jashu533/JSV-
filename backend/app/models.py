from typing import Optional
from pydantic import BaseModel, Field, field_validator


class FeeItem(BaseModel):
    total: float = Field(default=0, ge=0)
    paid: float = Field(default=0, ge=0)
    balance: float = 0

    @field_validator("balance")
    @classmethod
    def balance_must_not_be_negative(cls, value: float) -> float:
        return max(value, 0)


class FeeDetails(BaseModel):
    tuition: FeeItem
    books: FeeItem
    dress: FeeItem
    bus: FeeItem


class StudentCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    class_name: str = Field(min_length=1, max_length=40)
    division: Optional[str] = Field(default=None, max_length=10)
    phone: str = Field(min_length=7, max_length=20)
    roll_number: str = Field(min_length=1, max_length=20)
    fees: FeeDetails


class StudentUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=80)
    class_name: Optional[str] = Field(default=None, min_length=1, max_length=40)
    division: Optional[str] = Field(default=None, max_length=10)
    phone: Optional[str] = Field(default=None, min_length=7, max_length=20)
    roll_number: Optional[str] = Field(default=None, min_length=1, max_length=20)
    fees: Optional[FeeDetails] = None


class ClassCreate(BaseModel):
    class_name: str = Field(min_length=1, max_length=40)
    teacher: str = Field(min_length=2, max_length=80)
    division: str = Field(default="A", max_length=20)


class ClassUpdate(BaseModel):
    class_name: Optional[str] = Field(default=None, min_length=1, max_length=40)
    teacher: Optional[str] = Field(default=None, min_length=2, max_length=80)
    division: Optional[str] = Field(default=None, max_length=20)


# ── Payment models ─────────────────────────────────────────────────────────────

class PaymentCreate(BaseModel):
    studentId: str
    studentName: str
    class_name: str
    division: Optional[str] = None
    roll_number: str
    date: str                          # ISO date string e.g. "2025-06-01"
    feeType: str                       # tuition | books | dress | bus
    feeLabel: str                      # "Tuition Fee" etc.
    amount: float = Field(gt=0)
    method: str                        # Cash | UPI | Cheque | Bank Transfer


class PaymentUpdate(BaseModel):
    amount: Optional[float] = Field(default=None, gt=0)
    date: Optional[str] = None
    method: Optional[str] = None