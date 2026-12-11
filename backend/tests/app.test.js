
const request = require("supertest");
const app = require("../app");

describe("Application Middleware Tests", function () {

    test("Should allow requests from the frontend origin", async function () {
        const response = await request(app)
            .get("/api/health")
            .set("Origin", "http://localhost:5173");

        expect(response.statusCode).toBe(200);
        expect(
            response.headers["access-control-allow-origin"]
        ).toBe("http://localhost:5173");
    });

    test("Should not allow an unapproved frontend origin", async function () {
        const response = await request(app)
            .get("/api/health")
            .set("Origin", "https://unapproved.example");

        expect(response.statusCode).toBe(200);
        expect(
            response.headers["access-control-allow-origin"]
        ).toBeUndefined();
    });

    test("Should reject invalid JSON", async function () {
        const response = await request(app)
            .post("/api/projects")
            .set("Content-Type", "application/json")
            .send('{"name":');

        expect(response.statusCode).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Invalid JSON request body");
    });

    test("Should reject oversized JSON requests", async function () {
        const largeDescription = "A".repeat(15000);

        const response = await request(app)
            .post("/api/projects")
            .send({
                name: "Test Project",
                description: largeDescription
            });

        expect(response.statusCode).toBe(413);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Request body is too large");
    });

    test("Should return 404 for unknown routes", async function () {
        const response = await request(app)
            .get("/api/unknown-route");

        expect(response.statusCode).toBe(404);
        expect(response.body.success).toBe(false);
        expect(response.body.message).toBe("Route not found");
    });

});
