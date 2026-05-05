from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings
import logging

logger = logging.getLogger(__name__)

client: AsyncIOMotorClient = None
db = None


async def connect_to_mongo():
    global client, db
    try:
        client = AsyncIOMotorClient(settings.MONGODB_URL)
        db = client[settings.MONGODB_DB_NAME]
        # Create indexes
        await db.users.create_index("email", unique=True)
        await db.tasks.create_index("project_id")
        await db.tasks.create_index("assigned_to")
        await db.tasks.create_index("deadline")
        await db.alerts.create_index("user_id")
        await db.alerts.create_index("created_at")
        await db.activity_logs.create_index("user_id")
        await db.activity_logs.create_index("timestamp")
        logger.info("Connected to MongoDB successfully")
    except Exception as e:
        logger.error(f"Could not connect to MongoDB: {e}")
        raise


async def close_mongo_connection():
    global client
    if client:
        client.close()
        logger.info("MongoDB connection closed")


def get_db():
    return db
