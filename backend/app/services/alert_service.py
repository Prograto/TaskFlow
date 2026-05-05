from datetime import datetime
from bson import ObjectId
from app.db.mongo import get_db
from app.db.redis import cache_delete
import logging

logger = logging.getLogger(__name__)


async def create_alert(
    user_id: str,
    message: str,
    alert_type: str = "info",
    related_task_id: str = None
):
    db = get_db()
    if db is None:
        return None
    alert = {
        "user_id": user_id,
        "message": message,
        "type": alert_type,
        "is_read": False,
        "related_task_id": related_task_id,
        "created_at": datetime.utcnow(),
    }
    result = await db.alerts.insert_one(alert)
    alert["_id"] = result.inserted_id
    # Invalidate alerts cache for this user
    await cache_delete(f"alerts:{user_id}")
    return alert


async def log_activity(
    user_id: str,
    action: str,
    entity_type: str,
    entity_id: str
):
    db = get_db()
    if db is None:
        return
    log = {
        "user_id": user_id,
        "action": action,
        "entity_type": entity_type,
        "entity_id": entity_id,
        "timestamp": datetime.utcnow(),
    }
    await db.activity_logs.insert_one(log)


async def check_deadline_alerts():
    """Cron job: check for tasks with near/past deadlines."""
    from datetime import timedelta
    db = get_db()
    if db is None:
        return
    now = datetime.utcnow()
    soon = now + timedelta(hours=24)

    # Tasks due within 24 hours (not done)
    async for task in db.tasks.find({
        "deadline": {"$gte": now, "$lte": soon},
        "status": {"$ne": "done"}
    }):
        if task.get("assigned_to"):
            existing = await db.alerts.find_one({
                "user_id": task["assigned_to"],
                "related_task_id": str(task["_id"]),
                "type": "warning",
                "created_at": {"$gte": now - timedelta(hours=12)}
            })
            if not existing:
                await create_alert(
                    user_id=task["assigned_to"],
                    message=f"Task '{task['title']}' is due within 24 hours!",
                    alert_type="warning",
                    related_task_id=str(task["_id"])
                )

    # Overdue tasks
    async for task in db.tasks.find({
        "deadline": {"$lt": now},
        "status": {"$ne": "done"}
    }):
        if task.get("assigned_to"):
            existing = await db.alerts.find_one({
                "user_id": task["assigned_to"],
                "related_task_id": str(task["_id"]),
                "type": "critical",
                "created_at": {"$gte": now - timedelta(hours=6)}
            })
            if not existing:
                await create_alert(
                    user_id=task["assigned_to"],
                    message=f"Task '{task['title']}' is overdue!",
                    alert_type="critical",
                    related_task_id=str(task["_id"])
                )
