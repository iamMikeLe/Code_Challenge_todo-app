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

describe("ListItem checkbox", () => {
    it("is named after the label and toggles when the label is clicked", async () => {
        const onItemDoneToggle = vi.fn();
        render(
            <ListItem
                label="Buy milk"
                isDone={false}
                onItemLabelEdit={vi.fn()}
                onItemDoneToggle={onItemDoneToggle}
                onItemDelete={vi.fn()}
            />
        );

        expect(screen.getByRole("checkbox", { name: "Buy milk" })).toBeInTheDocument();
        await userEvent.click(screen.getByText("Buy milk"));

        expect(onItemDoneToggle).toHaveBeenCalledWith(true);
    });
});

describe("ListItem delete", () => {
    it("calls onItemDelete from Delete and never from Edit", async () => {
        const onItemDelete = vi.fn();
        render(
            <ListItem
                label="Buy milk"
                isDone={false}
                onItemLabelEdit={vi.fn()}
                onItemDoneToggle={vi.fn()}
                onItemDelete={onItemDelete}
            />
        );

        await userEvent.click(screen.getByRole("button", { name: "Edit" }));
        expect(onItemDelete).not.toHaveBeenCalled();
        await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
        await userEvent.click(screen.getByRole("button", { name: "Delete" }));

        expect(onItemDelete).toHaveBeenCalledTimes(1);
    });
});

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
