import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { server } from "./test/setup";

const itemsUrl = "http://localhost:3000/items";
const items = [
    { id: 1, label: "Buy milk", isDone: false, createdAt: 1 },
    { id: 2, label: "Walk the dog", isDone: false, createdAt: 2 },
];

describe("deleting an item", () => {
    it("sends a delete request and removes the row", async () => {
        let deletedPath = "";
        server.use(
            http.get(itemsUrl, () => HttpResponse.json(items)),
            http.delete(`${itemsUrl}/1`, ({ request }) => {
                deletedPath = new URL(request.url).pathname;
                return HttpResponse.json({});
            })
        );
        render(<App />);

        await screen.findByText("Buy milk");
        await userEvent.click(screen.getAllByRole("button", { name: "Delete" })[1]);

        await waitFor(() => expect(screen.queryByText("Buy milk")).not.toBeInTheDocument());
        expect(deletedPath).toBe("/items/1");
        expect(screen.getByText("Walk the dog")).toBeInTheDocument();
    });

    it("keeps the row and shows an error when the request fails", async () => {
        let deletedPath = "";
        server.use(
            http.get(itemsUrl, () => HttpResponse.json(items)),
            http.delete(`${itemsUrl}/1`, ({ request }) => {
                deletedPath = new URL(request.url).pathname;
                return new HttpResponse(null, { status: 500 });
            })
        );
        render(<App />);

        await screen.findByText("Buy milk");
        await userEvent.click(screen.getAllByRole("button", { name: "Delete" })[1]);

        expect(await screen.findByRole("alert")).toHaveTextContent("Could not delete the item.");
        expect(deletedPath).toBe("/items/1");
        expect(screen.getByText("Buy milk")).toBeInTheDocument();
    });
});
