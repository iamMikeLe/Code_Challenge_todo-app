import { describe, expect, it } from "vitest";
import type { Item } from "../api/items";
import { sortItems } from "./sortItems";

const item = (id: number, isDone: boolean, createdAt: number): Item => ({ id, label: `Item ${id}`, isDone, createdAt });

describe("sortItems", () => {
    it("puts to-do items first, each group newest first, without changing the input", () => {
        const items = [item(1, true, 10), item(2, false, 1), item(3, true, 30), item(4, false, 20)];
        const snapshot = [...items];

        const sorted = sortItems(items);

        expect(sorted.map((entry) => entry.id)).toEqual([4, 2, 3, 1]);
        expect(items).toEqual(snapshot);
        expect(sorted).not.toBe(items);
    });

    it("sorts an empty list and an all-done list", () => {
        expect(sortItems([])).toEqual([]);
        expect(sortItems([item(1, true, 1), item(2, true, 2)]).map((entry) => entry.id)).toEqual([2, 1]);
    });
});
