const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const request = require("supertest");
const { afterAll, beforeAll, describe, expect, it } = require("vitest");

const realDataFile = path.join(__dirname, "db.json");
let temporaryDirectory;
let app;

beforeAll(() => {
    temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "todo-server-"));
    const temporaryDataFile = path.join(temporaryDirectory, "db.json");
    fs.copyFileSync(realDataFile, temporaryDataFile);
    process.env.DB_FILE = temporaryDataFile;
    ({ app } = require("./server"));
});

afterAll(() => {
    fs.rmSync(temporaryDirectory, { recursive: true, force: true });
});

describe("GET /items", () => {
    it("returns the seeded items from the temporary copy", async () => {
        const seededItems = JSON.parse(fs.readFileSync(realDataFile, "utf8")).items;

        const response = await request(app).get("/items");

        expect(response.status).toBe(200);
        expect(response.body).toEqual(seededItems);
    });
});
