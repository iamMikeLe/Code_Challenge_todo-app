import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Footer } from "./Footer";

describe("Footer", () => {
    it("shows both counters as 0 when no props are passed", () => {
        render(<Footer />);

        expect(screen.getByText("Todo: 0")).toBeInTheDocument();
        expect(screen.getByText("Done: 0")).toBeInTheDocument();
    });

    it("shows each counter under its own label", () => {
        render(<Footer todoItems={2} doneItems={5} />);

        expect(screen.getByText("Todo: 2")).toBeInTheDocument();
        expect(screen.getByText("Done: 5")).toBeInTheDocument();
    });
});
