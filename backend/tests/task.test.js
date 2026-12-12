
const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../app");
const Project = require("../models/Project");
const Task = require("../models/Task");

describe("Task API Tests", function () {
    let project;

    async function createTestProject() {
        return await Project.create({
            name: "Test Project",
            description: "Project for task API testing",
            status: "Active"
        });
    }

    async function createTestTask() {
        return await Task.create({
            title: "Test Task",
            description: "Task for API testing",
            project: project._id,
            priority: "High",
            status: "Todo"
        });
    }

    beforeEach(async function () {
        project = await createTestProject();
    });

    // ORIGINAL TESTS

    test("POST /api/tasks - should create a task", async function () {
        const response = await request(app)
            .post("/api/tasks")
            .send({
                title: "Build Dashboard",
                description: "Create the DevTrack dashboard",
                project: project._id.toString(),
                priority: "High",
                status: "Todo"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.title).toBe("Build Dashboard");
    });

    test("POST /api/tasks - should reject an empty title", async function () {
        const response = await request(app)
            .post("/api/tasks")
            .send({
                title: "   ",
                project: project._id.toString()
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("POST /api/tasks - should reject an invalid project ID", async function () {
        const response = await request(app)
            .post("/api/tasks")
            .send({
                title: "Test Task",
                project: "invalid-project-id"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("POST /api/tasks - should reject a nonexistent project", async function () {
        const fakeProjectId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .post("/api/tasks")
            .send({
                title: "Test Task",
                project: fakeProjectId.toString()
            });

        expect(response.statusCode).toBe(404);
        expect(response.body.success).toBe(false);
    });

    test("GET /api/tasks - should return all tasks", async function () {
        await createTestTask();

        const response = await request(app)
            .get("/api/tasks");

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.count).toBe(1);
        expect(response.body.data[0].title).toBe("Test Task");
    });

    test("GET /api/tasks - should filter tasks", async function () {
        await createTestTask();

        const response = await request(app)
            .get("/api/tasks")
            .query({
                status: "Todo",
                priority: "High"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.count).toBe(1);
    });

    test("GET /api/tasks/:id - should return a task by ID", async function () {
        const task = await createTestTask();

        const response = await request(app)
            .get("/api/tasks/" + task._id.toString());

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.title).toBe("Test Task");
    });

    test("PUT /api/tasks/:id - should update task fields without changing its project", async function () {
        const task = await createTestTask();

        const response = await request(app)
            .put("/api/tasks/" + task._id.toString())
            .send({
                title: "Updated Task",
                status: "In Progress",
                priority: "Medium"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.title).toBe("Updated Task");
        expect(response.body.data.status).toBe("In Progress");
        expect(response.body.data.project._id).toBe(project._id.toString());

        const updatedTask = await Task.findById(task._id);
        expect(updatedTask.project.toString()).toBe(project._id.toString());
    });

    test("PUT /api/tasks/:id - should reassign a task to another project", async function () {
        const task = await createTestTask();
        const newProject = await createTestProject();

        const response = await request(app)
            .put("/api/tasks/" + task._id.toString())
            .send({
                project: newProject._id.toString()
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.project._id).toBe(newProject._id.toString());

        const updatedTask = await Task.findById(task._id);
        expect(updatedTask.project.toString()).toBe(newProject._id.toString());
    });

    test("PUT /api/tasks/:id - should reject an invalid project ID", async function () {
        const task = await createTestTask();

        const response = await request(app)
            .put("/api/tasks/" + task._id.toString())
            .send({
                project: "invalid-project-id"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("PUT /api/tasks/:id - should reject a nonexistent project", async function () {
        const task = await createTestTask();
        const nonexistentProjectId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .put("/api/tasks/" + task._id.toString())
            .send({
                project: nonexistentProjectId.toString()
            });

        expect(response.statusCode).toBe(404);
        expect(response.body.success).toBe(false);
    });

    test("PUT /api/tasks/:id - should reject invalid task data", async function () {
        const task = await createTestTask();

        const response = await request(app)
            .put("/api/tasks/" + task._id.toString())
            .send({
                priority: "Urgent"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("DELETE /api/tasks/:id - should delete a task", async function () {
        const task = await createTestTask();

        const response = await request(app)
            .delete("/api/tasks/" + task._id.toString());

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);

        const deletedTask = await Task.findById(task._id);

        expect(deletedTask).toBeNull();
    });

    test("DELETE /api/tasks/:id - should return 404 for a missing task", async function () {
        const fakeTaskId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .delete("/api/tasks/" + fakeTaskId.toString());

        expect(response.statusCode).toBe(404);
        expect(response.body.success).toBe(false);
    });

    // SECURITY TESTS

    test("POST /api/tasks - should reject an object as title", async function () {
        const response = await request(app)
            .post("/api/tasks")
            .send({
                title: { "$ne": null },
                project: project._id.toString()
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("POST /api/tasks - should reject an array as title", async function () {
        const response = await request(app)
            .post("/api/tasks")
            .send({
                title: ["Invalid", "Title"],
                project: project._id.toString()
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("PUT /api/tasks/:id - should reject an unknown-only update", async function () {
        const task = await createTestTask();

        const response = await request(app)
            .put("/api/tasks/" + task._id.toString())
            .send({
                admin: true,
                role: "admin"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("PUT /api/tasks/:id - should ignore unknown fields", async function () {
        const task = await createTestTask();

        const response = await request(app)
            .put("/api/tasks/" + task._id.toString())
            .send({
                title: "Safe Updated Title",
                admin: true,
                role: "admin"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.data.title).toBe("Safe Updated Title");
        expect(response.body.data.admin).toBeUndefined();
        expect(response.body.data.role).toBeUndefined();
    });

    test("GET /api/tasks - should reject an invalid status filter", async function () {
        const response = await request(app)
            .get("/api/tasks")
            .query({
                status: "Unknown"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("GET /api/tasks - should reject an invalid priority filter", async function () {
        const response = await request(app)
            .get("/api/tasks")
            .query({
                priority: "Critical"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("GET /api/tasks - should reject an excessively long search query", async function () {
        const longSearch = "a".repeat(101);

        const response = await request(app)
            .get("/api/tasks")
            .query({
                search: longSearch
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("GET /api/tasks - should treat regex characters as literal text", async function () {
        await Task.create({
            title: "Normal Task",
            project: project._id,
            priority: "Medium",
            status: "Todo"
        });

        const response = await request(app)
            .get("/api/tasks")
            .query({
                search: ".*"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.count).toBe(0);
    });
});
