import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { server } from "./test/setup";

const itemsUrl = "http://localhost:3000/items";
const todoItem = { id: 1, label: "Buy milk", isDone: false, createdAt: 1 };
const doneItem = { id: 1, label: "Buy milk", isDone: true, createdAt: 1, finishedAt: 5 };

describe("completing an item", () => {
    it("calls the done endpoint and checks the checkbox", async () => {
        let doneCount = 0;
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([todoItem])),
            http.post(`${itemsUrl}/1/done`, () => {
                doneCount += 1;
                return HttpResponse.json(doneItem);
            })
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("checkbox", { name: "Buy milk" }));

        expect(await screen.findByRole("checkbox", { name: "Buy milk", checked: true })).toBeInTheDocument();
        expect(doneCount).toBe(1);
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("clears an earlier error message after a successful tick", async () => {
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([todoItem])),
            http.delete(`${itemsUrl}/1`, () => new HttpResponse(null, { status: 500 })),
            http.post(`${itemsUrl}/1/done`, () => HttpResponse.json(doneItem))
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("Could not delete the item.");
        await userEvent.click(screen.getByRole("checkbox", { name: "Buy milk" }));

        expect(await screen.findByRole("checkbox", { name: "Buy milk", checked: true })).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
    });

    it("patches isDone and finishedAt when an item is unticked", async () => {
        const bodies: unknown[] = [];
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([doneItem])),
            http.patch(`${itemsUrl}/1`, async ({ request }) => {
                bodies.push(await request.json());
                return HttpResponse.json({ id: 1, label: "Buy milk", isDone: false, createdAt: 1, finishedAt: null });
            })
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("checkbox", { name: "Buy milk", checked: true }));

        expect(await screen.findByRole("checkbox", { name: "Buy milk", checked: false })).toBeInTheDocument();
        expect(bodies).toEqual([{ isDone: false, finishedAt: null }]);
    });

    it("returns the checkbox to unchecked and shows a message when ticking fails", async () => {
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([todoItem])),
            http.post(`${itemsUrl}/1/done`, () => new HttpResponse(null, { status: 500 }))
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("checkbox", { name: "Buy milk" }));

        expect(await screen.findByRole("checkbox", { name: "Buy milk", checked: false })).toBeInTheDocument();
        expect(screen.getByRole("alert")).toHaveTextContent("Could not update the item.");
    });

    it("returns the checkbox to checked and shows a message when unticking fails", async () => {
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([doneItem])),
            http.patch(`${itemsUrl}/1`, () => new HttpResponse(null, { status: 500 }))
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("checkbox", { name: "Buy milk" }));

        expect(await screen.findByRole("checkbox", { name: "Buy milk", checked: true })).toBeInTheDocument();
        expect(screen.getByRole("alert")).toHaveTextContent("Could not update the item.");
    });
});
