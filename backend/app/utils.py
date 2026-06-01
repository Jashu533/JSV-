from bson import ObjectId


def serialize_document(document: dict) -> dict:
    document["id"] = str(document.pop("_id"))
    return document


def parse_object_id(value: str) -> ObjectId:
    if not ObjectId.is_valid(value):
        raise ValueError("Invalid ObjectId")
    return ObjectId(value)


def compute_fee_totals(fees: dict) -> dict:
    for item in fees.values():
        total = float(item.get("total", 0))
        paid = float(item.get("paid", 0))
        item["balance"] = max(total - paid, 0)
    return fees
