import { useEffect, useRef, type RefObject } from "react";

/** When a form closes, moves keyboard focus back to the button that opened it. */
export const useReturnFocus = (isFormOpen: boolean, openingButton: RefObject<HTMLButtonElement | null>) => {
    const wasFormOpen = useRef(false);

    useEffect(() => {
        if (wasFormOpen.current && !isFormOpen) {
            openingButton.current?.focus();
        }
        wasFormOpen.current = isFormOpen;
    }, [isFormOpen, openingButton]);
};
