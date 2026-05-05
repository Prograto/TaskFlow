from fastapi import APIRouter, HTTPException, Depends, Query
from app.schemas.schemas import TaskCreate, TaskUpdate, TaskStatusUpdate
from app.db.mongo import get_db
from app.db.redis import cache_delete, cache_delete_pattern
from app.utils.auth import get_current_user
from app.utils.helpers import serialize_doc, validate_object_id
from app.services.alert_service import create_alert, log_activity
from app.services.websocket_manager import ws_manager
from datetime import datetime
from bson import ObjectId
from typing import Optional

router = APIRouter(prefix="/tasks", tags=["tasks"])


async def enrich_task(task: dict, db) -> dict:
    t = serialize_doc(task)
    if t.get("assigned_to"):
        try:
            user = await db.users.find_one({"_id": ObjectId(t["assigned_to"])})
            if user:
                t["assigned_user"] = {"id": str(user["_id"]), "name": user["name"], "email": user["email"]}
        except Exception:
            pass
    if t.get("project_id"):
        try:
            project = await db.projects.find_one({"_id": ObjectId(t["project_id"])})
            if project:
                t["project_name"] = project.get("name", "")
        except Exception:
            pass
    return t


@router.get("")
async def list_tasks(
    project_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    priority: Optional[str] = Query(None),
    assigned_to: Optional[str] = Query(None),
    current_user=Depends(get_current_user)
):
    db = get_db()
    user_id = str(current_user["_id"])
    query = {}

    if current_user["role"] != "admin":
        # Only show tasks in projects the user is a member of
        member_projects = []
        async for p in db.projects.find({"members.user_id": user_id}):
            member_projects.append(str(p["_id"]))
        query["project_id"] = {"$in": member_projects}

    if project_id:
        query["project_id"] = project_id
    if status:
        query["status"] = status
    if priority:
        query["priority"] = priority
    if assigned_to:
        query["assigned_to"] = assigned_to

    tasks = []
    async for task in db.tasks.find(query).sort("created_at", -1):
        tasks.append(await enrich_task(task, db))
    return tasks


@router.post("", status_code=201)
async def create_task(body: TaskCreate, current_user=Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])

    # Validate project
    validate_object_id(body.project_id, "project_id")
    project = await db.projects.find_one({"_id": ObjectId(body.project_id)})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    now = datetime.utcnow()
    task = {
        "title": body.title,
        "description": body.description or "",
        "status": body.status,
        "priority": body.priority,
        "deadline": body.deadline,
        "assigned_to": body.assigned_to,
        "project_id": body.project_id,
        "created_at": now,
        "updated_at": now,
    }
    result = await db.tasks.insert_one(task)
    task_id = str(result.inserted_id)

    # Alerts & logs
    await log_activity(user_id, f"Created task '{body.title}'", "task", task_id)
    if body.assigned_to and body.assigned_to != user_id:
        await create_alert(
            user_id=body.assigned_to,
            message=f"You have been assigned to task: '{body.title}'",
            alert_type="info",
            related_task_id=task_id
        )
        alert_data = {"type": "alert", "message": f"New task assigned: {body.title}", "task_id": task_id}
        await ws_manager.send_to_user(body.assigned_to, alert_data)

    # Invalidate caches
    await cache_delete_pattern(f"dashboard:*")

    task["_id"] = result.inserted_id
    return await enrich_task(task, db)


@router.put("/{task_id}")
async def update_task(task_id: str, body: TaskUpdate, current_user=Depends(get_current_user)):
    db = get_db()
    oid = validate_object_id(task_id, "task_id")
    task = await db.tasks.find_one({"_id": oid})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    user_id = str(current_user["_id"])
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    old_assignee = task.get("assigned_to")

    if updates:
        updates["updated_at"] = datetime.utcnow()
        await db.tasks.update_one({"_id": oid}, {"$set": updates})

        # Alert new assignee
        new_assignee = updates.get("assigned_to")
        if new_assignee and new_assignee != old_assignee:
            await create_alert(
                user_id=new_assignee,
                message=f"You have been assigned to task: '{task['title']}'",
                alert_type="info",
                related_task_id=task_id
            )
            await ws_manager.send_to_user(new_assignee, {
                "type": "alert", "message": f"New task assigned: {task['title']}", "task_id": task_id
            })

        await log_activity(user_id, f"Updated task '{task['title']}'", "task", task_id)
        await cache_delete_pattern("dashboard:*")

    updated = await db.tasks.find_one({"_id": oid})
    return await enrich_task(updated, db)


@router.delete("/{task_id}", status_code=204)
async def delete_task(task_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    oid = validate_object_id(task_id, "task_id")
    task = await db.tasks.find_one({"_id": oid})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    await db.tasks.delete_one({"_id": oid})
    await log_activity(str(current_user["_id"]), f"Deleted task '{task['title']}'", "task", task_id)
    await cache_delete_pattern("dashboard:*")


@router.patch("/{task_id}/status")
async def update_task_status(task_id: str, body: TaskStatusUpdate, current_user=Depends(get_current_user)):
    db = get_db()
    oid = validate_object_id(task_id, "task_id")
    task = await db.tasks.find_one({"_id": oid})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    user_id = str(current_user["_id"])
    await db.tasks.update_one(
        {"_id": oid},
        {"$set": {"status": body.status, "updated_at": datetime.utcnow()}}
    )
    await log_activity(user_id, f"Changed task '{task['title']}' status to {body.status}", "task", task_id)

    # Alert assignee about status change
    if task.get("assigned_to") and task["assigned_to"] != user_id:
        await create_alert(
            user_id=task["assigned_to"],
            message=f"Task '{task['title']}' status changed to {body.status}",
            alert_type="success" if body.status == "done" else "info",
            related_task_id=task_id
        )
        await ws_manager.send_to_user(task["assigned_to"], {
            "type": "status_change", "task_id": task_id, "status": body.status
        })

    await cache_delete_pattern("dashboard:*")
    updated = await db.tasks.find_one({"_id": oid})
    return await enrich_task(updated, db)
