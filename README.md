# TaskFlow - Team Task Manager

TaskFlow is a full-stack team task manager designed for planning projects, assigning work, tracking progress, and receiving real-time alerts.

## 🛠 Tech Stack
* **Backend:** FastAPI (Python)
* **Database:** MongoDB
* **Caching:** Redis
* **Frontend:** React + Vite
* **Authentication:** JWT (JSON Web Tokens)

## 🚀 Key Features
* **Project Planning:** Centralized tools for project organization and delegation.
* **UI/UX:** Intuitive drag-and-drop task management.
* **Alerts:** Receive updates on project progress in real-time.
* **Customization:** Built-in light/dark theme modes.

---

## 🔗 Live Application
* **Frontend:** [TaskFlow App](https://task-flow-xi-three.vercel.app/)
* **Backend API:** [TaskFlow Backend](https://taskflow-zjdf.onrender.com)

> **⚠️ Performance Note:**
> The backend is hosted on a free Render tier. If the server is in a "cold start" state, please allow **approximately one minute** for the initial request to load.

## About Project

TaskFlow is designed for small teams that need a simple but polished workspace to manage projects and tasks in one place. The app supports authentication, role-based access, Kanban and list views, live dashboard metrics, project membership management, and alert notifications that update in real time over WebSockets.

The current workspace is optimized for local development without Docker, but the repository still includes a Docker Compose stack for users who prefer containerized services.

## What you get

- JWT sign-up and login with access and refresh tokens
- Admin and member roles
- Project and task management
- Kanban and list views with drag and drop
- Dashboard stats, project progress, and recent activity
- Real-time alerts with unread counts and toast notifications
- Search, filters, and task detail dialogs
- Theme modes: Graphite, Tide, Ember
- Responsive UI with a shared shell, theme switcher, and Material icons

## Tech Stack

### Backend

- FastAPI 0.111
- Uvicorn
- Motor and PyMongo for MongoDB access
- Redis for optional cache support
- APScheduler for hourly alert generation
- Pydantic v2 and pydantic-settings for configuration and validation
- python-jose and passlib[bcrypt] for authentication

### Frontend

- React 19
- Vite 8
- React Router
- Zustand for auth, alert, and theme state
- Axios for API calls and refresh-token handling
- react-hot-toast for notifications
- react-icons for Material-style icons
- @hello-pangea/dnd for drag and drop

### Data and runtime

- MongoDB for users, projects, tasks, alerts, and activity logs
- Redis for cache lookups when available
- WebSockets for live alert delivery

## End-to-end flow

1. The browser loads the React app and the user signs in.
2. The frontend calls the FastAPI backend and stores access and refresh tokens in localStorage.
3. Protected requests use an axios interceptor that refreshes access tokens automatically when possible.
4. The backend validates JWTs, reads and writes MongoDB, and uses Redis for cache lookups when available.
5. A scheduler checks overdue and near-deadline tasks every hour and creates alerts.
6. A WebSocket connection pushes alert updates back to the browser in real time.
7. The chosen theme is saved locally and applied across the shell, dashboard, tasks, projects, alerts, and settings screens.

```mermaid
flowchart LR
  Browser[Browser]
  Frontend[React + Vite]
  API[FastAPI API]
  Mongo[(MongoDB)]
  Redis[(Redis cache)]

  Browser --> Frontend
  Frontend -->|REST| API
  Frontend <-->|WebSocket alerts| API
  API --> Mongo
  API -. optional cache .-> Redis
```

## Project Structure

```text
team-task-manager/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── db/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   ├── seed.py
│   ├── requirements.txt
│   └── tests/
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── store/
│   │   └── utils/
│   ├── package.json
│   └── .env.example
├── docker-compose.yml
└── README.md
```

## Requirements

- Python 3.10.x is recommended for the backend venv
- Node.js 20+
- MongoDB running locally or reachable through Atlas
- Redis is optional; if it is unavailable the app still runs with caching disabled
- Windows PowerShell, macOS Terminal, or Linux shell for the commands below
- A browser for the frontend app and the API docs

## Configuration

### Backend `.env`

Create `backend/.env` with values like these:

```env
MONGODB_URL=mongodb://localhost:27017
MONGODB_DB_NAME=teamtaskmanager
REDIS_URL=redis://localhost:6379
SECRET_KEY=replace-with-a-long-random-string
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7
CORS_ORIGINS=["http://localhost:5173","http://localhost:3000"]
```

Notes:

- `MONGODB_URL` can point to a local server or MongoDB Atlas.
- `REDIS_URL` is optional; if Redis is down, the backend logs a warning and continues without cache.
- `CORS_ORIGINS` is stored as a JSON string.

### Frontend `.env`

The frontend already includes `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:8000/api
VITE_WS_URL=ws://localhost:8000
```

Copy it to `frontend/.env` if you want to override the defaults.

## Deployment Links

These are the links you can use during local deployment and verification:

- Frontend app: [http://localhost:5173](http://localhost:5173)
- Frontend via Docker Compose: [http://localhost](http://localhost)
- Backend API root: [http://127.0.0.1:8000](http://127.0.0.1:8000)
- Backend health check: [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)
- Backend docs: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

If you deploy the app to a hosting provider, replace the local URLs above with your production frontend and API links.

## Local setup

### 1. Start MongoDB

Make sure MongoDB is running before you start the backend. The compose file does not start MongoDB for you, so either run a local server or point `MONGODB_URL` to Atlas.

### 2. Install and run the backend

From PowerShell:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Useful backend URLs:

- API root: http://127.0.0.1:8000/
- Health check: http://127.0.0.1:8000/health
- Interactive docs: http://127.0.0.1:8000/docs

### 3. Seed demo data

Run the seed script after MongoDB is up:

```powershell
cd backend
.\.venv\Scripts\python.exe seed.py
```

The seeder clears existing collections and creates:

- 3 demo users
- 3 projects
- 12 tasks
- alerts and activity logs

Demo accounts:

- Alice Admin: alice@example.com / password123
- Bob Member: bob@example.com / password123
- Carol Member: carol@example.com / password123

The seed script will re-exec into `backend/.venv` automatically if it is launched with the wrong interpreter.

### 4. Install and run the frontend

From PowerShell:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## How to use the app

### Login

Use one of the demo accounts above, or create a new user from the sign-up tab.

### Dashboard

The dashboard shows task totals, completion progress, overdue items, project summaries, and recent activity.

### Projects

Create projects, edit details, delete projects, add members, and jump straight into the related task list.

### Tasks

Use filters for project, status, and priority. Switch between Kanban and list view, drag tasks between statuses, and open the detail modal for edits or deletion.

### Alerts

Filter all, unread, or critical alerts. Mark alerts read one by one or clear the full list as read.

### Settings

Update the profile demo fields, change notification preferences, switch between the three theme modes, and sign out.

### Theme modes

- Graphite - deep slate workspace with a crisp cobalt edge
- Tide - cool blue-green glass with calmer surfaces
- Ember - warm charcoal tones with coral highlights

The theme preference is stored in localStorage and applied globally when the app loads.

## End-to-End Usage Flow

1. Open the frontend in the browser.
2. Sign in with a seeded demo account or create a new user.
3. Browse the dashboard to see summary metrics and activity.
4. Create or edit projects, then add members if needed.
5. Create tasks, assign users, set deadlines, and move them between statuses.
6. Watch alerts appear in the UI and in toast notifications.
7. Switch themes from Settings to change the app appearance.

## Endpoints

### Auth

- `POST /api/auth/signup` Register a new user
- `POST /api/auth/login` Login and receive tokens
- `POST /api/auth/refresh` Refresh the access token
- `GET /api/auth/me` Get the current user

### Projects

- `GET /api/projects` List accessible projects
- `POST /api/projects` Create a project
- `PUT /api/projects/{id}` Update a project
- `DELETE /api/projects/{id}` Delete a project and its tasks
- `POST /api/projects/{id}/add-member` Add a member to a project

### Tasks

- `GET /api/tasks` List tasks with filters
- `POST /api/tasks` Create a task
- `PUT /api/tasks/{id}` Update a task
- `DELETE /api/tasks/{id}` Delete a task
- `PATCH /api/tasks/{id}/status` Update task status

### Alerts

- `GET /api/alerts` List alerts
- `GET /api/alerts/unread-count` Get unread alert count
- `PUT /api/alerts/{id}/read` Mark an alert as read
- `PUT /api/alerts/read-all` Mark all alerts as read

### Dashboard

- `GET /api/dashboard` Get aggregated dashboard stats
- `GET /api/dashboard/activity` Get recent activity logs

### Users

- `GET /api/users` List users for project and task assignment

### WebSocket

- `ws://localhost:8000/ws/{user_id}?token={access_token}` Receive live alerts and updates

## Validation and testing

- Backend tests: `cd backend && pytest -v`
- Frontend lint: `cd frontend && npm run lint`
- Frontend production build: `cd frontend && npm run build`

## Docker

If you want the containerized stack, run:

```powershell
docker-compose up --build
```

Important:

- `docker-compose.yml` starts backend, frontend, and Redis.
- It does not start MongoDB, so `backend/.env` still needs a reachable MongoDB URL.
- The frontend will be available on http://localhost when the stack is up.

## Troubleshooting

- If the backend fails to start, confirm MongoDB is running and that `backend/.env` points to the right database.
- If `seed.py` fails, check MongoDB first. A missing Redis server is okay, but a missing MongoDB server is not.
- If login shows a generic failure, make sure the backend is running on port 8000 and that you seeded the demo data.
- If the frontend keeps redirecting to `/login`, clear stale `access_token` and `refresh_token` values from localStorage and try again.
- If Python package installation tries to build `pydantic-core` from source, recreate the backend venv with Python 3.10.x.
- If PowerShell blocks script activation, you can keep using `.venv\Scripts\python.exe` directly without activating the environment.
