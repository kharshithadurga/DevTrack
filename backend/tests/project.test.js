
const request = require("supertest");
const mongoose = require("mongoose");

const app = require("../app");
const Project = require("../models/Project");
const Task = require("../models/Task");

describe("Project API Tests", function () {

    async function createTestProject() {
        return await Project.create({
            name: "Test Project",
            description: "Project for API testing",
            status: "Active"
        });
    }

    // ORIGINAL TESTS

    test("POST /api/projects - should create a project", async function () {
        const response = await request(app)
            .post("/api/projects")
            .send({
                name: "DevTrack",
                description: "Project management application",
                status: "Active"
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.name).toBe("DevTrack");
    });

    test("POST /api/projects - should reject an empty project name", async function () {
        const response = await request(app)
            .post("/api/projects")
            .send({
                name: "   "
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Project name is required");
    });

    test("GET /api/projects - should return all projects", async function () {
        await createTestProject();

        const response = await request(app)
            .get("/api/projects");

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.count).toBe(1);
    });

    test("GET /api/projects/:id - should return a project by ID", async function () {
        const project = await createTestProject();

        const response = await request(app)
            .get("/api/projects/" + project._id.toString());

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.name).toBe("Test Project");
    });

    test("GET /api/projects/:id - should reject an invalid ID", async function () {
        const response = await request(app)
            .get("/api/projects/invalid-id");

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("PUT /api/projects/:id - should update a project", async function () {
        const project = await createTestProject();

        const response = await request(app)
            .put("/api/projects/" + project._id.toString())
            .send({
                name: "Updated Project",
                status: "Completed"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.name).toBe("Updated Project");
        expect(response.body.data.status).toBe("Completed");
    });

    test("PUT /api/projects/:id - should reject invalid project data", async function () {
        const project = await createTestProject();

        const response = await request(app)
            .put("/api/projects/" + project._id.toString())
            .send({
                status: "Invalid Status"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("DELETE /api/projects/:id - should delete a project", async function () {
        const project = await createTestProject();

        const response = await request(app)
            .delete("/api/projects/" + project._id.toString());

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);

        const deletedProject = await Project.findById(project._id);

        expect(deletedProject).toBeNull();
    });

    test("DELETE /api/projects/:id - should delete associated tasks", async function () {
        const project = await createTestProject();

        await Task.create({
            title: "Test Task",
            project: project._id,
            priority: "High",
            status: "Todo"
        });

        const response = await request(app)
            .delete("/api/projects/" + project._id.toString());

        expect(response.statusCode).toBe(200);

        const remainingTasks = await Task.find({
            project: project._id
        });

        expect(remainingTasks.length).toBe(0);
    });

    test("DELETE /api/projects/:id - should return 404 for a missing project", async function () {
        const fakeId = new mongoose.Types.ObjectId();

        const response = await request(app)
            .delete("/api/projects/" + fakeId.toString());

        expect(response.statusCode).toBe(404);
        expect(response.body.success).toBe(false);
    });

    // SECURITY TESTS

    test("POST /api/projects - should reject an object as project name", async function () {
        const response = await request(app)
            .post("/api/projects")
            .send({
                name: {
                    "$ne": null
                }
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("POST /api/projects - should reject an array as project name", async function () {
        const response = await request(app)
            .post("/api/projects")
            .send({
                name: ["Invalid", "Project"]
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("POST /api/projects - should reject a non-string description", async function () {
        const response = await request(app)
            .post("/api/projects")
            .send({
                name: "Valid Project",
                description: {
                    "$ne": null
                }
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("POST /api/projects - should reject an invalid status", async function () {
        const response = await request(app)
            .post("/api/projects")
            .send({
                name: "Valid Project",
                status: "Admin"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("PUT /api/projects/:id - should reject an unknown-only update", async function () {
        const project = await createTestProject();

        const response = await request(app)
            .put("/api/projects/" + project._id.toString())
            .send({
                admin: true,
                role: "admin"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("PUT /api/projects/:id - should ignore unknown fields", async function () {
        const project = await createTestProject();

        const response = await request(app)
            .put("/api/projects/" + project._id.toString())
            .send({
                name: "Safe Updated Project",
                admin: true,
                role: "admin"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.data.name).toBe("Safe Updated Project");
        expect(response.body.data.admin).toBeUndefined();
        expect(response.body.data.role).toBeUndefined();
    });

    test("PUT /api/projects/:id - should reject an invalid project ID", async function () {
        const response = await request(app)
            .put("/api/projects/invalid-id")
            .send({
                name: "Updated Project"
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

    test("DELETE /api/projects/:id - should reject an invalid project ID", async function () {
        const response = await request(app)
            .delete("/api/projects/invalid-id");

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
    });

});
