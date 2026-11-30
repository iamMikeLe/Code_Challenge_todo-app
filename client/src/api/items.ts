export type Item = {
    id: number;
    label: string;
    isDone: boolean;
    createdAt: number;
    finishedAt?: number;
};

const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export const getItems = async (): Promise<Item[]> => {
    const response = await fetch(`${apiUrl}/items`);
    if (!response.ok) {
        throw new Error(`Could not load the items (status ${response.status})`);
    }
    return (await response.json()) as Item[];
};
