import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Header } from "./Header";

describe("Header", () => {
    it("renders its title as a heading", () => {
        render(<Header onItemAdd={vi.fn()}>Todo list</Header>);

        expect(screen.getByRole("heading", { name: "Todo list" })).toBeInTheDocument();
    });
});
