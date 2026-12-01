import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { server } from "./test/setup";

const itemsUrl = "http://localhost:3000/items";

describe("footer counts", () => {
    it("shows the open and done counts and updates them on tick and delete", async () => {
        server.use(
            http.get(itemsUrl, () =>
                HttpResponse.json([
                    { id: 1, label: "A", isDone: false, createdAt: 1 },
                    { id: 2, label: "B", isDone: false, createdAt: 2 },
                    { id: 3, label: "C", isDone: true, createdAt: 3, finishedAt: 4 },
                ])
            ),
            http.post(`${itemsUrl}/1/done`, () =>
                HttpResponse.json({ id: 1, label: "A", isDone: true, createdAt: 1, finishedAt: 5 })
            ),
            http.delete(`${itemsUrl}/2`, () => HttpResponse.json({}))
        );
        render(<App />);
        const footer = within(await screen.findByRole("contentinfo"));

        expect(await footer.findByText("Todo: 2")).toBeInTheDocument();
        expect(footer.getByText("Done: 1")).toBeInTheDocument();

        await userEvent.click(screen.getByRole("checkbox", { name: "A" }));
        expect(await footer.findByText("Todo: 1")).toBeInTheDocument();
        expect(footer.getByText("Done: 2")).toBeInTheDocument();

        await userEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);
        expect(await footer.findByText("Todo: 0")).toBeInTheDocument();
        expect(footer.getByText("Done: 2")).toBeInTheDocument();
    });

    it("shows zero for both counts with an empty list", async () => {
        server.use(http.get(itemsUrl, () => HttpResponse.json([])));
        render(<App />);
        const footer = within(await screen.findByRole("contentinfo"));

        expect(footer.getByText("Todo: 0")).toBeInTheDocument();
        expect(footer.getByText("Done: 0")).toBeInTheDocument();
    });
});
