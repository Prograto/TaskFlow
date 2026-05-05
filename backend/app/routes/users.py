from fastapi import APIRouter, Depends
from app.db.mongo import get_db
from app.utils.auth import get_current_user
from app.utils.helpers import serialize_doc

router = APIRouter(prefix="/users", tags=["users"])


@router.get("")
async def list_users(current_user=Depends(get_current_user)):
    db = get_db()
    users = []
    async for u in db.users.find({}, {"password": 0}):
        users.append(serialize_doc(u))
    return users
