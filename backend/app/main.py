from bson import ObjectId
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import classes_collection, students_collection
from app.models import ClassCreate, StudentCreate, StudentUpdate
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
    {"class_name": "1st Class", "teacher": "Mrs. Sarah Johnson"},
    {"class_name": "2nd Class", "teacher": "Mr. Michael Brown"},
    {"class_name": "3rd Class", "teacher": "Mrs. Emily Davis"},
    {"class_name": "4th Class", "teacher": "Mr. David Wilson"},
    {"class_name": "5th Class", "teacher": "Mrs. Jessica Taylor"},
]


@app.on_event("startup")
async def seed_classes() -> None:
    if await classes_collection.count_documents({}) == 0:
        await classes_collection.insert_many(DEFAULT_CLASSES)


@app.get("/health")
async def health() -> dict:
    return {"status": "ok"}


@app.get("/classes")
async def get_classes() -> list[dict]:
    cursor = classes_collection.find({}).sort("class_name", 1)
    return [serialize_document(item) async for item in cursor]


@app.post("/classes", status_code=201)
async def create_class(payload: ClassCreate) -> dict:
    data = payload.model_dump()
    existing = await classes_collection.find_one({"class_name": data["class_name"]})
    if existing:
        raise HTTPException(status_code=409, detail="Class already exists")
    result = await classes_collection.insert_one(data)
    created = await classes_collection.find_one({"_id": result.inserted_id})
    return serialize_document(created)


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
