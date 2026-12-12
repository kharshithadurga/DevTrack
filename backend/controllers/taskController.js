
const mongoose = require("mongoose");
const Task = require("../models/Task");
const Project = require("../models/Project");

const allowedPriorities = ["Low", "Medium", "High"];
const allowedStatuses = ["Todo", "In Progress", "Completed"];

// Escape special characters in search input
function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Validate task input
function validateTaskInput(data, isUpdate) {
    const errors = {};

    if (!isUpdate || data.title !== undefined) {
        if (
            typeof data.title !== "string" ||
            !data.title.trim()
        ) {
            errors.title = "Task title is required";
        } else if (data.title.trim().length > 120) {
            errors.title = "Task title cannot exceed 120 characters";
        }
    }

    if (data.description !== undefined) {
        if (typeof data.description !== "string") {
            errors.description = "Description must be a string";
        } else if (data.description.length > 2000) {
            errors.description = "Description cannot exceed 2000 characters";
        }
    }

    if (data.priority !== undefined) {
        if (!allowedPriorities.includes(data.priority)) {
            errors.priority = "Invalid task priority";
        }
    }

    if (data.status !== undefined) {
        if (!allowedStatuses.includes(data.status)) {
            errors.status = "Invalid task status";
        }
    }

    if (data.dueDate !== undefined && data.dueDate !== null && data.dueDate !== "") {
        if (
            typeof data.dueDate !== "string" &&
            !(data.dueDate instanceof Date)
        ) {
            errors.dueDate = "Invalid due date";
        } else if (isNaN(Date.parse(data.dueDate))) {
            errors.dueDate = "Invalid due date";
        }
    }

    return errors;
}

// Create a task
async function createTask(req, res) {
    try {
        const data = req.body || {};

        const errors = validateTaskInput(data, false);

        if (Object.keys(errors).length > 0) {
            return res.status(400).json({
                success: false,
                message: errors.title || "Invalid task data",
                errors: errors
            });
        }

        if (
            typeof data.project !== "string" ||
            !mongoose.isValidObjectId(data.project)
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid project ID is required"
            });
        }

        const existingProject = await Project.findById(data.project);

        if (!existingProject) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const task = await Task.create({
            title: data.title.trim(),
            description: data.description,
            project: data.project,
            priority: data.priority,
            status: data.status,
            dueDate: data.dueDate || null
        });

        return res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: task
        });

    } catch (error) {
        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid task data"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create task"
        });
    }
}

// Get all tasks with optional filters
async function getTasks(req, res) {
    try {
        const filter = {};

        if (req.query.status) {
            if (!allowedStatuses.includes(req.query.status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid task status"
                });
            }

            filter.status = req.query.status;
        }

        if (req.query.priority) {
            if (!allowedPriorities.includes(req.query.priority)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid task priority"
                });
            }

            filter.priority = req.query.priority;
        }

        if (req.query.project) {
            if (!mongoose.isValidObjectId(req.query.project)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid project ID"
                });
            }

            filter.project = req.query.project;
        }

        if (req.query.search !== undefined) {
            if (typeof req.query.search !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid search query"
                });
            }

            const search = req.query.search.trim();

            if (search.length > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Search query is too long"
                });
            }

            if (search) {
                filter.title = {
                    $regex: escapeRegex(search),
                    $options: "i"
                };
            }
        }

        const tasks = await Task.find(filter)
            .populate("project", "name")
            .sort({
                createdAt: -1
            });

        return res.status(200).json({
            success: true,
            count: tasks.length,
            data: tasks
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch tasks"
        });
    }
}

// Get a single task
async function getTaskById(req, res) {
    try {
        const taskId = req.params.id;

        if (!mongoose.isValidObjectId(taskId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await Task.findById(taskId)
            .populate("project", "name");

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: task
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch task"
        });
    }
}

// Update a task
async function updateTask(req, res) {
    try {
        const taskId = req.params.id;

        if (!mongoose.isValidObjectId(taskId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const data = req.body || {};

        const allowedFields = [
            "title",
            "description",
            "project",
            "priority",
            "status",
            "dueDate"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                updates[field] = data[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one valid field is required"
            });
        }

        if (updates.project !== undefined) {
            if (
                typeof updates.project !== "string" ||
                !mongoose.isValidObjectId(updates.project)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "A valid project ID is required"
                });
            }

            const existingProject = await Project.findById(updates.project);

            if (!existingProject) {
                return res.status(404).json({
                    success: false,
                    message: "Project not found"
                });
            }
        }

        const errors = validateTaskInput(updates, true);

        if (Object.keys(errors).length > 0) {
            return res.status(400).json({
                success: false,
                message: errors.title || "Invalid task data",
                errors: errors
            });
        }

        if (updates.title !== undefined) {
            updates.title = updates.title.trim();
        }

        if (updates.dueDate === "") {
            updates.dueDate = null;
        }

        const task = await Task.findByIdAndUpdate(
            taskId,
            updates,
            {
                returnDocument: "after",
                runValidators: true
            }
        ).populate("project", "name");

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: task
        });

    } catch (error) {
        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid task data"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update task"
        });
    }
}

// Delete a task
async function deleteTask(req, res) {
    try {
        const taskId = req.params.id;

        if (!mongoose.isValidObjectId(taskId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task ID"
            });
        }

        const task = await Task.findByIdAndDelete(taskId);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete task"
        });
    }
}

module.exports = {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
};
