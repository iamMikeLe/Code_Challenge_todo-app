import { useEffect, useState } from "react";
import {
    addItem,
    deleteDoneItems,
    deleteItem,
    getItems,
    markItemDone,
    markItemTodo,
    updateItemLabel,
    type Item,
} from "../api/items";
import { sortItems } from "../items/sortItems";

export const useItems = () => {
    const [storedItems, setItems] = useState<Item[]>([]);
    const items = sortItems(storedItems);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isCancelled = false;
        getItems()
            .then((loadedItems) => {
                if (!isCancelled) setItems(loadedItems);
            })
            .catch(() => {
                if (!isCancelled) setError("Could not load the items.");
            })
            .finally(() => {
                if (!isCancelled) setIsLoading(false);
            });
        return () => {
            isCancelled = true;
        };
    }, []);

    const add = async (label: string) => {
        try {
            const newItem = await addItem(label);
            setItems((currentItems) => [...currentItems, newItem]);
            setError(null);
        } catch {
            setError("Could not add the item.");
        }
    };

    const editLabel = async (id: number, label: string) => {
        try {
            const updatedItem = await updateItemLabel(id, label);
            setItems((currentItems) => currentItems.map((item) => (item.id === id ? updatedItem : item)));
            setError(null);
        } catch {
            setError("Could not save the item.");
        }
    };

    const toggleDone = async (id: number, isDone: boolean) => {
        const replaceItem = (replacement: (item: Item) => Item) =>
            setItems((currentItems) => currentItems.map((item) => (item.id === id ? replacement(item) : item)));

        replaceItem((item) => ({ ...item, isDone }));
        try {
            const updatedItem = await (isDone ? markItemDone(id) : markItemTodo(id));
            replaceItem(() => updatedItem);
            setError(null);
        } catch {
            replaceItem((item) => ({ ...item, isDone: !isDone }));
            setError("Could not update the item.");
        }
    };

    /** Resolves to whether the item was deleted. */
    const remove = async (id: number) => {
        try {
            await deleteItem(id);
            setItems((currentItems) => currentItems.filter((item) => item.id !== id));
            setError(null);
            return true;
        } catch {
            setError("Could not delete the item.");
            return false;
        }
    };

    const clearDone = async () => {
        const doneItems = storedItems.filter((item) => item.isDone);
        const showAgain = (itemsToShow: Item[]) =>
            setItems((currentItems) => [
                ...currentItems,
                ...itemsToShow.filter((itemToShow) => !currentItems.some((item) => item.id === itemToShow.id)),
            ]);

        setItems((currentItems) => currentItems.filter((item) => !item.isDone));
        try {
            const deletedIds = await deleteDoneItems();
            setItems((currentItems) => currentItems.filter((item) => !deletedIds.includes(item.id)));
            // An item ticked just before the clear may not be done on the server yet, so it wasn't deleted.
            showAgain(doneItems.filter((item) => !deletedIds.includes(item.id)));
            setError(null);
        } catch {
            showAgain(doneItems);
            setError("Could not delete the done items.");
        }
    };

    return { items, isLoading, error, add, editLabel, toggleDone, remove, clearDone };
};
