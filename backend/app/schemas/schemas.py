from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Literal
from datetime import datetime
from bson import ObjectId


class PyObjectId(str):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return str(v)


# ── Auth Schemas ──────────────────────────────────────────────────────────────

class SignupRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: Literal["admin", "member"] = "member"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: dict


class RefreshRequest(BaseModel):
    refresh_token: str


# ── User Schemas ──────────────────────────────────────────────────────────────

class UserOut(BaseModel):
    id: str
    name: str
    email: str
    role: str
    created_at: datetime

    class Config:
        populate_by_name = True


# ── Project Schemas ───────────────────────────────────────────────────────────

class ProjectMemberIn(BaseModel):
    user_id: str
    role: Literal["admin", "member"] = "member"


class ProjectCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=200)
    description: Optional[str] = ""


class ProjectUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=2, max_length=200)
    description: Optional[str] = None


class ProjectOut(BaseModel):
    id: str
    name: str
    description: str
    created_by: str
    members: List[dict]
    created_at: datetime
    task_count: Optional[int] = 0

    class Config:
        populate_by_name = True


# ── Task Schemas ──────────────────────────────────────────────────────────────

class TaskCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=300)
    description: Optional[str] = ""
    status: Literal["todo", "in_progress", "done"] = "todo"
    priority: Literal["low", "medium", "high"] = "medium"
    deadline: Optional[datetime] = None
    assigned_to: Optional[str] = None
    project_id: str


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=2, max_length=300)
    description: Optional[str] = None
    status: Optional[Literal["todo", "in_progress", "done"]] = None
    priority: Optional[Literal["low", "medium", "high"]] = None
    deadline: Optional[datetime] = None
    assigned_to: Optional[str] = None


class TaskStatusUpdate(BaseModel):
    status: Literal["todo", "in_progress", "done"]


class TaskOut(BaseModel):
    id: str
    title: str
    description: str
    status: str
    priority: str
    deadline: Optional[datetime] = None
    assigned_to: Optional[str] = None
    assigned_user: Optional[dict] = None
    project_id: str
    project_name: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True


# ── Alert Schemas ─────────────────────────────────────────────────────────────

class AlertOut(BaseModel):
    id: str
    user_id: str
    message: str
    type: str
    is_read: bool
    related_task_id: Optional[str] = None
    created_at: datetime

    class Config:
        populate_by_name = True


# ── Dashboard Schema ──────────────────────────────────────────────────────────

class DashboardStats(BaseModel):
    total_tasks: int
    completed: int
    in_progress: int
    todo: int
    overdue: int
    my_tasks: int
    recent_activity: List[dict] = []


# ── Activity Log Schema ───────────────────────────────────────────────────────

class ActivityLogOut(BaseModel):
    id: str
    user_id: str
    user_name: Optional[str] = None
    action: str
    entity_type: str
    entity_id: str
    timestamp: datetime

    class Config:
        populate_by_name = True
