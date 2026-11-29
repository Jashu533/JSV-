from motor.motor_asyncio import AsyncIOMotorClient

from app.config import settings


client = AsyncIOMotorClient(settings.mongodb_uri)
database = client[settings.mongodb_db]

students_collection = database["students"]
classes_collection = database["classes"]
payments_collection = database["payments"]

bills_collection = database["bills"]
