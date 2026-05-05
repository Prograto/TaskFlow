"""
Seed the database with sample data for testing.
Run: python seed.py
"""
import asyncio
import sys
import os
from pathlib import Path


def _ensure_backend_venv():
    base_dir = Path(__file__).resolve().parent
    candidate_paths = [
        base_dir / ".venv" / "Scripts" / "python.exe",
        base_dir / ".venv" / "bin" / "python",
    ]

    for candidate in candidate_paths:
        if candidate.exists() and Path(sys.executable).resolve() != candidate.resolve():
            os.execv(str(candidate), [str(candidate), *sys.argv])


_ensure_backend_venv()
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from datetime import datetime, timedelta
from bson import ObjectId
from app.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


async def seed():
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db = client[settings.MONGODB_DB_NAME]

    print("🌱 Seeding database...")

    # Clear existing
    await db.users.delete_many({})
    await db.projects.delete_many({})
    await db.tasks.delete_many({})
    await db.alerts.delete_many({})
    await db.activity_logs.delete_many({})

    # Create users
    now = datetime.utcnow()
    users = [
        {"name": "Alice Admin", "email": "alice@example.com", "password": pwd_context.hash("password123"), "role": "admin", "created_at": now},
        {"name": "Bob Member", "email": "bob@example.com", "password": pwd_context.hash("password123"), "role": "member", "created_at": now},
        {"name": "Carol Member", "email": "carol@example.com", "password": pwd_context.hash("password123"), "role": "member", "created_at": now},
    ]
    user_result = await db.users.insert_many(users)
    alice_id, bob_id, carol_id = [str(uid) for uid in user_result.inserted_ids]
    print(f"✅ Created 3 users")
    print(f"   Admin: alice@example.com / password123")
    print(f"   Member: bob@example.com / password123")
    print(f"   Member: carol@example.com / password123")

    # Create projects
    projects = [
        {
            "name": "Website Redesign",
            "description": "Redesign the company website with modern aesthetics",
            "created_by": ObjectId(alice_id),
            "members": [
                {"user_id": alice_id, "role": "admin"},
                {"user_id": bob_id, "role": "member"},
                {"user_id": carol_id, "role": "member"},
            ],
            "created_at": now,
        },
        {
            "name": "Mobile App v2",
            "description": "Build the second version of the mobile application",
            "created_by": ObjectId(alice_id),
            "members": [
                {"user_id": alice_id, "role": "admin"},
                {"user_id": bob_id, "role": "member"},
            ],
            "created_at": now - timedelta(days=5),
        },
        {
            "name": "API Integration",
            "description": "Integrate third-party APIs for payments and notifications",
            "created_by": ObjectId(bob_id),
            "members": [
                {"user_id": bob_id, "role": "admin"},
                {"user_id": carol_id, "role": "member"},
            ],
            "created_at": now - timedelta(days=10),
        },
    ]
    project_result = await db.projects.insert_many(projects)
    proj1_id, proj2_id, proj3_id = [str(pid) for pid in project_result.inserted_ids]
    print(f"✅ Created 3 projects")

    # Create tasks
    tasks = [
        # Project 1 tasks
        {"title": "Design mockups", "description": "Create Figma mockups for all pages", "status": "done", "priority": "high", "deadline": now - timedelta(days=2), "assigned_to": carol_id, "project_id": proj1_id, "created_at": now - timedelta(days=7), "updated_at": now - timedelta(days=2)},
        {"title": "Setup React project", "description": "Initialize Vite + Tailwind project", "status": "done", "priority": "high", "deadline": now - timedelta(days=1), "assigned_to": bob_id, "project_id": proj1_id, "created_at": now - timedelta(days=6), "updated_at": now - timedelta(days=1)},
        {"title": "Implement homepage", "description": "Build the landing page UI", "status": "in_progress", "priority": "high", "deadline": now + timedelta(days=3), "assigned_to": bob_id, "project_id": proj1_id, "created_at": now - timedelta(days=4), "updated_at": now},
        {"title": "Write content copy", "description": "Draft all page copy for the redesign", "status": "in_progress", "priority": "medium", "deadline": now + timedelta(days=5), "assigned_to": carol_id, "project_id": proj1_id, "created_at": now - timedelta(days=3), "updated_at": now},
        {"title": "SEO optimization", "description": "Optimize meta tags and sitemap", "status": "todo", "priority": "low", "deadline": now + timedelta(days=14), "assigned_to": carol_id, "project_id": proj1_id, "created_at": now - timedelta(days=2), "updated_at": now - timedelta(days=2)},
        {"title": "Performance testing", "description": "Run lighthouse audits and fix issues", "status": "todo", "priority": "medium", "deadline": now + timedelta(days=10), "assigned_to": bob_id, "project_id": proj1_id, "created_at": now - timedelta(days=1), "updated_at": now - timedelta(days=1)},

        # Project 2 tasks
        {"title": "Architecture planning", "description": "Plan the v2 app architecture", "status": "done", "priority": "high", "deadline": now - timedelta(days=5), "assigned_to": alice_id, "project_id": proj2_id, "created_at": now - timedelta(days=15), "updated_at": now - timedelta(days=5)},
        {"title": "Auth screens", "description": "Build login/signup screens", "status": "in_progress", "priority": "high", "deadline": now + timedelta(days=2), "assigned_to": bob_id, "project_id": proj2_id, "created_at": now - timedelta(days=8), "updated_at": now},
        {"title": "Push notifications", "description": "Implement Firebase push notifications", "status": "todo", "priority": "medium", "deadline": now + timedelta(days=7), "assigned_to": bob_id, "project_id": proj2_id, "created_at": now - timedelta(days=3), "updated_at": now - timedelta(days=3)},
        {"title": "Overdue task", "description": "This task is overdue for demo", "status": "in_progress", "priority": "high", "deadline": now - timedelta(days=3), "assigned_to": bob_id, "project_id": proj2_id, "created_at": now - timedelta(days=10), "updated_at": now - timedelta(days=3)},

        # Project 3 tasks
        {"title": "Stripe integration", "description": "Integrate Stripe payments API", "status": "in_progress", "priority": "high", "deadline": now + timedelta(days=4), "assigned_to": carol_id, "project_id": proj3_id, "created_at": now - timedelta(days=5), "updated_at": now},
        {"title": "Twilio SMS", "description": "Add SMS notifications via Twilio", "status": "todo", "priority": "medium", "deadline": now + timedelta(days=8), "assigned_to": carol_id, "project_id": proj3_id, "created_at": now - timedelta(days=2), "updated_at": now - timedelta(days=2)},
    ]
    await db.tasks.insert_many(tasks)
    print(f"✅ Created {len(tasks)} tasks")

    # Create alerts
    alerts = [
        {"user_id": bob_id, "message": "You have been assigned to task: 'Implement homepage'", "type": "info", "is_read": False, "related_task_id": None, "created_at": now - timedelta(hours=2)},
        {"user_id": bob_id, "message": "Task 'Auth screens' is due within 24 hours!", "type": "warning", "is_read": False, "related_task_id": None, "created_at": now - timedelta(hours=1)},
        {"user_id": bob_id, "message": "Task 'Overdue task' is overdue!", "type": "critical", "is_read": False, "related_task_id": None, "created_at": now - timedelta(minutes=30)},
        {"user_id": carol_id, "message": "You have been assigned to task: 'Write content copy'", "type": "info", "is_read": True, "related_task_id": None, "created_at": now - timedelta(days=1)},
        {"user_id": carol_id, "message": "Task 'Design mockups' status changed to done", "type": "success", "is_read": False, "related_task_id": None, "created_at": now - timedelta(hours=3)},
    ]
    await db.alerts.insert_many(alerts)
    print(f"✅ Created {len(alerts)} alerts")

    # Create activity logs
    logs = [
        {"user_id": alice_id, "action": "Created project 'Website Redesign'", "entity_type": "project", "entity_id": proj1_id, "timestamp": now - timedelta(days=7)},
        {"user_id": alice_id, "action": "Created project 'Mobile App v2'", "entity_type": "project", "entity_id": proj2_id, "timestamp": now - timedelta(days=5)},
        {"user_id": bob_id, "action": "Created task 'Setup React project'", "entity_type": "task", "entity_id": "task_demo", "timestamp": now - timedelta(days=4)},
        {"user_id": carol_id, "action": "Changed task 'Design mockups' status to done", "entity_type": "task", "entity_id": "task_demo2", "timestamp": now - timedelta(days=2)},
        {"user_id": bob_id, "action": "Updated task 'Implement homepage'", "entity_type": "task", "entity_id": "task_demo3", "timestamp": now - timedelta(hours=5)},
        {"user_id": alice_id, "action": "Added member to project", "entity_type": "project", "entity_id": proj1_id, "timestamp": now - timedelta(hours=2)},
    ]
    await db.activity_logs.insert_many(logs)
    print(f"✅ Created {len(logs)} activity logs")

    print("\n🎉 Database seeded successfully!")
    print("\nTest credentials:")
    print("  Admin:  alice@example.com / password123")
    print("  Member: bob@example.com / password123")
    print("  Member: carol@example.com / password123")

    client.close()


if __name__ == "__main__":
    asyncio.run(seed())
