from fastapi import APIRouter, Depends
from app.db.mongo import get_db
from app.db.redis import cache_get, cache_set
from app.utils.auth import get_current_user
from app.utils.helpers import serialize_doc
from datetime import datetime
from bson import ObjectId
import json

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("")
async def get_dashboard(current_user=Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])
    cache_key = f"dashboard:{user_id}"

    cached = await cache_get(cache_key)
    if cached:
        return json.loads(cached)

    now = datetime.utcnow()

    # Build task query scope
    if current_user["role"] == "admin":
        task_query = {}
    else:
        member_projects = []
        async for p in db.projects.find({"members.user_id": user_id}):
            member_projects.append(str(p["_id"]))
        task_query = {"project_id": {"$in": member_projects}}

    total = await db.tasks.count_documents(task_query)
    completed = await db.tasks.count_documents({**task_query, "status": "done"})
    in_progress = await db.tasks.count_documents({**task_query, "status": "in_progress"})
    todo = await db.tasks.count_documents({**task_query, "status": "todo"})
    overdue = await db.tasks.count_documents({
        **task_query,
        "deadline": {"$lt": now},
        "status": {"$ne": "done"}
    })
    my_tasks = await db.tasks.count_documents({**task_query, "assigned_to": user_id})

    # Recent activity
    recent_logs = []
    async for log in db.activity_logs.find().sort("timestamp", -1).limit(10):
        log_dict = serialize_doc(log)
        # Enrich with user name
        try:
            u = await db.users.find_one({"_id": ObjectId(log["user_id"])})
            if u:
                log_dict["user_name"] = u.get("name", "Unknown")
        except Exception:
            log_dict["user_name"] = "Unknown"
        recent_logs.append(log_dict)

    # Project stats
    project_stats = []
    async for p in db.projects.find({"members.user_id": user_id} if current_user["role"] != "admin" else {}).limit(5):
        pid = str(p["_id"])
        count = await db.tasks.count_documents({"project_id": pid})
        done_count = await db.tasks.count_documents({"project_id": pid, "status": "done"})
        project_stats.append({
            "id": pid,
            "name": p.get("name", ""),
            "task_count": count,
            "done_count": done_count,
        })

    stats = {
        "total_tasks": total,
        "completed": completed,
        "in_progress": in_progress,
        "todo": todo,
        "overdue": overdue,
        "my_tasks": my_tasks,
        "recent_activity": recent_logs,
        "project_stats": project_stats,
    }

    await cache_set(cache_key, json.dumps(stats))
    return stats


@router.get("/activity")
async def get_activity(current_user=Depends(get_current_user)):
    db = get_db()
    logs = []
    async for log in db.activity_logs.find().sort("timestamp", -1).limit(50):
        log_dict = serialize_doc(log)
        try:
            u = await db.users.find_one({"_id": ObjectId(log["user_id"])})
            if u:
                log_dict["user_name"] = u.get("name", "Unknown")
        except Exception:
            log_dict["user_name"] = "Unknown"
        logs.append(log_dict)
    return logs
