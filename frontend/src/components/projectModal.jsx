
import { useState } from "react";
import api from "../services/api";
import { X } from "lucide-react";

function ProjectModal(props) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState("Planning");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        if (!name.trim()) {
            setError("Project name is required.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            await api.post("/projects", {
                name: name.trim(),
                description: description.trim(),
                status: status
            });

            await props.onProjectCreated();
            props.onClose();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to create project."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="modal-overlay">
            <div className="project-modal">

                <div className="modal-header">
                    <div>
                        <h2>Create New Project</h2>
                        <p>Add a project to your workspace.</p>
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

                    <label>Project Name</label>
                    <input
                        type="text"
                        placeholder="Enter project name"
                        value={name}
                        onChange={function (event) {
                            setName(event.target.value);
                        }}
                        maxLength={100}
                        required
                    />

                    <label>Description</label>
                    <textarea
                        placeholder="Describe your project..."
                        value={description}
                        onChange={function (event) {
                            setDescription(event.target.value);
                        }}
                        maxLength={1000}
                        rows="4"
                    />

                    <label>Project Status</label>
                    <select
                        value={status}
                        onChange={function (event) {
                            setStatus(event.target.value);
                        }}
                    >
                        <option value="Planning">Planning</option>
                        <option value="Active">Active</option>
                        <option value="Completed">Completed</option>
                    </select>

                    {error && (
                        <div className="modal-error">{error}</div>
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
                            {loading ? "Creating..." : "Create Project"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default ProjectModal;
