
import { useEffect, useState } from "react";

import {
    LayoutDashboard,
    FolderKanban,
    CheckSquare,
    Settings,
    Search,
    Bell,
    Plus,
    ArrowUpRight,
    Clock,
    CircleCheck,
    Circle,
    Menu,
    Pencil,
    Trash2,
    X
} from "lucide-react";

import api from "./services/api";
import ProjectModal from "./components/projectModal";
import TaskModal from "./components/TaskModal";
import "./App.css";

function App() {
    const [projects, setProjects] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [allTasks, setAllTasks] = useState([]);

    const [loading, setLoading] = useState(true);
    const [tasksLoading, setTasksLoading] = useState(false);
    const [error, setError] = useState("");

    const [showProjectModal, setShowProjectModal] = useState(false);
    const [showTaskModal, setShowTaskModal] = useState(false);

    const [selectedTask, setSelectedTask] = useState(null);
    const [deletingTask, setDeletingTask] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [selectedProject, setSelectedProject] = useState("");
    const [selectedPriority, setSelectedPriority] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("");

    useEffect(function () {
        loadDashboard();
    }, []);

    useEffect(function () {
        const delay = setTimeout(function () {
            fetchFilteredTasks();
        }, 300);

        return function () {
            clearTimeout(delay);
        };
    }, [
        searchTerm,
        selectedProject,
        selectedPriority,
        selectedStatus
    ]);

    async function loadDashboard() {
        try {
            setLoading(true);
            setError("");

            const projectResponse = await api.get("/projects");
            const taskResponse = await api.get("/tasks");

            const projectData = projectResponse.data.data;
            const taskData = taskResponse.data.data;

            if (!Array.isArray(projectData)) {
                throw new Error("Invalid projects response format.");
            }

            if (!Array.isArray(taskData)) {
                throw new Error("Invalid tasks response format.");
            }

            setProjects(projectData);
            setAllTasks(taskData);

        } catch (error) {
            console.error("Dashboard loading error:", error);
            setError("Unable to load dashboard data.");

        } finally {
            setLoading(false);
        }
    }

    async function fetchFilteredTasks() {
        try {
            setTasksLoading(true);

            const response = await api.get("/tasks", {
                params: {
                    search: searchTerm.trim() || undefined,
                    project: selectedProject || undefined,
                    priority: selectedPriority || undefined,
                    status: selectedStatus || undefined
                }
            });

            const taskData = response.data.data;

            if (!Array.isArray(taskData)) {
                throw new Error("Invalid tasks response format.");
            }

            setTasks(taskData);

        } catch (error) {
            console.error("Task filtering error:", error);
            setError("Unable to load filtered tasks.");

        } finally {
            setTasksLoading(false);
        }
    }

    function clearFilters() {
        setSearchTerm("");
        setSelectedProject("");
        setSelectedPriority("");
        setSelectedStatus("");
    }

    function openCreateTaskModal() {
        setSelectedTask(null);
        setShowTaskModal(true);
    }

    function openEditTaskModal(task) {
        setSelectedTask(task);
        setShowTaskModal(true);
    }

    function closeTaskModal() {
        setShowTaskModal(false);
        setSelectedTask(null);
    }

    async function deleteTask(task) {
        const confirmed = window.confirm(
            "Are you sure you want to delete '" +
            task.title +
            "'?"
        );

        if (!confirmed) {
            return;
        }

        try {
            setDeletingTask(task._id);
            setError("");

            await api.delete("/tasks/" + task._id);

            await loadDashboard();
            await fetchFilteredTasks();

        } catch (error) {
            console.error("Task deletion error:", error);

            setError(
                error.response &&
                error.response.data &&
                error.response.data.message
                    ? error.response.data.message
                    : "Unable to delete task."
            );

        } finally {
            setDeletingTask("");
        }
    }

    const completedTasks = allTasks.filter(function (task) {
        return task.status === "Completed";
    }).length;

    const activeTasks = allTasks.filter(function (task) {
        return task.status === "In Progress";
    }).length;

    const todoTasks = allTasks.filter(function (task) {
        return task.status === "Todo";
    }).length;

    const filtersActive =
        searchTerm !== "" ||
        selectedProject !== "" ||
        selectedPriority !== "" ||
        selectedStatus !== "";

    return (
        <div className="app-layout">

            <aside className="sidebar">

                <div className="brand">
                    <div className="brand-icon">D</div>
                    <span>DevTrack</span>
                </div>

                <div className="nav-label">WORKSPACE</div>

                <nav className="navigation">

                    <a className="nav-item active" href="#">
                        <LayoutDashboard size={19} />
                        <span>Overview</span>
                    </a>

                    <a className="nav-item" href="#">
                        <FolderKanban size={19} />
                        <span>Projects</span>
                    </a>

                    <a className="nav-item" href="#">
                        <CheckSquare size={19} />
                        <span>My Tasks</span>
                    </a>

                </nav>

                <div className="sidebar-bottom">

                    <a className="nav-item" href="#">
                        <Settings size={19} />
                        <span>Settings</span>
                    </a>

                    <div className="profile">
                        <div className="avatar">U</div>

                        <div>
                            <strong>Workspace Members</strong>
                            <small>Team Workspace</small>
                        </div>
                    </div>

                </div>

            </aside>

            <main className="main-content">

                <header className="topbar">

                    <div className="breadcrumb">
                        <Menu size={19} className="mobile-menu" />
                        <span>Workspace</span>
                        <span className="breadcrumb-divider">/</span>
                        <strong>Overview</strong>
                    </div>

                    <div className="topbar-actions">

                        <button type="button" className="icon-button">
                            <Search size={19} />
                        </button>

                        <button type="button" className="icon-button">
                            <Bell size={19} />
                        </button>

                        <div className="top-avatar">U</div>

                    </div>

                </header>

                <section className="dashboard">

                    <div className="welcome-section">

                        <div>
                            <p className="eyebrow">WORKSPACE OVERVIEW</p>

                            <h1>Welcome to DevTrack 👋</h1>

                            <p className="welcome-subtitle">
                                Here's what's happening with your projects today.
                            </p>
                        </div>

                        <div className="dashboard-actions">

                            <button
                                type="button"
                                className="primary-button"
                                onClick={function () {
                                    setShowProjectModal(true);
                                }}
                            >
                                <Plus size={18} />
                                New Project
                            </button>

                            <button
                                type="button"
                                className="primary-button"
                                onClick={openCreateTaskModal}
                            >
                                <Plus size={18} />
                                Create Task
                            </button>

                        </div>

                    </div>

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    {loading ? (

                        <div className="loading-message">
                            Loading your workspace...
                        </div>

                    ) : (

                        <>

                            <div className="stats-grid">

                                <div className="stat-card">

                                    <div className="stat-top">
                                        <span>Total Projects</span>
                                        <FolderKanban size={20} />
                                    </div>

                                    <h2>{projects.length}</h2>
                                    <p>Projects in your workspace</p>

                                </div>

                                <div className="stat-card">

                                    <div className="stat-top">
                                        <span>Total Tasks</span>
                                        <CheckSquare size={20} />
                                    </div>

                                    <h2>{allTasks.length}</h2>
                                    <p>Tasks across all projects</p>

                                </div>

                                <div className="stat-card">

                                    <div className="stat-top">
                                        <span>In Progress</span>
                                        <Clock size={20} />
                                    </div>

                                    <h2>{activeTasks}</h2>
                                    <p>Tasks currently active</p>

                                </div>

                                <div className="stat-card">

                                    <div className="stat-top">
                                        <span>Completed</span>
                                        <CircleCheck size={20} />
                                    </div>

                                    <h2>{completedTasks}</h2>
                                    <p>Tasks successfully finished</p>

                                </div>

                            </div>

                            <div className="content-grid">

                                <section className="panel projects-panel">

                                    <div className="panel-header">

                                        <div>
                                            <h3>Recent Projects</h3>
                                            <p>Your latest workspace projects</p>
                                        </div>

                                        <button type="button" className="text-button">
                                            View all
                                            <ArrowUpRight size={16} />
                                        </button>

                                    </div>

                                    {projects.length === 0 ? (

                                        <p className="empty-state">
                                            No projects yet.
                                        </p>

                                    ) : (

                                        projects.map(function (project) {

                                            return (

                                                <div
                                                    className="project-row"
                                                    key={project._id}
                                                >

                                                    <div className="project-symbol">
                                                        <FolderKanban size={20} />
                                                    </div>

                                                    <div className="project-info">
                                                        <strong>{project.name}</strong>
                                                        <small>{project.description}</small>
                                                    </div>

                                                    <span className="status-badge">
                                                        {project.status}
                                                    </span>

                                                </div>

                                            );

                                        })

                                    )}

                                </section>

                                <section className="panel tasks-panel">

                                    <div className="panel-header">

                                        <div>
                                            <h3>Task Overview</h3>
                                            <p>Your current workload</p>
                                        </div>

                                    </div>

                                    <div className="task-summary">

                                        <div>
                                            <span className="task-dot todo"></span>
                                            To do
                                        </div>

                                        <strong>{todoTasks}</strong>

                                    </div>

                                    <div className="task-summary">

                                        <div>
                                            <span className="task-dot progress"></span>
                                            In progress
                                        </div>

                                        <strong>{activeTasks}</strong>

                                    </div>

                                    <div className="task-summary">

                                        <div>
                                            <span className="task-dot completed"></span>
                                            Completed
                                        </div>

                                        <strong>{completedTasks}</strong>

                                    </div>

                                </section>

                            </div>

                            <section className="panel all-tasks-panel">

                                <div className="panel-header">

                                    <div>
                                        <h3>Recent Tasks</h3>
                                        <p>Stay on top of your work</p>
                                    </div>

                                    <span className="task-count">
                                        {tasks.length} results
                                    </span>

                                </div>

                                <div className="task-filters">

                                    <div className="task-search">

                                        <Search size={18} />

                                        <input
                                            type="text"
                                            placeholder="Search tasks..."
                                            value={searchTerm}
                                            onChange={function (event) {
                                                setSearchTerm(event.target.value);
                                            }}
                                        />

                                    </div>

                                    <select
                                        value={selectedProject}
                                        onChange={function (event) {
                                            setSelectedProject(event.target.value);
                                        }}
                                    >
                                        <option value="">All Projects</option>

                                        {projects.map(function (project) {
                                            return (
                                                <option
                                                    key={project._id}
                                                    value={project._id}
                                                >
                                                    {project.name}
                                                </option>
                                            );
                                        })}

                                    </select>

                                    <select
                                        value={selectedPriority}
                                        onChange={function (event) {
                                            setSelectedPriority(event.target.value);
                                        }}
                                    >
                                        <option value="">All Priorities</option>
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                    </select>

                                    <select
                                        value={selectedStatus}
                                        onChange={function (event) {
                                            setSelectedStatus(event.target.value);
                                        }}
                                    >
                                        <option value="">All Statuses</option>
                                        <option value="Todo">Todo</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>

                                    {filtersActive && (
                                        <button
                                            type="button"
                                            className="clear-filters-button"
                                            onClick={clearFilters}
                                        >
                                            <X size={16} />
                                            Clear
                                        </button>
                                    )}

                                </div>

                                {tasksLoading ? (

                                    <p className="loading-message">
                                        Searching tasks...
                                    </p>

                                ) : tasks.length === 0 ? (

                                    <p className="empty-state">
                                        No tasks match your filters.
                                    </p>

                                ) : (

                                    tasks.map(function (task) {

                                        return (

                                            <div
                                                className="task-row"
                                                key={task._id}
                                            >

                                                <Circle size={18} />

                                                <div className="task-info">

                                                    <strong>{task.title}</strong>

                                                    <small>
                                                        {task.project && task.project.name
                                                            ? task.project.name
                                                            : "Project"}
                                                    </small>

                                                </div>

                                                <span
                                                    className={
                                                        "priority " +
                                                        task.priority.toLowerCase()
                                                    }
                                                >
                                                    {task.priority}
                                                </span>

                                                <span className="task-status">
                                                    {task.status}
                                                </span>

                                                <div className="task-actions">

                                                    <button
                                                        type="button"
                                                        className="task-action-button edit-task-button"
                                                        title="Edit task"
                                                        onClick={function () {
                                                            openEditTaskModal(task);
                                                        }}
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="task-action-button delete-task-button"
                                                        title="Delete task"
                                                        disabled={deletingTask === task._id}
                                                        onClick={function () {
                                                            deleteTask(task);
                                                        }}
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>

                                                </div>

                                            </div>

                                        );

                                    })

                                )}

                            </section>

                        </>

                    )}

                </section>

                {showProjectModal && (

                    <ProjectModal
                        onClose={function () {
                            setShowProjectModal(false);
                        }}
                        onProjectCreated={loadDashboard}
                    />

                )}

                {showTaskModal && (

                    <TaskModal
                        key={selectedTask ? selectedTask._id : "new-task"}
                        task={selectedTask}
                        projects={projects}
                        onClose={function () {
                            closeTaskModal();
                        }}
                        onTaskCreated={async function () {
                            await loadDashboard();
                            await fetchFilteredTasks();
                        }}
                    />

                )}

            </main>

        </div>
    );
}

export default App;
