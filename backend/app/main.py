from datetime import datetime, timezone
from decimal import Decimal

from bson import ObjectId
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pymongo.errors import OperationFailure

from app.config import settings
from app.database import bills_collection, classes_collection, client, payments_collection, students_collection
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
    revision = updates.pop("fees_revision", None)
    query = {"_id": ObjectId(student_id)}
    if "fees" in updates:
        if updates["fees"] is None:
            raise HTTPException(status_code=422, detail="Fees cannot be null")
        updates["fees"] = compute_fee_totals(updates["fees"])
        if revision == 0:
            query["$or"] = [{"fees_revision": 0}, {"fees_revision": {"$exists": False}}]
        elif revision is not None:
            query["fees_revision"] = revision
    if not updates:
        raise HTTPException(status_code=400, detail="No updates provided")
    update = {"$set": updates}
    if "fees" in updates:
        update["$inc"] = {"fees_revision": 1}
    result = await students_collection.update_one(query, update)
    if result.matched_count == 0:
        if "fees" in updates and revision is not None and await students_collection.find_one({"_id": query["_id"]}):
            raise HTTPException(status_code=409, detail="Fees changed since this form was opened. Reopen the form and retry.")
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


async def run_payment_transaction(operation):
    try:
        async with await client.start_session() as session:
            return await session.with_transaction(operation)
    except OperationFailure as error:
        if error.code == 20:
            raise HTTPException(status_code=503, detail="Payment writes require a MongoDB replica set") from error
        raise


async def adjust_student_fees(payment: dict, change: Decimal, session) -> dict:
    student_id = payment.get("studentId", "")
    if not ObjectId.is_valid(student_id):
        raise HTTPException(status_code=400, detail="Invalid student id")
    student = await students_collection.find_one({"_id": ObjectId(student_id)}, session=session)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    fee_type = payment.get("feeType")
    if fee_type not in {"tuition", "books", "dress", "bus"}:
        raise HTTPException(status_code=422, detail="Invalid fee type")
    fees = student.get("fees") or {}
    fee = fees.get(fee_type) or {}
    total = Decimal(str(fee.get("total", 0)))
    paid = Decimal(str(fee.get("paid", 0))) + change
    if paid < 0 or (change > 0 and paid > total):
        raise HTTPException(status_code=409, detail="Payment would make the fee balance invalid")
    await students_collection.update_one(
        {"_id": student["_id"]},
        {"$set": {f"fees.{fee_type}": {
            **fee, "total": float(total), "paid": float(paid),
            "balance": float(max(total - paid, 0)),
        }}, "$inc": {"fees_revision": 1}},
        session=session,
    )
    return student


@app.post("/payments", status_code=201)
async def create_payment(payload: PaymentCreate) -> dict:
    data = payload.model_dump(mode="json")
    request_id = data.pop("request_id")
    payment_id = ObjectId(payload.request_id.hex[:24]) if payload.request_id else ObjectId()

    async def record(session):
        if request_id:
            existing = await payments_collection.find_one({"_id": payment_id}, session=session)
            if existing:
                if existing.get("request_id") != request_id or any(
                    existing[key] != data[key] for key in ("studentId", "feeType", "amount", "date", "method")
                ):
                    raise HTTPException(status_code=409, detail="Payment request ID has already been used")
                return serialize_document(existing)
        student = await adjust_student_fees(data, Decimal(str(data["amount"])), session)
        payment = {
            **data,
            "_id": payment_id,
            "receiptNo": f"PAY-{payment_id}",
            "request_id": request_id,
            "studentName": student["name"],
            "class_name": student["class_name"],
            "division": student.get("division"),
            "roll_number": student["roll_number"],
        }
        await payments_collection.insert_one(payment, session=session)
        return serialize_document(payment)

    return await run_payment_transaction(record)


@app.patch("/payments/{payment_id}")
async def update_payment(payment_id: str, payload: PaymentUpdate) -> dict:
    if not ObjectId.is_valid(payment_id):
        raise HTTPException(status_code=400, detail="Invalid payment id")
    updates = payload.model_dump(mode="json", exclude_none=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No updates provided")
    query = {"_id": ObjectId(payment_id)}

    async def update(session):
        payment = await payments_collection.find_one(query, session=session)
        if not payment:
            raise HTTPException(status_code=404, detail="Payment not found")
        if "amount" in updates:
            change = Decimal(str(updates["amount"])) - Decimal(str(payment["amount"]))
            if change:
                await adjust_student_fees(payment, change, session)
        await payments_collection.update_one(query, {"$set": updates}, session=session)
        return serialize_document({**payment, **updates})

    return await run_payment_transaction(update)


@app.delete("/payments/{payment_id}", status_code=204)
async def delete_payment(payment_id: str) -> None:
    if not ObjectId.is_valid(payment_id):
        raise HTTPException(status_code=400, detail="Invalid payment id")
    query = {"_id": ObjectId(payment_id)}

    async def remove(session):
        payment = await payments_collection.find_one(query, session=session)
        if not payment:
            raise HTTPException(status_code=404, detail="Payment not found")
        await adjust_student_fees(payment, -Decimal(str(payment["amount"])), session)
        await payments_collection.delete_one(query, session=session)

    await run_payment_transaction(remove)


@app.get("/bills")
async def get_bills() -> list[dict]:
    cursor = bills_collection.find({}).sort("issuedAt", -1)
    return [serialize_document(item) async for item in cursor]


@app.post("/students/{student_id}/bills", status_code=201)
async def issue_bill(student_id: str) -> dict:
    student = await get_student(student_id)
    bill_id = ObjectId()
    bill = {
        "_id": bill_id,
        "receiptNo": f"BILL-{bill_id}",
        "studentId": student_id,
        "studentName": student["name"],
        "class_name": student["class_name"],
        "division": student.get("division"),
        "roll_number": student["roll_number"],
        "issuedAt": datetime.now(timezone.utc).isoformat(),
        "student": student,
    }
    await bills_collection.insert_one(bill)
    return serialize_document(bill)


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