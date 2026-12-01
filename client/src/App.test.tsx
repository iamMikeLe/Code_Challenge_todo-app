import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { server } from "./test/setup";

const itemsUrl = "http://localhost:3000/items";

describe("loading items", () => {
    it("shows the items returned by the server", async () => {
        server.use(
            http.get(itemsUrl, () =>
                HttpResponse.json([
                    { id: 1, label: "Buy milk", isDone: false, createdAt: 1 },
                    { id: 2, label: "Walk the dog", isDone: true, createdAt: 2, finishedAt: 3 },
                ])
            )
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

describe("adding an item", () => {
    const openForm = async () => {
        await screen.findByRole("button", { name: "Add item" });
        await userEvent.click(screen.getByRole("button", { name: "Add item" }));
    };

    it("posts the label and shows the new item", async () => {
        const bodies: unknown[] = [];
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([])),
            http.post(itemsUrl, async ({ request }) => {
                const body = await request.json();
                bodies.push(body);
                return HttpResponse.json({ id: 1, label: "Buy milk", isDone: false, createdAt: 1 }, { status: 201 });
            })
        );
        render(<App />);

        await openForm();
        await userEvent.type(screen.getByRole("textbox", { name: "Item label" }), "Buy milk");
        await userEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByText("Buy milk")).toBeInTheDocument();
        expect(bodies).toEqual([{ label: "Buy milk", isDone: false }]);
        expect(screen.queryByRole("textbox", { name: "Item label" })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Add item" })).toBeInTheDocument();
    });

    it("brings the add button back when the form is cancelled", async () => {
        server.use(http.get(itemsUrl, () => HttpResponse.json([])));
        render(<App />);

        await openForm();
        expect(screen.queryByRole("button", { name: "Add item" })).not.toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.getByRole("button", { name: "Add item" })).toBeInTheDocument();
    });

    it("shows an error and keeps the list when the request fails", async () => {
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([{ id: 1, label: "Buy milk", isDone: false, createdAt: 1 }])),
            http.post(itemsUrl, () => new HttpResponse(null, { status: 500 }))
        );
        render(<App />);

        await screen.findByText("Buy milk");
        await openForm();
        await userEvent.type(screen.getByRole("textbox", { name: "Item label" }), "Walk the dog");
        await userEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Could not add the item.");
        expect(screen.getByText("Buy milk")).toBeInTheDocument();
        expect(screen.queryByText("Walk the dog")).not.toBeInTheDocument();
    });
});

describe("adding an empty label", () => {
    it("sends no request and keeps the form open", async () => {
        let postCount = 0;
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([])),
            http.post(itemsUrl, () => {
                postCount += 1;
                return new HttpResponse(null, { status: 500 });
            })
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("button", { name: "Add item" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Item label" }), "   ");
        await userEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(postCount).toBe(0);
        expect(screen.getByRole("textbox", { name: "Item label" })).toBeInTheDocument();
    });

    it("trims the label before sending it", async () => {
        const bodies: unknown[] = [];
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([])),
            http.post(itemsUrl, async ({ request }) => {
                bodies.push(await request.json());
                return HttpResponse.json({ id: 1, label: "Buy milk", isDone: false, createdAt: 1 }, { status: 201 });
            })
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("button", { name: "Add item" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Item label" }), "  Buy milk ");
        await userEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByText("Buy milk")).toBeInTheDocument();
        expect(bodies).toEqual([{ label: "Buy milk", isDone: false }]);
    });
});

describe("editing an item", () => {
    const existingItem = { id: 1, label: "Buy milk", isDone: false, createdAt: 1 };

    it("patches the label and shows the new one", async () => {
        const bodies: unknown[] = [];
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([existingItem])),
            http.patch(`${itemsUrl}/1`, async ({ request }) => {
                const body = (await request.json()) as { label: string };
                bodies.push(body);
                return HttpResponse.json({ ...existingItem, ...body });
            })
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("button", { name: "Edit" }));
        const input = screen.getByRole("textbox", { name: "Item label" });
        expect(input).toHaveValue("Buy milk");
        await userEvent.clear(input);
        await userEvent.type(input, "Buy oat milk");
        await userEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByText("Buy oat milk")).toBeInTheDocument();
        expect(bodies).toEqual([{ label: "Buy oat milk" }]);
        expect(screen.queryByRole("textbox", { name: "Item label" })).not.toBeInTheDocument();
    });

    it("keeps the label and sends nothing when cancelled", async () => {
        let patchCount = 0;
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([existingItem])),
            http.patch(`${itemsUrl}/1`, () => {
                patchCount += 1;
                return new HttpResponse(null, { status: 500 });
            })
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("button", { name: "Edit" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Item label" }), " changed");
        await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.getByText("Buy milk")).toBeInTheDocument();
        expect(patchCount).toBe(0);
    });

    it("opens the form without sending a delete request", async () => {
        let deleteCount = 0;
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([existingItem])),
            http.delete(`${itemsUrl}/1`, () => {
                deleteCount += 1;
                return HttpResponse.json({});
            })
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("button", { name: "Edit" }));

        expect(screen.getByRole("textbox", { name: "Item label" })).toBeInTheDocument();
        expect(deleteCount).toBe(0);
    });

    it("shows an error and keeps the old label when the request fails", async () => {
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([existingItem])),
            http.patch(`${itemsUrl}/1`, () => new HttpResponse(null, { status: 500 }))
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("button", { name: "Edit" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Item label" }), " changed");
        await userEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Could not save the item.");
        expect(screen.getByText("Buy milk")).toBeInTheDocument();
    });

    it("sends no request for an empty label and keeps the form open", async () => {
        let patchCount = 0;
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([existingItem])),
            http.patch(`${itemsUrl}/1`, () => {
                patchCount += 1;
                return new HttpResponse(null, { status: 500 });
            })
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("button", { name: "Edit" }));
        await userEvent.clear(screen.getByRole("textbox", { name: "Item label" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Item label" }), "   ");
        await userEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(patchCount).toBe(0);
        expect(screen.getByRole("textbox", { name: "Item label" })).toBeInTheDocument();
    });

    it("trims the label before sending it", async () => {
        const bodies: unknown[] = [];
        server.use(
            http.get(itemsUrl, () => HttpResponse.json([existingItem])),
            http.patch(`${itemsUrl}/1`, async ({ request }) => {
                const body = (await request.json()) as { label: string };
                bodies.push(body);
                return HttpResponse.json({ ...existingItem, ...body });
            })
        );
        render(<App />);

        await userEvent.click(await screen.findByRole("button", { name: "Edit" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Item label" }), "  ");
        await userEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(await screen.findByText("Buy milk")).toBeInTheDocument();
        expect(bodies).toEqual([{ label: "Buy milk" }]);
    });
});
