import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { server } from "./setup";

describe("test setup", () => {
    it("answers a request with the MSW handler", async () => {
        server.use(http.get("http://localhost:3000/items", () => HttpResponse.json([{ id: 1 }])));

        const response = await fetch("http://localhost:3000/items");

        expect(await response.json()).toEqual([{ id: 1 }]);
    });

    it("errors on a request without a handler", async () => {
        await expect(fetch("http://localhost:3000/unhandled")).rejects.toMatchObject({
            cause: { message: expect.stringContaining("[MSW] Cannot bypass a request") },
        });
    });
});
