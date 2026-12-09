import React, { useEffect, useId, useRef } from "react";
import { Button } from "./Button";
import styles from "./ConfirmDialog.module.css";

type ConfirmDialogProps = {
    isOpen: boolean;
    /** The question; it also names the dialog. */
    children: React.ReactNode;
    confirmLabel: string;
    onConfirm: () => void;
    /** Called whenever the dialog closes: Cancel, Esc, a click outside, and after onConfirm. May run more than once per close. */
    onClose: () => void;
};

export const ConfirmDialog = (props: ConfirmDialogProps) => {
    const { isOpen, children, confirmLabel, onConfirm, onClose } = props;
    const dialogReference = useRef<HTMLDialogElement>(null);
    const cancelReference = useRef<HTMLButtonElement>(null);
    const messageId = useId();

    useEffect(() => {
        const dialog = dialogReference.current;
        if (!dialog) return;
        if (isOpen && !dialog.open) {
            dialog.showModal();
            cancelReference.current?.focus();
        } else if (!isOpen && dialog.open) {
            dialog.close();
        }
    }, [isOpen]);

    return (
        <dialog
            ref={dialogReference}
            className={styles.dialog}
            aria-labelledby={messageId}
            onClose={onClose}
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div className={styles.content}>
                <p id={messageId} className={styles.message}>
                    {children}
                </p>
                <div className={styles.actions}>
                    <Button ref={cancelReference} className={styles.action} onClick={onClose}>
                        Cancel
                    </Button>
                    <Button className={styles.action} onClick={onConfirm}>
                        {confirmLabel}
                    </Button>
                </div>
            </div>
        </dialog>
    );
};
