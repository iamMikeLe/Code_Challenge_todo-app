import { useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { ConfirmDialog } from "./ConfirmDialog";
import { useReturnFocus } from "../hooks/useReturnFocus";
import styles from "./ClearDoneItems.module.css";

type ClearDoneItemsProps = {
    doneItems: number;
    onClearDone: () => void;
    /** Called once the dialog has closed after a confirm, to move focus on. */
    focusAfterClear: () => void;
};

export const ClearDoneItems = (props: ClearDoneItemsProps) => {
    const { doneItems, onClearDone, focusAfterClear } = props;
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const clearButton = useRef<HTMLButtonElement>(null);
    const isConfirmed = useRef(false);
    useReturnFocus(isDialogOpen, clearButton);

    // Declared after useReturnFocus, so on a confirm this focus wins: the clear button is disabled by then.
    useEffect(() => {
        if (!isDialogOpen && isConfirmed.current) {
            isConfirmed.current = false;
            focusAfterClear();
        }
    }, [isDialogOpen, focusAfterClear]);

    return (
        <>
            <Button
                ref={clearButton}
                className={styles.button}
                disabled={doneItems === 0}
                onClick={() => setIsDialogOpen(true)}
            >
                Clear all done
            </Button>
            <ConfirmDialog
                isOpen={isDialogOpen}
                confirmLabel="Delete"
                onConfirm={() => {
                    isConfirmed.current = true;
                    setIsDialogOpen(false);
                    onClearDone();
                }}
                onClose={() => setIsDialogOpen(false)}
            >
                {doneItems === 1 ? "Delete 1 done item?" : `Delete ${doneItems} done items?`}
            </ConfirmDialog>
        </>
    );
};
