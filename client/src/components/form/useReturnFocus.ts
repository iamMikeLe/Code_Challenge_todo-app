import { useEffect, useRef, type RefObject } from "react";

/**
 * When a form closes, moves keyboard focus back to the button that opened it.
 * Button has no ref prop, so the button is found by its accessible name inside the container.
 */
export const useReturnFocus = (isFormOpen: boolean, container: RefObject<HTMLElement | null>, buttonLabel: string) => {
    const wasFormOpen = useRef(false);

    useEffect(() => {
        if (wasFormOpen.current && !isFormOpen) {
            container.current?.querySelector<HTMLButtonElement>(`button[aria-label="${buttonLabel}"]`)?.focus();
        }
        wasFormOpen.current = isFormOpen;
    }, [isFormOpen, container, buttonLabel]);
};
