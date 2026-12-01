import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Header } from "./Header";

describe("Header", () => {
    it("renders its title as a heading", () => {
        render(<Header onItemAdd={vi.fn()}>Todo list</Header>);

        expect(screen.getByRole("heading", { name: "Todo list" })).toBeInTheDocument();
    });

    it("returns focus to the add button after cancelling the form", async () => {
        render(<Header onItemAdd={vi.fn()}>Todo list</Header>);

        await userEvent.click(screen.getByRole("button", { name: "Add item" }));
        await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.getByRole("button", { name: "Add item" })).toHaveFocus();
    });

    it("returns focus to the add button after saving the form", async () => {
        render(<Header onItemAdd={vi.fn()}>Todo list</Header>);

        await userEvent.click(screen.getByRole("button", { name: "Add item" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Item label" }), "Buy milk");
        await userEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(screen.getByRole("button", { name: "Add item" })).toHaveFocus();
    });
});
