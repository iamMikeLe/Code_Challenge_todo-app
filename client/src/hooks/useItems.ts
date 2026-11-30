import { useEffect, useState } from "react";
import { getItems, type Item } from "../api/items";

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

    return { items, isLoading, error };
};
