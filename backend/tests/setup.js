
const mongoose = require("mongoose");
const os = require("os");
const { MongoMemoryServer } = require("mongodb-memory-server");

jest.setTimeout(60000);

let mongoServer;

beforeAll(async function () {
    console.log("Starting in-memory MongoDB...");

    mongoServer = await MongoMemoryServer.create();

    const mongoUri = mongoServer.getUri();

    await mongoose.connect(mongoUri, {
        runtimeAdapters: {
            os: os
        }
    });

    console.log("Test database connected successfully");
});

afterEach(async function () {
    if (mongoose.connection.readyState === 1) {
        const collections = mongoose.connection.collections;

        for (const collectionName of Object.keys(collections)) {
            await collections[collectionName].deleteMany({});
        }
    }
});

afterAll(async function () {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }

    if (mongoServer) {
        await mongoServer.stop();
    }

    console.log("Test database stopped");
});
