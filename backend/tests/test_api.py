"""
Basic API tests. Run: pytest tests/ -v
Requires a running MongoDB instance.
"""
import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from app.main import app
from app.db.mongo import connect_to_mongo, close_mongo_connection, get_db
from app.config import settings

# Use a test database
settings.MONGODB_DB_NAME = "teamtaskmanager_test"


@pytest_asyncio.fixture(scope="session")
async def client():
    await connect_to_mongo()
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        yield ac
    # Cleanup
    db = get_db()
    await db.users.delete_many({})
    await db.projects.delete_many({})
    await db.tasks.delete_many({})
    await close_mongo_connection()


@pytest.mark.asyncio
async def test_health(client):
    resp = await client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "healthy"


@pytest.mark.asyncio
async def test_signup(client):
    resp = await client.post("/api/auth/signup", json={
        "name": "Test User",
        "email": "test@example.com",
        "password": "testpassword",
        "role": "admin"
    })
    assert resp.status_code == 201
    data = resp.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["user"]["email"] == "test@example.com"


@pytest.mark.asyncio
async def test_signup_duplicate_email(client):
    await client.post("/api/auth/signup", json={
        "name": "Dup User", "email": "dup@example.com", "password": "pass123"
    })
    resp = await client.post("/api/auth/signup", json={
        "name": "Dup User 2", "email": "dup@example.com", "password": "pass123"
    })
    assert resp.status_code == 400


@pytest.mark.asyncio
async def test_login(client):
    resp = await client.post("/api/auth/login", json={
        "email": "test@example.com",
        "password": "testpassword"
    })
    assert resp.status_code == 200
    assert "access_token" in resp.json()


@pytest.mark.asyncio
async def test_login_wrong_password(client):
    resp = await client.post("/api/auth/login", json={
        "email": "test@example.com",
        "password": "wrongpassword"
    })
    assert resp.status_code == 401


@pytest.mark.asyncio
async def test_create_project(client):
    login = await client.post("/api/auth/login", json={
        "email": "test@example.com", "password": "testpassword"
    })
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    resp = await client.post("/api/projects", json={
        "name": "Test Project",
        "description": "A test project"
    }, headers=headers)
    assert resp.status_code == 201
    assert resp.json()["name"] == "Test Project"


@pytest.mark.asyncio
async def test_create_task(client):
    login = await client.post("/api/auth/login", json={
        "email": "test@example.com", "password": "testpassword"
    })
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Create project first
    proj = await client.post("/api/projects", json={"name": "Task Project"}, headers=headers)
    project_id = proj.json()["id"]

    resp = await client.post("/api/tasks", json={
        "title": "Test Task",
        "project_id": project_id,
        "priority": "high",
        "status": "todo"
    }, headers=headers)
    assert resp.status_code == 201
    assert resp.json()["title"] == "Test Task"


@pytest.mark.asyncio
async def test_update_task_status(client):
    login = await client.post("/api/auth/login", json={
        "email": "test@example.com", "password": "testpassword"
    })
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    proj = await client.post("/api/projects", json={"name": "Status Project"}, headers=headers)
    project_id = proj.json()["id"]
    task = await client.post("/api/tasks", json={"title": "Status Task", "project_id": project_id}, headers=headers)
    task_id = task.json()["id"]

    resp = await client.patch(f"/api/tasks/{task_id}/status", json={"status": "in_progress"}, headers=headers)
    assert resp.status_code == 200
    assert resp.json()["status"] == "in_progress"


@pytest.mark.asyncio
async def test_get_dashboard(client):
    login = await client.post("/api/auth/login", json={
        "email": "test@example.com", "password": "testpassword"
    })
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    resp = await client.get("/api/dashboard", headers=headers)
    assert resp.status_code == 200
    data = resp.json()
    assert "total_tasks" in data
    assert "completed" in data
    assert "overdue" in data


@pytest.mark.asyncio
async def test_get_alerts(client):
    login = await client.post("/api/auth/login", json={
        "email": "test@example.com", "password": "testpassword"
    })
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    resp = await client.get("/api/alerts", headers=headers)
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)
