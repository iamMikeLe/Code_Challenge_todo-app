import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { server } from "./test/setup";

const itemsUrl = "http://localhost:3000/items";
const items = [
    { id: 1, label: "Buy milk", isDone: false, createdAt: 1 },
    { id: 2, label: "Walk the dog", isDone: true, createdAt: 2, finishedAt: 5 },
    { id: 3, label: "Call mum", isDone: true, createdAt: 3, finishedAt: 6 },
];

const openDialog = async () => {
    await userEvent.click(screen.getByRole("button", { name: "Clear all done" }));
    return screen.findByRole("dialog", { name: "Delete 2 done items?" });
};

describe("clearing the done items", () => {
    it("removes them at once, keeps the open ones and moves focus to Add item", async () => {
        let deleteCount = 0;
        let respond: () => void = () => {};
        const responseGate = new Promise<void>((resolve) => {
            respond = resolve;
        });
        server.use(
            http.get(itemsUrl, () => HttpResponse.json(items)),
            http.delete(`${itemsUrl}/done`, async () => {
                deleteCount += 1;
                await responseGate;
                return HttpResponse.json([2, 3]);
            })
        );
        render(<App />);
        await screen.findByText("Buy milk");

        const dialog = await openDialog();
        expect(within(dialog).getByRole("button", { name: "Cancel" })).toHaveFocus();
        await userEvent.click(within(dialog).getByRole("button", { name: "Delete" }));

        await waitFor(() => expect(screen.queryByText("Walk the dog")).not.toBeInTheDocument());
        expect(screen.queryByText("Call mum")).not.toBeInTheDocument();
        expect(screen.getByText("Buy milk")).toBeInTheDocument();

        respond();
        await waitFor(() => expect(screen.getByText("Done: 0")).toBeInTheDocument());
        expect(screen.getByText("Buy milk")).toBeInTheDocument();
        expect(deleteCount).toBe(1);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Add item" })).toHaveFocus();
    });

    it("disables the button when no item is done", async () => {
        server.use(http.get(itemsUrl, () => HttpResponse.json([items[0]])));
        render(<App />);
        await screen.findByText("Buy milk");

        expect(screen.getByRole("button", { name: "Clear all done" })).toBeDisabled();
    });

    it("changes nothing and returns focus to the button when cancelled", async () => {
        let deleteCount = 0;
        server.use(
            http.get(itemsUrl, () => HttpResponse.json(items)),
            http.delete(`${itemsUrl}/done`, () => {
                deleteCount += 1;
                return HttpResponse.json([2, 3]);
            })
        );
        render(<App />);
        await screen.findByText("Buy milk");

        const dialog = await openDialog();
        await userEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(deleteCount).toBe(0);
        expect(screen.getByText("Walk the dog")).toBeInTheDocument();
        expect(screen.getByText("Call mum")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Clear all done" })).toHaveFocus();
    });

    it("shows again a done item the server didn't delete", async () => {
        server.use(
            http.get(itemsUrl, () => HttpResponse.json(items)),
            // Item 3 was ticked just before the clear and isn't done on the server yet.
            http.delete(`${itemsUrl}/done`, () => HttpResponse.json([2]))
        );
        render(<App />);
        await screen.findByText("Buy milk");

        const dialog = await openDialog();
        await userEvent.click(within(dialog).getByRole("button", { name: "Delete" }));

        expect(await screen.findByText("Call mum")).toBeInTheDocument();
        expect(screen.queryByText("Walk the dog")).not.toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("brings the done items back and shows an error when the request fails", async () => {
        server.use(
            http.get(itemsUrl, () => HttpResponse.json(items)),
            http.delete(`${itemsUrl}/done`, () => new HttpResponse(null, { status: 500 }))
        );
        render(<App />);
        await screen.findByText("Buy milk");

        const dialog = await openDialog();
        await userEvent.click(within(dialog).getByRole("button", { name: "Delete" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Could not delete the done items.");
        expect(screen.getByText("Walk the dog")).toBeInTheDocument();
        expect(screen.getByText("Call mum")).toBeInTheDocument();
        expect(screen.getByText("Buy milk")).toBeInTheDocument();
    });
});
