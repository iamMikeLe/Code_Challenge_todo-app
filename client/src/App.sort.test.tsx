import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { server } from "./test/setup";

const itemsUrl = "http://localhost:3000/items";
const items = [
    { id: 1, label: "Old done", isDone: true, createdAt: 1, finishedAt: 50 },
    { id: 2, label: "Old todo", isDone: false, createdAt: 2 },
    { id: 3, label: "New todo", isDone: false, createdAt: 3 },
];

const shownLabels = () => screen.getAllByText(/^(Old|New) /).map((element) => element.textContent);

describe("item order", () => {
    it("lists open items first, newest first, then done items", async () => {
        server.use(http.get(itemsUrl, () => HttpResponse.json(items)));
        render(<App />);

        await screen.findByText("Old done");

        expect(shownLabels()).toEqual(["New todo", "Old todo", "Old done"]);
    });

    it("moves an item below the open ones when it is ticked", async () => {
        server.use(
            http.get(itemsUrl, () => HttpResponse.json(items)),
            http.post(`${itemsUrl}/3/done`, () =>
                HttpResponse.json({ id: 3, label: "New todo", isDone: true, createdAt: 3, finishedAt: 60 })
            )
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("checkbox", { name: "New todo" }));
        await screen.findByRole("checkbox", { name: "New todo", checked: true });

        expect(shownLabels()).toEqual(["Old todo", "New todo", "Old done"]);
    });
});
