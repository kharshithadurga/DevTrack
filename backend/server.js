
require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/database");

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        await connectDB();

        app.listen(PORT, function () {
            console.log("================================");
            console.log("       DEVTRACK API SERVER      ");
            console.log("================================");
            console.log("Server running on port: " + PORT);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();
