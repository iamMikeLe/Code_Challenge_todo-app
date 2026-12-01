import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { server } from "./test/setup";

const itemsUrl = "http://localhost:3000/items";
const existingItem = { id: 1, label: "Buy milk", isDone: false, createdAt: 1 };

describe("keyboard focus after closing a form", () => {
    it("returns to the add button after cancelling the add form", async () => {
        server.use(http.get(itemsUrl, () => HttpResponse.json([])));
        render(<App />);

        await userEvent.click(await screen.findByRole("button", { name: "Add item" }));
        await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.getByRole("button", { name: "Add item" })).toHaveFocus();
    });

    it("returns to the add button after saving the add form", async () => {
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([])),
            http.post(itemsUrl, () => HttpResponse.json(existingItem, { status: 201 }))
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("button", { name: "Add item" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Item label" }), "Buy milk");
        await userEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByText("Buy milk")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Add item" })).toHaveFocus();
    });

    it("returns to the edit button after cancelling the edit form", async () => {
        server.use(http.get(itemsUrl, () => HttpResponse.json([existingItem])));
        render(<App />);

        await userEvent.click(await screen.findByRole("button", { name: "Edit" }));
        await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.getByRole("button", { name: "Edit" })).toHaveFocus();
    });

    it("returns to the edit button after saving the edit form", async () => {
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([existingItem])),
            http.patch(`${itemsUrl}/1`, () => HttpResponse.json({ ...existingItem, label: "Buy tea" }))
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("button", { name: "Edit" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Item label" }), "x");
        await userEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByText("Buy tea")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Edit" })).toHaveFocus();
    });
});
