
import { useState } from "react";
import api from "../services/api";
import { X } from "lucide-react";

function TaskModal(props) {
    const editing = Boolean(props.task);

    const initialTask = props.task || {};

    const [title, setTitle] = useState(initialTask.title || "");
    const [description, setDescription] = useState(initialTask.description || "");

    const [project, setProject] = useState(
        initialTask.project
            ? initialTask.project._id || initialTask.project
            : ""
    );

    const [priority, setPriority] = useState(
        initialTask.priority || "Medium"
    );

    const [status, setStatus] = useState(
        initialTask.status || "Todo"
    );

    const [dueDate, setDueDate] = useState(
        initialTask.dueDate
            ? new Date(initialTask.dueDate).toISOString().split("T")[0]
            : ""
    );

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        if (!title.trim()) {
            setError("Task title is required.");
            return;
        }

        if (!project) {
            setError("Please select a project.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const taskData = {
                title: title.trim(),
                description: description.trim(),
                project: project,
                priority: priority,
                status: status,
                dueDate: dueDate || null
            };

            if (editing) {
                await api.put("/tasks/" + initialTask._id, taskData);
            } else {
                await api.post("/tasks", taskData);
            }

            await props.onTaskCreated();
            props.onClose();

        } catch (error) {
            console.error("Task saving error:", error);

            if (error.response && error.response.data) {
                setError(
                    error.response.data.message ||
                    "Unable to save task."
                );
            } else {
                setError("Unable to save task. Please try again.");
            }

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="modal-overlay">

            <div className="project-modal">

                <div className="modal-header">

                    <div>
                        <h2>
                            {editing ? "Edit Task" : "Create New Task"}
                        </h2>

                        <p>
                            {editing
                                ? "Update your task details."
                                : "Add a task to your project."}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="modal-close"
                        onClick={props.onClose}
                    >
                        <X size={20} />
                    </button>

                </div>

                <form onSubmit={handleSubmit}>

                    <label>Task Title</label>

                    <input
                        type="text"
                        placeholder="Enter task title"
                        value={title}
                        onChange={function (event) {
                            setTitle(event.target.value);
                        }}
                        maxLength={120}
                        required
                    />

                    <label>Description</label>

                    <textarea
                        placeholder="Describe your task..."
                        value={description}
                        onChange={function (event) {
                            setDescription(event.target.value);
                        }}
                        maxLength={2000}
                        rows="3"
                    />

                    <label>Select Project</label>

                    <select
                        value={project}
                        onChange={function (event) {
                            setProject(event.target.value);
                        }}
                        required
                    >
                        <option value="">Choose a project</option>

                        {props.projects.map(function (item) {
                            return (
                                <option
                                    key={item._id}
                                    value={item._id}
                                >
                                    {item.name}
                                </option>
                            );
                        })}

                    </select>

                    <label>Priority</label>

                    <select
                        value={priority}
                        onChange={function (event) {
                            setPriority(event.target.value);
                        }}
                    >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                    </select>

                    <label>Status</label>

                    <select
                        value={status}
                        onChange={function (event) {
                            setStatus(event.target.value);
                        }}
                    >
                        <option value="Todo">Todo</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                    </select>

                    <label>Due Date</label>

                    <input
                        type="date"
                        value={dueDate}
                        onChange={function (event) {
                            setDueDate(event.target.value);
                        }}
                    />

                    {error && (
                        <div className="modal-error">
                            {error}
                        </div>
                    )}

                    <div className="modal-actions">

                        <button
                            type="button"
                            className="cancel-button"
                            onClick={props.onClose}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={loading}
                        >
                            {loading
                                ? "Saving..."
                                : editing
                                    ? "Save Changes"
                                    : "Create Task"}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

export default TaskModal;
