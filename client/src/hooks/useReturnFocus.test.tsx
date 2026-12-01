import { render, screen } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it } from "vitest";
import { useReturnFocus } from "./useReturnFocus";

const Example = (props: { isFormOpen: boolean }) => {
    const buttonReference = useRef<HTMLButtonElement>(null);
    useReturnFocus(props.isFormOpen, buttonReference);
    return props.isFormOpen ? <input aria-label="field" /> : <button ref={buttonReference}>Open</button>;
};

describe("useReturnFocus", () => {
    it("focuses the opening button once the form closes", () => {
        const { rerender } = render(<Example isFormOpen={true} />);
        rerender(<Example isFormOpen={false} />);

        expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
    });

    it("does not take focus when the form was never open", () => {
        render(<Example isFormOpen={false} />);

        expect(screen.getByRole("button", { name: "Open" })).not.toHaveFocus();
    });
});
