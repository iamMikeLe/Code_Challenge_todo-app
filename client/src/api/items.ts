export type Item = {
    id: number;
    label: string;
    isDone: boolean;
    createdAt: number;
    finishedAt?: number | null;
};

const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const getItems = async (): Promise<Item[]> => {
    const response = await fetch(`${apiUrl}/items`);
    if (!response.ok) {
        throw new Error(`Could not load the items (status ${response.status})`);
    }
    return (await response.json()) as Item[];
};

export const updateItemLabel = async (id: number, label: string): Promise<Item> => {
    const response = await fetch(`${apiUrl}/items/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label }),
    });
    if (!response.ok) {
        throw new Error(`Could not save the item (status ${response.status})`);
    }
    return (await response.json()) as Item;
};

export const addItem = async (label: string): Promise<Item> => {
    const response = await fetch(`${apiUrl}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, isDone: false }),
    });
    if (!response.ok) {
        throw new Error(`Could not add the item (status ${response.status})`);
    }
    return (await response.json()) as Item;
};

export const markItemDone = async (id: number): Promise<Item> => {
    const response = await fetch(`${apiUrl}/items/${id}/done`, { method: "POST" });
    if (!response.ok) {
        throw new Error(`Could not mark the item as done (status ${response.status})`);
    }
    return (await response.json()) as Item;
};

export const markItemTodo = async (id: number): Promise<Item> => {
    const response = await fetch(`${apiUrl}/items/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isDone: false, finishedAt: null }),
    });
    if (!response.ok) {
        throw new Error(`Could not mark the item as to do (status ${response.status})`);
    }
    return (await response.json()) as Item;
};

export const deleteItem = async (id: number): Promise<void> => {
    const response = await fetch(`${apiUrl}/items/${id}`, { method: "DELETE" });
    if (!response.ok) {
        throw new Error(`Could not delete the item (status ${response.status})`);
    }
};

export const deleteDoneItems = async (): Promise<number[]> => {
    const response = await fetch(`${apiUrl}/items/done`, { method: "DELETE" });
    if (!response.ok) {
        throw new Error(`Could not delete the done items (status ${response.status})`);
    }
    return (await response.json()) as number[];
};
