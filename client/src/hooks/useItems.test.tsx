import { render, screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { App } from "../App";
import { server } from "../test/setup";

const itemsUrl = "http://localhost:3000/items";

describe("loading items", () => {
    it("shows the items returned by the server", async () => {
        server.use(
            http.get(itemsUrl, () =>
                HttpResponse.json([
                    { id: 1, label: "Buy milk", isDone: false, createdAt: 1 },
                    { id: 2, label: "Walk the dog", isDone: true, createdAt: 2, finishedAt: 3 },
                ]),
            ),
        );

        render(<App />);

        expect(screen.getByText("Loading...")).toBeInTheDocument();
        expect(await screen.findByText("Buy milk")).toBeInTheDocument();
        expect(screen.getByText("Walk the dog")).toBeInTheDocument();
        expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
    });

    it("shows an error message when the request fails", async () => {
        server.use(http.get(itemsUrl, () => new HttpResponse(null, { status: 500 })));

        render(<App />);

        expect(await screen.findByRole("alert")).toHaveTextContent("Could not load the items.");
    });
});
