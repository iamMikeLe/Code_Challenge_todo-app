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

describe("POST /items/:id/done", () => {
    it("marks an item as done, records finishedAt and saves it", async () => {
        const before = Date.now();

        const response = await request(app).post("/items/1/done");

        expect(response.status).toBe(200);
        expect(response.body).toMatchObject({ id: 1, isDone: true });
        expect(response.body.finishedAt).toBeGreaterThanOrEqual(before);
        expect(response.body.finishedAt).toBeLessThanOrEqual(Date.now());
        expect(response.body.createdAt).toBe(1666874850936);

        const saved = JSON.parse(fs.readFileSync(process.env.DB_FILE, "utf8"));
        expect(saved.items.find((item) => item.id === 1)).toEqual(response.body);
    });

    it("returns 404 for an unknown id and changes nothing", async () => {
        const before = fs.readFileSync(process.env.DB_FILE, "utf8");

        const response = await request(app).post("/items/9999/done");

        expect(response.status).toBe(404);
        expect(fs.readFileSync(process.env.DB_FILE, "utf8")).toBe(before);
    });
});

describe("DELETE /items/done", () => {
    it("deletes only the done items and returns their ids", async () => {
        const before = (await request(app).get("/items")).body;
        const doneIds = before.filter((item) => item.isDone).map((item) => item.id);
        const openItems = before.filter((item) => !item.isDone);
        expect(doneIds.length).toBeGreaterThan(0);

        const response = await request(app).delete("/items/done");

        expect(response.status).toBe(200);
        expect([...response.body].sort()).toEqual([...doneIds].sort());
        expect((await request(app).get("/items")).body).toEqual(openItems);
        expect(JSON.parse(fs.readFileSync(process.env.DB_FILE, "utf8")).items).toEqual(openItems);
    });

    it("returns an empty list and changes nothing when no item is done", async () => {
        const before = (await request(app).get("/items")).body;
        expect(before.some((item) => item.isDone)).toBe(false);
        const savedBefore = fs.readFileSync(process.env.DB_FILE, "utf8");

        const response = await request(app).delete("/items/done");

        expect(response.status).toBe(200);
        expect(response.body).toEqual([]);
        expect((await request(app).get("/items")).body).toEqual(before);
        expect(fs.readFileSync(process.env.DB_FILE, "utf8")).toBe(savedBefore);
    });
});
