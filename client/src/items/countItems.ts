import type { Item } from "../api/items";

export const countItems = (items: Item[]): { todo: number; done: number } => {
    const done = items.filter((item) => item.isDone).length;
    return { todo: items.length - done, done };
};
