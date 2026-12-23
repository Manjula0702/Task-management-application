# TaskFlow — Full-Stack Task Management Application

**TaskFlow** is a modern, responsive, full-stack SaaS task management application built with **React + Vite**, **Tailwind CSS**, **Node.js + Express**, **MongoDB Atlas + Mongoose**, **JWT authentication**, and **Socket.IO** real-time updates.

Organize tasks by priority and category, track overdue and upcoming deadlines, view live completion analytics on an interactive dashboard, and synchronize changes instantly across tabs for the authenticated user.

---

## Features

- **Authentication & Authorization**
  - User registration with full name, email, and password validation
  - Password hashing with `bcryptjs` (12 salt rounds)
  - Stateless JWT authentication persisted across page refreshes
  - Protected frontend routes and Express auth middleware
  - Strict user-scoped authorization (users can only view, edit, or delete their own tasks)
  - Rate-limited authentication endpoints

- **Interactive SaaS Dashboard**
  - Personalized welcome banner with daily summary
  - Summary cards for **Total**, **Pending**, **In Progress**, **Completed**, and **Overdue** tasks
  - Animated circular task completion percentage gauge & priority distribution bars
  - Overdue alert banner with quick navigation
  - Upcoming deadlines list & category progress breakdown
  - Recent tasks grid with inline quick status controls

- **Task Management (Full CRUD)**
  - Create tasks with title, description, due date, priority (`Low`, `Medium`, `High`), status (`Pending`, `In Progress`, `Completed`), and category
  - View tasks in either **Card Grid** or **Table** layout
  - Edit task details through a reusable validated modal
  - One-click quick completion toggle and inline status dropdown
  - Delete tasks with a confirmation dialog (`Escape` and backdrop close support)

- **Tracking, Search, Filtering & Sorting**
  - Quick status tabs (`All`, `Pending`, `In Progress`, `Completed`, `Overdue`) with live counts
  - Debounced search by task title
  - Filter by priority and category
  - Sort by due date (soonest / latest), newest created, or priority (high → low)
  - Clear visual highlighting and badges for overdue tasks

- **Real-Time Updates (Socket.IO)**
  - WebSocket connections authenticated via JWT
  - Users are isolated into private Socket.IO rooms (`user:<userId>`)
  - Automatic instant sync of task list and dashboard statistics on create, update, or delete
  - Graceful fallback to automatic API updates if a socket disconnects

- **Responsive Design & UX**
  - White, slate grey, and indigo/violet SaaS color palette
  - Collapsible mobile sidebar drawer and sticky responsive navbar
  - Toast notifications for success, error, and real-time events
  - Loading indicators and helpful empty states

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite, JavaScript, Tailwind CSS v4, React Router DOM v7, Axios, Lucide React, Socket.IO Client |
| **Backend** | Node.js, Express.js, Socket.IO, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Express Rate Limit, Morgan |
| **Database** | MongoDB Atlas, Mongoose |
| **Testing** | Supertest, MongoDB Memory Server, Socket.IO Client |

---

## Project Structure

```text
Task_management/
├── backend/
│   ├── config/
│   │   ├── db.js                  # MongoDB connection & lifecycle handling
│   │   └── socket.js              # Authenticated Socket.IO setup & rooms
│   ├── controllers/
│   │   ├── authController.js      # Register, login, getMe handlers
│   │   └── taskController.js      # Task CRUD & dashboard stats handlers
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification middleware
│   │   ├── errorMiddleware.js     # Centralized error & 404 handlers
│   │   └── validateMiddleware.js  # Request body & ObjectId validation
│   ├── models/
│   │   ├── Task.js                # Mongoose Task schema + isOverdue virtual
│   │   └── User.js                # Mongoose User schema + bcrypt hashing
│   ├── routes/
│   │   ├── authRoutes.js          # /api/auth endpoints
│   │   └── taskRoutes.js          # /api/tasks endpoints
│   ├── tests/
│   │   └── api.test.js            # Automated API, auth, CRUD & Socket.IO tests
│   ├── utils/
│   │   ├── generateToken.js       # JWT helper
│   │   └── taskHelpers.js         # Overdue, regex escape & stats helpers
│   ├── .env.example
│   ├── package.json
│   └── server.js                  # Entry point
├── frontend/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── assets/
│   │   │   └── logo.svg
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProgressOverview.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   ├── TaskModal.jsx
│   │   │   ├── TaskTable.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── TaskContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useDebounce.js
│   │   │   ├── useTasks.js
│   │   │   └── useToast.js
│   │   ├── layouts/
│   │   │   ├── AuthLayout.jsx
│   │   │   └── DashboardLayout.jsx
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── NotFoundPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── TasksPage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── socket.js
│   │   │   └── taskService.js
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Installation & Local Setup

### Prerequisites

- **Node.js** v18+ (tested with v24)
- **npm** v9+
- A **MongoDB Atlas** cluster (or local MongoDB instance)

### 1. Clone the repository & install dependencies

```bash
npm run install:all
```

Or install each package manually:

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure Environment Variables

Copy the example environment files and fill in your credentials. **Never commit `.env` files or secrets to GitHub.**

#### Backend (`backend/.env`)

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/taskflow?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_secret_at_least_32_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

#### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

> **Tip:** During local development, Vite proxies `/api` and `/socket.io` requests directly to `http://localhost:5000`, so the frontend works seamlessly even with default values.

### 3. Run the Application

Start both servers in separate terminals from the project root:

**Terminal 1 — Backend API:**
```bash
npm run dev:backend
```
Server runs on `http://localhost:5000`.

**Terminal 2 — Frontend App:**
```bash
npm run dev:frontend
```
App runs on `http://localhost:5173`.

### 4. Run Backend Automated Tests

```bash
npm run test:backend
```

Runs the end-to-end API & Socket.IO test suite against an isolated in-memory MongoDB server covering:
- Health check
- Registration, duplicate email rejection & password hashing
- Login, invalid credentials & `/api/auth/me`
- Protected route access control
- Task CRUD operations & validation
- Search, filter, overdue & sort queries
- Dashboard statistics computation
- User-specific authorization isolation (`403` on cross-user access)
- Real-time Socket.IO authentication & private room event isolation

### 5. Build Frontend for Production

```bash
npm run build:frontend
```

---

## REST API Documentation

Base URL: `http://localhost:5000/api`

Protected routes require the HTTP header:
```http
Authorization: Bearer <jwt_token>
```

### Health Check

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Returns API status and MongoDB connection state |

### Authentication Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Log in and receive JWT token (`email`, `password`) |
| `GET` | `/api/auth/me` | Private | Get currently authenticated user's profile |

**Example Register Request:**
```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "password": "Password123!"
}
```

**Example Auth Response (`201 Created` / `200 OK`):**
```json
{
  "success": true,
  "message": "Account created successfully.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "675a1b2c3d4e5f6a7b8c9d0e",
    "name": "Alex Morgan",
    "email": "alex@example.com",
    "createdAt": "2026-12-23T03:45:00.000Z"
  }
}
```

### Task Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/tasks` | Private | Create a new task |
| `GET` | `/api/tasks` | Private | List user's tasks (supports filtering, search, sorting) |
| `GET` | `/api/tasks/dashboard/stats` | Private | Get dashboard analytics & summary counts |
| `GET` | `/api/tasks/:id` | Private | Get a single task by ID |
| `PUT` | `/api/tasks/:id` | Private | Update an existing task |
| `DELETE` | `/api/tasks/:id` | Private | Delete a task |

**Supported Query Parameters for `GET /api/tasks`:**
- `status` — `Pending` | `In Progress` | `Completed`
- `priority` — `Low` | `Medium` | `High`
- `category` — Category name (case-insensitive)
- `search` — Search tasks by title (case-insensitive)
- `overdue` — `true` (returns incomplete tasks past their due date)
- `sort` — `dueDate_asc` | `dueDate_desc` | `createdAt_desc` | `createdAt_asc` | `priority_desc` | `priority_asc`

**Example Create Task Request:**
```json
{
  "title": "Finalize Q1 Product Roadmap",
  "description": "Align milestones with engineering and design leads.",
  "dueDate": "2026-12-30",
  "priority": "High",
  "status": "In Progress",
  "category": "Work"
}
```

### Real-Time Socket.IO Events

Connect with JWT authentication:
```js
const socket = io('http://localhost:5000', {
  auth: { token: jwtToken },
});
```

Events emitted strictly to the owning user's private room (`user:<userId>`):
- `task:created` — Emitted with the newly created task object
- `task:updated` — Emitted with the updated task object
- `task:deleted` — Emitted with `{ id }` of the deleted task
- `stats:updated` — Emitted with updated dashboard statistics

---

## Database Models

### User Collection
- `name` (String, required, 2–80 chars)
- `email` (String, required, unique, lowercase, email regex)
- `password` (String, required, min 6 chars, bcrypt-hashed, excluded from queries by default)
- `createdAt` (Date)

### Task Collection
- `userId` (ObjectId ref `User`, required, indexed)
- `title` (String, required, 2–140 chars)
- `description` (String, optional, max 2000 chars)
- `dueDate` (Date, required)
- `priority` (Enum: `Low` | `Medium` | `High`, default: `Medium`)
- `status` (Enum: `Pending` | `In Progress` | `Completed`, default: `Pending`)
- `category` (String, default: `General`, max 60 chars)
- `createdAt` / `updatedAt` (managed by Mongoose timestamps)
- Virtual: `isOverdue` (Boolean)

---

## Main Application Screens

1. **Login & Registration (`/login`, `/register`)**
   Split-screen SaaS layout with a vibrant indigo/violet brand showcase panel highlighting TaskFlow's key features and a crisp white form card featuring inline validation, password visibility toggle, and loading states.

2. **Dashboard (`/dashboard`)**
   Personalized welcome banner, optional overdue alert banner, 5 clickable summary KPI cards (Total, Pending, In Progress, Completed, Overdue), circular completion percentage gauge with status & priority distribution bars, upcoming deadlines sidebar, category progress grid, and recent tasks cards.

3. **Tasks Workspace (`/tasks`)**
   Status filter tabs with live counts (`All`, `Pending`, `In Progress`, `Completed`, `Overdue`), debounced title search, priority/category/sort toolbar, Card Grid vs Table view switcher, inline status selectors, and overdue visual indicators.

4. **Task Create / Edit Modal & Delete Confirmation Dialog**
   Reusable accessible modals supporting keyboard `Escape` dismissal, inline validation, API error mapping, loading spinners, and toast feedback notifications.
