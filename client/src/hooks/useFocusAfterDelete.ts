import { useEffect, useRef, type RefObject } from "react";
import type { Item } from "../api/items";

type PendingFocus = { deletedId: number; rowIndex: number };

/**
 * Wraps `remove` so that, once the item is gone, keyboard focus moves to the checkbox of the row
 * that took its place (the new last row if it was the last one), or to the add button when the
 * list is empty. A failed delete leaves focus where it was.
 */
export const useFocusAfterDelete = (
    items: Item[],
    remove: (id: number) => Promise<boolean>,
    rowsContainer: RefObject<HTMLElement | null>,
    addButtonContainer: RefObject<HTMLElement | null>
) => {
    const pendingFocus = useRef<PendingFocus | null>(null);

    useEffect(() => {
        const pending = pendingFocus.current;
        if (!pending || items.some((item) => item.id === pending.deletedId)) return;

        pendingFocus.current = null;
        const rows = rowsContainer.current?.children;
        if (rows && rows.length > 0) {
            const row = rows[Math.min(pending.rowIndex, rows.length - 1)];
            row.querySelector<HTMLElement>('[role="checkbox"]')?.focus();
        } else {
            addButtonContainer.current?.querySelector("button")?.focus();
        }
    }, [items, rowsContainer, addButtonContainer]);

    return async (id: number) => {
        pendingFocus.current = { deletedId: id, rowIndex: items.findIndex((item) => item.id === id) };
        const isDeleted = await remove(id);
        if (!isDeleted) pendingFocus.current = null;
    };
};
