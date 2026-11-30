import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const realDataFile = fileURLToPath(new URL("./db.json", import.meta.url));
let temporaryDirectory;
let app;

beforeAll(async () => {
    temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "todo-server-"));
    const temporaryDataFile = path.join(temporaryDirectory, "db.json");
    fs.copyFileSync(realDataFile, temporaryDataFile);
    process.env.DB_FILE = temporaryDataFile;
    // Imported after DB_FILE is set, because the server reads it on load.
    ({ app } = (await import("./server.js")).default);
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
