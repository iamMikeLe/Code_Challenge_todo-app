import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ListItem } from "./ListItem";

const renderItem = () =>
    render(
        <ListItem
            label="Buy milk"
            isDone={false}
            onItemLabelEdit={vi.fn()}
            onItemDoneToggle={vi.fn()}
            onItemDelete={vi.fn()}
        />
    );

describe("ListItem focus", () => {
    it("returns focus to the edit button after cancelling the form", async () => {
        renderItem();

        await userEvent.click(screen.getByRole("button", { name: "Edit" }));
        await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

        expect(screen.getByRole("button", { name: "Edit" })).toHaveFocus();
    });

    it("returns focus to the edit button after saving the form", async () => {
        renderItem();

        await userEvent.click(screen.getByRole("button", { name: "Edit" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Item label" }), " now");
        await userEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(screen.getByRole("button", { name: "Edit" })).toHaveFocus();
    });
});
