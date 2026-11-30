import { PlusIcon } from "@radix-ui/react-icons";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
    it("is found by its accessible name and calls onClick", async () => {
        const onClick = vi.fn();
        render(
            <Button label="Add item" onClick={onClick}>
                <PlusIcon />
            </Button>,
        );

        await userEvent.click(screen.getByRole("button", { name: "Add item" }));

        expect(onClick).toHaveBeenCalledTimes(1);
    });

    it("submits its form when type is submit", async () => {
        const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
        render(
            <form onSubmit={onSubmit}>
                <Button type="submit" label="Save">
                    <PlusIcon />
                </Button>
            </form>,
        );

        await userEvent.click(screen.getByRole("button", { name: "Save" }));

        expect(onSubmit).toHaveBeenCalledTimes(1);
    });
});
