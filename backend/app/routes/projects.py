from fastapi import APIRouter, HTTPException, Depends, status
from app.schemas.schemas import ProjectCreate, ProjectUpdate, ProjectMemberIn
from app.db.mongo import get_db
from app.utils.auth import get_current_user
from app.utils.helpers import serialize_doc, validate_object_id
from app.services.alert_service import log_activity
from datetime import datetime
from bson import ObjectId

router = APIRouter(prefix="/projects", tags=["projects"])


def _project_member_role(project, user_id: str):
    """Return user's role in project or None."""
    for m in project.get("members", []):
        if m.get("user_id") == user_id:
            return m.get("role")
    return None


@router.get("")
async def list_projects(current_user=Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])

    if current_user["role"] == "admin":
        cursor = db.projects.find({})
    else:
        cursor = db.projects.find({"members.user_id": user_id})

    projects = []
    async for p in cursor:
        p_dict = serialize_doc(p)
        # count tasks
        p_dict["task_count"] = await db.tasks.count_documents({"project_id": str(p["_id"])})
        # get creator name
        creator = await db.users.find_one({"_id": p["created_by"]}) if isinstance(p.get("created_by"), ObjectId) else None
        if creator:
            p_dict["creator_name"] = creator.get("name", "")
        projects.append(p_dict)

    return projects


@router.post("", status_code=201)
async def create_project(body: ProjectCreate, current_user=Depends(get_current_user)):
    db = get_db()
    user_id = str(current_user["_id"])
    project = {
        "name": body.name,
        "description": body.description or "",
        "created_by": ObjectId(user_id),
        "members": [{"user_id": user_id, "role": current_user["role"]}],
        "created_at": datetime.utcnow(),
    }
    result = await db.projects.insert_one(project)
    await log_activity(user_id, f"Created project '{body.name}'", "project", str(result.inserted_id))
    project["_id"] = result.inserted_id
    return serialize_doc(project)


@router.put("/{project_id}")
async def update_project(project_id: str, body: ProjectUpdate, current_user=Depends(get_current_user)):
    db = get_db()
    oid = validate_object_id(project_id, "project_id")
    project = await db.projects.find_one({"_id": oid})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    user_id = str(current_user["_id"])
    role = _project_member_role(project, user_id)
    if current_user["role"] != "admin" and role != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    if updates:
        await db.projects.update_one({"_id": oid}, {"$set": updates})
        await log_activity(user_id, f"Updated project", "project", project_id)

    updated = await db.projects.find_one({"_id": oid})
    return serialize_doc(updated)


@router.delete("/{project_id}", status_code=204)
async def delete_project(project_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    oid = validate_object_id(project_id, "project_id")
    project = await db.projects.find_one({"_id": oid})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    user_id = str(current_user["_id"])
    if current_user["role"] != "admin" and str(project.get("created_by")) != user_id:
        raise HTTPException(status_code=403, detail="Not authorized")

    await db.projects.delete_one({"_id": oid})
    await db.tasks.delete_many({"project_id": project_id})
    await log_activity(user_id, f"Deleted project", "project", project_id)


@router.post("/{project_id}/add-member")
async def add_member(project_id: str, body: ProjectMemberIn, current_user=Depends(get_current_user)):
    db = get_db()
    oid = validate_object_id(project_id, "project_id")
    project = await db.projects.find_one({"_id": oid})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    user_id = str(current_user["_id"])
    if current_user["role"] != "admin" and _project_member_role(project, user_id) != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")

    # Check target user exists
    validate_object_id(body.user_id, "user_id")
    target_user = await db.users.find_one({"_id": ObjectId(body.user_id)})
    if not target_user:
        raise HTTPException(status_code=404, detail="User not found")

    # Remove existing membership then add
    await db.projects.update_one(
        {"_id": oid},
        {"$pull": {"members": {"user_id": body.user_id}}}
    )
    await db.projects.update_one(
        {"_id": oid},
        {"$push": {"members": {"user_id": body.user_id, "role": body.role}}}
    )
    await log_activity(user_id, f"Added member to project", "project", project_id)
    updated = await db.projects.find_one({"_id": oid})
    return serialize_doc(updated)
