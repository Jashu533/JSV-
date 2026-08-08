from bson import ObjectId
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import classes_collection, students_collection, payments_collection
from app.models import ClassCreate, ClassUpdate, StudentCreate, StudentUpdate, PaymentCreate, PaymentUpdate
from app.utils import compute_fee_totals, serialize_document

app = FastAPI(title="Jeevana Sai Vidyalaya School Fee Management")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_origin,
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DEFAULT_CLASSES = [
    {"class_name": "1st Class", "teacher": "Mrs. Sarah Johnson", "division": "A"},
    {"class_name": "2nd Class", "teacher": "Mr. Michael Brown", "division": "A"},
    {"class_name": "3rd Class", "teacher": "Mrs. Emily Davis", "division": "A"},
    {"class_name": "4th Class", "teacher": "Mr. David Wilson", "division": "A"},
    {"class_name": "5th Class", "teacher": "Mrs. Jessica Taylor", "division": "A"},
]

# Controls table sort order for GET /classes (Mongo can't sort "1st, 2nd, 3rd..."
# alphabetically without this, since "10th" would sort before "2nd").
CLASS_ORDER = [
    "1st Class",
    "2nd Class",
    "3rd Class",
    "4th Class",
    "5th Class",
    "6th Class",
    "7th Class",
]


def class_sort_key(item: dict) -> tuple:
    name = item.get("class_name", "")
    idx = CLASS_ORDER.index(name) if name in CLASS_ORDER else len(CLASS_ORDER)
    return (idx, item.get("division", ""))


@app.on_event("startup")
async def seed_classes() -> None:
    if await classes_collection.count_documents({}) == 0:
        await classes_collection.insert_many(DEFAULT_CLASSES)


@app.get("/health")
async def health() -> dict:
    return {"status": "ok"}


@app.post("/classes/reset", status_code=200)
async def reset_classes() -> dict:
    """Drop all classes and re-seed with defaults. Useful for dev reset."""
    await classes_collection.delete_many({})
    await classes_collection.insert_many(
        [dict(c) for c in DEFAULT_CLASSES]  # fresh copy each time
    )
    cursor = classes_collection.find({})
    result = sorted([serialize_document(item) async for item in cursor], key=class_sort_key)
    return {"message": "Classes reset to defaults", "classes": result}


# ── Classes ────────────────────────────────────────────────────────────────────

@app.get("/classes")
async def get_classes() -> list[dict]:
    cursor = classes_collection.find({})
    items = [serialize_document(item) async for item in cursor]
    return sorted(items, key=class_sort_key)


@app.post("/classes", status_code=201)
async def create_class(payload: ClassCreate) -> dict:
    data = payload.model_dump()
    existing = await classes_collection.find_one(
        {"class_name": data["class_name"], "division": data["division"]}
    )
    if existing:
        raise HTTPException(status_code=409, detail="This class and division already exists")
    result = await classes_collection.insert_one(data)
    created = await classes_collection.find_one({"_id": result.inserted_id})
    return serialize_document(created)


@app.patch("/classes/{class_id}")
async def update_class(class_id: str, payload: ClassUpdate) -> dict:
    if not ObjectId.is_valid(class_id):
        raise HTTPException(status_code=400, detail="Invalid class id")
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items()}
    if not updates:
        raise HTTPException(status_code=400, detail="No updates provided")

    # If class_name or division is changing, make sure the new combo isn't
    # already taken by a different class document.
    if "class_name" in updates or "division" in updates:
        current = await classes_collection.find_one({"_id": ObjectId(class_id)})
        if not current:
            raise HTTPException(status_code=404, detail="Class not found")
        check_name = updates.get("class_name", current["class_name"])
        check_division = updates.get("division", current["division"])
        duplicate = await classes_collection.find_one(
            {
                "class_name": check_name,
                "division": check_division,
                "_id": {"$ne": ObjectId(class_id)},
            }
        )
        if duplicate:
            raise HTTPException(status_code=409, detail="This class and division already exists")

    result = await classes_collection.update_one(
        {"_id": ObjectId(class_id)}, {"$set": updates}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Class not found")
    updated = await classes_collection.find_one({"_id": ObjectId(class_id)})
    return serialize_document(updated)


@app.delete("/classes/{class_id}", status_code=204)
async def delete_class(class_id: str) -> None:
    if not ObjectId.is_valid(class_id):
        raise HTTPException(status_code=400, detail="Invalid class id")
    result = await classes_collection.delete_one({"_id": ObjectId(class_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Class not found")


# ── Students ───────────────────────────────────────────────────────────────────

@app.get("/students")
async def get_students(
    class_name: str | None = Query(default=None),
    search: str | None = Query(default=None),
) -> list[dict]:
    query: dict = {}
    if class_name:
        query["class_name"] = class_name
    if search:
        query["name"] = {"$regex": search, "$options": "i"}
    cursor = students_collection.find(query).sort([("class_name", 1), ("roll_number", 1)])
    return [serialize_document(item) async for item in cursor]


@app.get("/students/{student_id}")
async def get_student(student_id: str) -> dict:
    if not ObjectId.is_valid(student_id):
        raise HTTPException(status_code=400, detail="Invalid student id")
    student = await students_collection.find_one({"_id": ObjectId(student_id)})
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return serialize_document(student)


@app.post("/students", status_code=201)
async def create_student(payload: StudentCreate) -> dict:
    data = payload.model_dump()
    data["fees"] = compute_fee_totals(data["fees"])
    duplicate = await students_collection.find_one(
        {"class_name": data["class_name"], "roll_number": data["roll_number"]}
    )
    if duplicate:
        raise HTTPException(status_code=409, detail="Roll number already exists in this class")
    result = await students_collection.insert_one(data)
    created = await students_collection.find_one({"_id": result.inserted_id})
    return serialize_document(created)


@app.patch("/students/{student_id}")
async def update_student(student_id: str, payload: StudentUpdate) -> dict:
    if not ObjectId.is_valid(student_id):
        raise HTTPException(status_code=400, detail="Invalid student id")
    updates = {key: value for key, value in payload.model_dump(exclude_unset=True).items()}
    if "fees" in updates:
        updates["fees"] = compute_fee_totals(updates["fees"])
    if not updates:
        raise HTTPException(status_code=400, detail="No updates provided")
    result = await students_collection.update_one({"_id": ObjectId(student_id)}, {"$set": updates})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")
    updated = await students_collection.find_one({"_id": ObjectId(student_id)})
    return serialize_document(updated)


@app.delete("/students/{student_id}", status_code=204)
async def delete_student(student_id: str) -> None:
    if not ObjectId.is_valid(student_id):
        raise HTTPException(status_code=400, detail="Invalid student id")
    result = await students_collection.delete_one({"_id": ObjectId(student_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Student not found")


# ── Payments ───────────────────────────────────────────────────────────────────

@app.get("/payments")
async def get_payments(
    student_id: str | None = Query(default=None),
    search: str | None = Query(default=None),
) -> list[dict]:
    query: dict = {}
    if student_id:
        query["studentId"] = student_id
    if search:
        query["studentName"] = {"$regex": search, "$options": "i"}
    cursor = payments_collection.find(query).sort("date", -1)
    return [serialize_document(item) async for item in cursor]


@app.post("/payments", status_code=201)
async def create_payment(payload: PaymentCreate) -> dict:
    data = payload.model_dump()
    count = await payments_collection.count_documents({})
    data["receiptNo"] = f"PAY{str(count + 1001).zfill(5)}"
    result = await payments_collection.insert_one(data)
    created = await payments_collection.find_one({"_id": result.inserted_id})
    return serialize_document(created)


@app.patch("/payments/{payment_id}")
async def update_payment(payment_id: str, payload: PaymentUpdate) -> dict:
    if not ObjectId.is_valid(payment_id):
        raise HTTPException(status_code=400, detail="Invalid payment id")
    updates = {k: v for k, v in payload.model_dump(exclude_unset=True).items()}
    if not updates:
        raise HTTPException(status_code=400, detail="No updates provided")
    result = await payments_collection.update_one(
        {"_id": ObjectId(payment_id)}, {"$set": updates}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Payment not found")
    updated = await payments_collection.find_one({"_id": ObjectId(payment_id)})
    return serialize_document(updated)


@app.delete("/payments/{payment_id}", status_code=204)
async def delete_payment(payment_id: str) -> None:
    if not ObjectId.is_valid(payment_id):
        raise HTTPException(status_code=400, detail="Invalid payment id")
    result = await payments_collection.delete_one({"_id": ObjectId(payment_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Payment not found")


# ── Reports ────────────────────────────────────────────────────────────────────

@app.get("/reports/summary")
async def fee_summary() -> dict:
    students = [item async for item in students_collection.find({})]
    total_fee = 0
    total_paid = 0
    total_balance = 0
    for student in students:
        for fee in student.get("fees", {}).values():
            total_fee += fee.get("total", 0)
            total_paid += fee.get("paid", 0)
            total_balance += fee.get("balance", 0)
    return {
        "students": len(students),
        "total_fee": total_fee,
        "total_paid": total_paid,
        "total_balance": total_balance,
    }