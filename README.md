# DevTrack

**A MERN-based Project and Task Management Application**

DevTrack is a web application I built to manage projects and tasks in one place. It helps organize work, track task progress, set priorities and keep projects structured.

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
├── screenshots/
├── docs/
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
FRONTEND_URL=http://localhost:5173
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

More details are available in [API Documentation](docs/API.md).

## Testing

I used Jest and Supertest to test the backend API.

Run the tests:

```bash
cd backend
npm test
```

The latest verified test result:

- 3 test suites passed.
- 45 tests passed.
- 0 test failures.

The tests use MongoDB Memory Server, so they run against an in-memory MongoDB instance rather than a live production database.

More information is available in [Testing Documentation](docs/TESTING.md).

## Application Screenshots

### Dashboard

![DevTrack Dashboard](frontend/screenshots/DashBoard.jpg)

### Backend

![Backend](frontend/screenshots/Backend.jpg)

### Creating a Task

![Creating a Task](frontend/screenshots/Create_Task.jpg)

### Editing Tasks

![Editing Tasks](frontend/screenshots/Editing_tasks.jpg)

### Task Filters

![Tasks with Filters](frontend/screenshots/Tasks_with_filters.jpg)

### Creating a Project

![Creating a New Project](frontend/screenshots/creating%20New%20projects.jpg)

## My Experience Using Code0

During development, I used Code0 in VS Code to understand the existing codebase, investigate bugs, make changes and review the application.

These are the main activities I worked on with Code0.

### 1. Understanding the Project Architecture

I started by asking Code0 to review the complete DevTrack repository.

It helped me understand how the React frontend communicates with the Express backend, how the API routes and controllers are organized, and how projects and tasks are connected in MongoDB.

I also asked it to trace the project creation and task management workflows. This helped me understand how the different parts of the application work together.

### 2. Investigating the Task Project Reassignment Bug

While reviewing the task update functionality, I noticed that changing a task's project was not working correctly.

I asked Code0 to investigate the task modal, backend controller and task model.

The issue was in the backend update logic. The `project` field was not included in the list of fields allowed during task updates, so the selected project was not saved.

Code0 helped identify the exact cause before any changes were made.

### 3. Fixing the Bug and Adding Tests

After understanding the issue, I asked Code0 to implement the fix.

The backend was updated to support project reassignment, validate the MongoDB project ID and check whether the selected project exists.

I also asked it to add tests for successful reassignment, invalid project IDs and nonexistent projects.

I reviewed the changes and ran the complete backend test suite independently. All 45 tests passed across 3 test suites.

### 4. Reviewing the Frontend

I used Code0 to review the frontend, especially the React component structure, state management, API requests, loading states and error handling.

The review identified areas that could be improved, including the responsibilities handled by `App.jsx`, repeated task fetching, potential stale API responses, modal accessibility and mobile navigation.

This was a read-only review. No frontend files were changed during this activity.

### 5. Reviewing the Backend API and Tests

I asked Code0 to review the backend CRUD operations, request validation, error handling, database connection handling and existing test coverage.

It identified areas that need further attention, such as authentication, authorization, pagination, database failure handling and missing edge-case tests.

Code0 also ran the backend test suite and reported 45 passing tests across 3 suites. I reviewed the findings and kept the suggested improvements separate from the existing implementation.

## Security Notes and Limitations

- Environment files are excluded from Git.
- Helmet is used for HTTP security headers.
- CORS is configured for permitted frontend origins.
- Request payload size is limited.
- Input validation is implemented in the project and task controllers.
- Authentication and authorization are not currently implemented.
- API list endpoints do not currently have pagination.

These are some of the areas I would like to improve in future versions.

## Repository

[DevTrack on GitHub](https://github.com/kharshithadurga/DevTrack)

## License

This project is licensed under the MIT License. See the `LICENSE` file for details.