

\# DevTrack API Documentation



\## Base URL



`http://localhost:5000/api`



\## Projects API



| Method | Endpoint | Description |

|---|---|---|

| GET | `/projects` | Get all projects |

| POST | `/projects` | Create a project |

| GET | `/projects/:id` | Get project by ID |

| PUT | `/projects/:id` | Update a project |

| DELETE | `/projects/:id` | Delete a project |



\### Create Project



`POST /projects`



Request body:



```json

{

&#x20; "name": "Website Development",

&#x20; "description": "Build a company website",

&#x20; "status": "Planning"

}

```



Allowed statuses: `Planning`, `Active`, `Completed`.



\## Tasks API



| Method | Endpoint | Description |

|---|---|---|

| GET | `/tasks` | Get all tasks |

| POST | `/tasks` | Create a task |

| GET | `/tasks/:id` | Get task by ID |

| PUT | `/tasks/:id` | Update a task |

| DELETE | `/tasks/:id` | Delete a task |



\### Create Task



`POST /tasks`



Request body:



```json

{

&#x20; "title": "Build login page",

&#x20; "description": "Create the login interface",

&#x20; "project": "PROJECT\_OBJECT\_ID",

&#x20; "priority": "High",

&#x20; "status": "Todo",

&#x20; "dueDate": "2026-12-20"

}

```



Allowed priorities: `Low`, `Medium`, `High`.



Allowed statuses: `Todo`, `In Progress`, `Completed`.



\## Task Search and Filtering



`GET /tasks`



Supported query parameters:



| Parameter | Description |

|---|---|

| search | Search tasks by title |

| project | Filter by project ID |

| priority | Filter by priority |

| status | Filter by status |



Example:



`/tasks?priority=High\&status=Todo`



\## Health Check



`GET /health`



Returns the API health status.



\## Validation



The API validates required fields, data types, allowed values and MongoDB IDs.



