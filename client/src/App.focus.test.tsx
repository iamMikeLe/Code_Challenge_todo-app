import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { server } from "./test/setup";

const itemsUrl = "http://localhost:3000/items";
// The list shows the newest first: Call mum, Walk the dog, Buy milk.
const items = [
    { id: 1, label: "Buy milk", isDone: false, createdAt: 1 },
    { id: 2, label: "Walk the dog", isDone: false, createdAt: 2 },
    { id: 3, label: "Call mum", isDone: false, createdAt: 3 },
];

const showItems = async (shownItems: typeof items) => {
    server.use(
        http.get(itemsUrl, () => HttpResponse.json(shownItems)),
        http.delete(`${itemsUrl}/:id`, () => HttpResponse.json({}))
    );
    render(<App />);
    await screen.findByText(shownItems[0].label);
};

/** Reaches the row's Delete button by keyboard and presses it. */
const deleteByKeyboard = async (label: string) => {
    screen.getByRole("checkbox", { name: label }).focus();
    await userEvent.tab();
    await userEvent.keyboard("{Enter}");
};

describe("focus after deleting an item", () => {
    it("moves to the next row's checkbox after deleting the first row", async () => {
        await showItems(items);

        await deleteByKeyboard("Call mum");

        await waitFor(() => expect(screen.queryByText("Call mum")).not.toBeInTheDocument());
        expect(screen.getByRole("checkbox", { name: "Walk the dog" })).toHaveFocus();
    });

    it("moves to the next row's checkbox after deleting a middle row", async () => {
        await showItems(items);

        await deleteByKeyboard("Walk the dog");

        await waitFor(() => expect(screen.queryByText("Walk the dog")).not.toBeInTheDocument());
        expect(screen.getByRole("checkbox", { name: "Buy milk" })).toHaveFocus();
    });

    it("moves to the new last row's checkbox after deleting the last row", async () => {
        await showItems(items);

        await deleteByKeyboard("Buy milk");

        await waitFor(() => expect(screen.queryByText("Buy milk")).not.toBeInTheDocument());
        expect(screen.getByRole("checkbox", { name: "Walk the dog" })).toHaveFocus();
    });

    it("moves to the Add item button after deleting the only row", async () => {
        await showItems([items[0]]);

        await deleteByKeyboard("Buy milk");

        await waitFor(() => expect(screen.queryByText("Buy milk")).not.toBeInTheDocument());
        expect(screen.getByRole("button", { name: "Add item" })).toHaveFocus();
    });

    it("leaves focus on the Delete button when the request fails", async () => {
        server.use(
            http.get(itemsUrl, () => HttpResponse.json(items)),
            http.delete(`${itemsUrl}/1`, () => new HttpResponse(null, { status: 500 }))
        );
        render(<App />);
        await screen.findByText("Buy milk");

        await deleteByKeyboard("Buy milk");

        expect(await screen.findByRole("alert")).toHaveTextContent("Could not delete the item.");
        expect(screen.getAllByRole("button", { name: "Delete" })[2]).toHaveFocus();
    });
});
