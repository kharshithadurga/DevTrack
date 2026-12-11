# DevTrack

**A MERN-based Project and Task Management Application**

DevTrack is a web application designed to help users organize projects, manage tasks, monitor progress, and keep their work structured in one place.

## Features

- Create, view, update and delete projects.
- Create, edit and delete tasks.
- Assign tasks to projects.
- Set task priorities: Low, Medium and High.
- Track task statuses: Todo, In Progress and Completed.
- Set task due dates.
- Search tasks by title.
- Filter tasks by project, priority and status.
- Dashboard with task statistics and recent tasks.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| API communication | Axios |
| Security middleware | Helmet, CORS |
| Testing | Jest, Supertest, MongoDB Memory Server |

## Project Structure

```text
DevTrack/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   └── ...
│   └── package.json
│
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js
- npm
- MongoDB Atlas account or a local MongoDB instance
- Git

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/kharshithadurga/DevTrack.git
cd DevTrack
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
NODE_ENV=development
```

Start the backend:

```bash
npm run dev
```

Backend runs at `http://localhost:5000`.

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

## API Endpoints

### Projects

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/projects` | Get all projects |
| POST | `/api/projects` | Create a project |
| GET | `/api/projects/:id` | Get a project |
| PUT | `/api/projects/:id` | Update a project |
| DELETE | `/api/projects/:id` | Delete a project |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Get all tasks |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks/:id` | Get a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

Task listing supports search and filtering by project, priority and status.

## Testing

Run backend tests:

```bash
cd backend
npm test
```

The current verified test result is **42 passing tests across 3 test suites**.

## Security Notes

- Environment files are excluded from Git.
- Helmet is used for HTTP security headers.
- CORS is configured for permitted frontend origins.
- Request payload size is limited.
- Input validation is implemented in project and task controllers.

## Application Screenshots

### Dashboard
![DevTrack Dashboard](screenshots/dashboard.png)

### Projects
![DevTrack Projects](screenshots/projects.png)

## Repository

[DevTrack on GitHub](https://github.com/kharshithadurga/DevTrack)
