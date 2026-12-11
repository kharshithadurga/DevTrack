
const mongoose = require("mongoose");
const Project = require("../models/Project");
const Task = require("../models/Task");

const allowedStatuses = ["Planning", "Active", "Completed"];

// Validate project input
function validateProjectInput(data, isUpdate) {
    const errors = {};

    if (!isUpdate || data.name !== undefined) {
        if (
            typeof data.name !== "string" ||
            !data.name.trim()
        ) {
            errors.name = "Project name is required";
        } else if (data.name.trim().length > 100) {
            errors.name = "Project name cannot exceed 100 characters";
        }
    }

    if (data.description !== undefined) {
        if (typeof data.description !== "string") {
            errors.description = "Description must be a string";
        } else if (data.description.length > 1000) {
            errors.description = "Description cannot exceed 1000 characters";
        }
    }

    if (data.status !== undefined) {
        if (!allowedStatuses.includes(data.status)) {
            errors.status = "Invalid project status";
        }
    }

    return errors;
}

// Create a project
async function createProject(req, res) {
    try {
        const data = req.body || {};
        const errors = validateProjectInput(data, false);

        if (Object.keys(errors).length > 0) {
            return res.status(400).json({
                success: false,
                message: errors.name || "Invalid project data",
                errors: errors
            });
        }

        const project = await Project.create({
            name: data.name.trim(),
            description: data.description,
            status: data.status
        });

        return res.status(201).json({
            success: true,
            message: "Project created successfully",
            data: project
        });

    } catch (error) {
        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid project data"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create project"
        });
    }
}

// Get all projects
async function getProjects(req, res) {
    try {
        const projects = await Project.find().sort({
            createdAt: -1
        });

        return res.status(200).json({
            success: true,
            count: projects.length,
            data: projects
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch projects"
        });
    }
}

// Get a single project
async function getProjectById(req, res) {
    try {
        const projectId = req.params.id;

        if (!mongoose.isValidObjectId(projectId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        return res.status(200).json({
            success: true,
            data: project
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch project"
        });
    }
}

// Update a project
async function updateProject(req, res) {
    try {
        const projectId = req.params.id;

        if (!mongoose.isValidObjectId(projectId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const data = req.body || {};
        const allowedFields = ["name", "description", "status"];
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

        const errors = validateProjectInput(updates, true);

        if (Object.keys(errors).length > 0) {
            return res.status(400).json({
                success: false,
                message: errors.name || "Invalid project data",
                errors: errors
            });
        }

        if (updates.name !== undefined) {
            updates.name = updates.name.trim();
        }

        const project = await Project.findByIdAndUpdate(
            projectId,
            updates,
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project updated successfully",
            data: project
        });

    } catch (error) {
        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid project data"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update project"
        });
    }
}

// Delete a project and its associated tasks
async function deleteProject(req, res) {
    try {
        const projectId = req.params.id;

        if (!mongoose.isValidObjectId(projectId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        await Task.deleteMany({
            project: project._id
        });

        await Project.findByIdAndDelete(project._id);

        return res.status(200).json({
            success: true,
            message: "Project and associated tasks deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to delete project"
        });
    }
}

module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject
};
