import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Form } from "./Form";
import { Input } from "./Input";

describe("Input", () => {
    it("is a focused textbox named 'Item label' when the form opens", () => {
        render(<Form initialValue="Buy milk" onSubmit={vi.fn()} onCancel={vi.fn()} />);

        const textbox = screen.getByRole("textbox", { name: "Item label" });
        expect(textbox).toHaveValue("Buy milk");
        expect(textbox).toHaveFocus();
    });

    it("reports what the user types", async () => {
        const onValueChange = vi.fn();
        render(<Input value="" onValueChange={onValueChange} />);

        await userEvent.type(screen.getByRole("textbox", { name: "Item label" }), "a");

        expect(onValueChange).toHaveBeenCalledWith("a");
    });
});
