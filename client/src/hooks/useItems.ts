import { useEffect, useState } from "react";
import { addItem, getItems, updateItemLabel, type Item } from "../api/items";

export const useItems = () => {
    const [items, setItems] = useState<Item[]>([]);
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

    return { items, isLoading, error, add, editLabel };
};
