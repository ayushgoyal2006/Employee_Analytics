# EmpAnalytics — AI-Based Employee Performance Analytics System

A full-stack MERN application that analyzes employee performance data and provides AI-powered recommendations using OpenRouter (OpenAI-compatible API).

---

## Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 18, React Router v6, Axios  |
| Backend    | Node.js, Express.js               |
| Database   | MongoDB (Mongoose ODM)            |
| Auth       | JWT + bcryptjs                    |
| AI         | OpenRouter API (OpenAI-compatible)|
| Styling    | Custom CSS (no UI framework)      |

---

## Project Structure

```
employee-analytics/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Signup, Login, GetMe
│   │   ├── employeeController.js  # CRUD operations
│   │   └── aiController.js        # AI recommendation + ranking
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT protect middleware
│   │   └── errorHandler.js        # Global error handler
│   ├── models/
│   │   ├── Employee.js            # Employee schema
│   │   └── User.js                # User schema (with bcrypt)
│   ├── routes/
│   │   ├── authRoutes.js          # /api/auth/*
│   │   ├── employeeRoutes.js      # /api/employees/*
│   │   └── aiRoutes.js            # /api/ai/*
│   ├── .env.example
│   ├── package.json
│   └── server.js                  # Entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── AIRecommendationDisplay.js
    │   │   ├── EmployeeCard.js
    │   │   ├── EmployeeForm.js    # Add & Edit form
    │   │   ├── Navbar.js
    │   │   ├── PrivateRoute.js
    │   │   └── SearchFilter.js
    │   ├── context/
    │   │   └── AuthContext.js     # Global auth state
    │   ├── pages/
    │   │   ├── AIRecommendations.js
    │   │   ├── Dashboard.js
    │   │   ├── EmployeeList.js
    │   │   ├── Login.js
    │   │   └── Signup.js
    │   ├── services/
    │   │   └── api.js             # Axios instance + all API calls
    │   ├── App.js
    │   ├── index.css
    │   └── index.js
    ├── .env.example
    └── package.json
```

---

## Setup Instructions

### Prerequisites
- Node.js >= 16
- MongoDB Atlas account (or local MongoDB)
- OpenRouter API key → https://openrouter.ai

---

### 1. Clone / Extract the project

```bash
cd employee-analytics
```

---

### 2. Backend Setup

```bash
cd backend
npm install
```

Create your `.env` file from the example:

```bash
cp .env.example .env
```

Edit `.env`:

```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/employee_analytics
JWT_SECRET=your_super_secret_jwt_key_here
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxx
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
AI_MODEL=openai/gpt-3.5-turbo
```

Start the backend:

```bash
npm run dev    # development (nodemon)
npm start      # production
```

Backend runs on: https://employee-analytics-2.onrender.com

---

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

Create your `.env` file:

```bash
cp .env.example .env
```

Edit `.env`:

```
REACT_APP_API_URL=https://employee-analytics-2.onrender.com/api
```

Start the frontend:

```bash
npm start
```

Frontend runs on: http://localhost:3000

---

## API Endpoints

### Auth Routes (`/api/auth`)

| Method | Endpoint         | Description        | Auth |
|--------|------------------|--------------------|------|
| POST   | /api/auth/signup | Register new user  | No   |
| POST   | /api/auth/login  | Login user         | No   |
| GET    | /api/auth/me     | Get current user   | Yes  |

**Sample Login Body:**
```json
{
  "email": "admin@example.com",
  "password": "secret123"
}
```

---

### Employee Routes (`/api/employees`) — All Protected

| Method | Endpoint                                | Description                  |
|--------|-----------------------------------------|------------------------------|
| POST   | /api/employees                          | Add employee                 |
| GET    | /api/employees                          | Get all employees            |
| GET    | /api/employees/:id                      | Get employee by ID           |
| GET    | /api/employees/search?department=Dev    | Search/filter employees      |
| PUT    | /api/employees/:id                      | Update employee              |
| DELETE | /api/employees/:id                      | Delete employee              |

**Sample Add Employee Body:**
```json
{
  "name": "Aman Verma",
  "email": "aman@gmail.com",
  "department": "Development",
  "skills": ["React", "Node.js", "MongoDB"],
  "performanceScore": 85,
  "experience": 3
}
```

---

### AI Routes (`/api/ai`) — All Protected

| Method | Endpoint        | Description                       |
|--------|-----------------|-----------------------------------|
| POST   | /api/ai/recommend | Get AI recommendation for employee(s) |
| GET    | /api/ai/rank    | AI-powered ranking of all employees |

**Sample Recommend Body:**
```json
{
  "employeeIds": ["64abc123...", "64def456..."]
}
```

---

## AI Features

1. **Promotion Recommendation** — Yes/No with reasoning
2. **Employee Ranking** — AI ranks all employees with justification
3. **Training Suggestions** — Specific skills/courses to develop
4. **AI Feedback Generation** — Strengths & improvement areas

---

## Authentication Flow

1. Signup / Login → receive JWT token
2. Token stored in `localStorage`
3. All protected routes require `Authorization: Bearer <token>` header
4. Frontend Axios interceptor attaches token automatically
5. 401 responses auto-redirect to `/login`

---

## Deployment on Render

### Backend
1. Create a new **Web Service** on Render
2. Connect your GitHub repo, set root to `backend/`
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add environment variables from your `.env`

### Frontend
1. Create a new **Static Site** on Render
2. Connect repo, set root to `frontend/`
3. Build command: `npm run build`
4. Publish directory: `build`
5. Set `REACT_APP_API_URL` to your backend Render URL

### MongoDB
Use MongoDB Atlas free tier. Whitelist `0.0.0.0/0` for Render IPs.

---

## Test Cases

### Auth
| Test | Expected |
|------|----------|
| Valid signup | JWT token returned |
| Valid login | JWT token returned |
| Wrong password | 401 Unauthorized |
| No token on protected route | 401 Access denied |
| Password in DB | bcrypt hash (not plaintext) |

### Employee
| Test | Expected |
|------|----------|
| Insert valid employee | 201 Created |
| Duplicate email | 400 Duplicate error |
| Missing performanceScore | 400 Validation error |
| Search by department | Filtered list |
| Delete employee | Removed from DB |

---

## Notes
- Never commit your `.env` file — use `.env.example` as template
- OpenRouter supports many models: `openai/gpt-4o`, `anthropic/claude-3-haiku`, etc.
- Adjust `AI_MODEL` in `.env` to switch models
