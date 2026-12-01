import type { Item } from "../api/items";

export const sortItems = (items: Item[]): Item[] =>
    [...items].sort(
        (first, second) => Number(first.isDone) - Number(second.isDone) || second.createdAt - first.createdAt
    );
