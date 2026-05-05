from fastapi import APIRouter, Depends, Query
from app.db.mongo import get_db
from app.db.redis import cache_get, cache_set, cache_delete
from app.utils.auth import get_current_user
from app.utils.helpers import serialize_doc, validate_object_id
from datetime import datetime
from bson import ObjectId
from typing import Optional
import json

router = APIRouter(prefix="/alerts", tags=["alerts"])


@router.get("")
async def get_alerts(
    filter: Optional[str] = Query(None, description="all|unread|critical"),
    current_user=Depends(get_current_user)
):
    db = get_db()
    user_id = str(current_user["_id"])
    cache_key = f"alerts:{user_id}"

    # Try cache (only for unfiltered)
    if not filter or filter == "all":
        cached = await cache_get(cache_key)
        if cached:
            return json.loads(cached)

    query = {"user_id": user_id}
    if filter == "unread":
        query["is_read"] = False
    elif filter == "critical":
        query["type"] = "critical"

    alerts = []
    async for a in db.alerts.find(query).sort("created_at", -1).limit(100):
        alerts.append(serialize_doc(a))

    if not filter or filter == "all":
        await cache_set(cache_key, json.dumps(alerts))

    return alerts


@router.put("/{alert_id}/read")
async def mark_alert_read(alert_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])
    oid = validate_object_id(alert_id, "alert_id")
    await db.alerts.update_one(
        {"_id": oid, "user_id": user_id},
        {"$set": {"is_read": True}}
    )
    await cache_delete(f"alerts:{user_id}")
    alert = await db.alerts.find_one({"_id": oid})
    return serialize_doc(alert)


@router.put("/read-all")
async def mark_all_read(current_user=Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])
    result = await db.alerts.update_many(
        {"user_id": user_id, "is_read": False},
        {"$set": {"is_read": True}}
    )
    await cache_delete(f"alerts:{user_id}")
    return {"updated": result.modified_count}


@router.get("/unread-count")
async def unread_count(current_user=Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])
    count = await db.alerts.count_documents({"user_id": user_id, "is_read": False})
    return {"count": count}
