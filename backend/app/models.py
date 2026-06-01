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
    bus: FeeItem  # ← ADD THIS — it was missing!


class StudentCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    class_name: str = Field(min_length=1, max_length=40)
    division: Optional[str] = Field(default=None, max_length=10)  # ← ADD THIS
    phone: str = Field(min_length=7, max_length=20)
    roll_number: str = Field(min_length=1, max_length=20)
    fees: FeeDetails


class StudentUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=80)
    class_name: Optional[str] = Field(default=None, min_length=1, max_length=40)
    division: Optional[str] = Field(default=None, max_length=10)  # ← ADD THIS
    phone: Optional[str] = Field(default=None, min_length=7, max_length=20)
    roll_number: Optional[str] = Field(default=None, min_length=1, max_length=20)
    fees: Optional[FeeDetails] = None


class ClassCreate(BaseModel):
    class_name: str = Field(min_length=1, max_length=40)
    teacher: str = Field(min_length=2, max_length=80)