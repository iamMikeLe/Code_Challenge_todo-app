import { describe, expect, it } from "vitest";
import type { Item } from "../api/items";
import { countItems } from "./countItems";

const item = (id: number, isDone: boolean): Item => ({ id, label: `Item ${id}`, isDone, createdAt: id });

describe("countItems", () => {
    it("counts to-do and done items", () => {
        expect(countItems([item(1, false), item(2, true), item(3, false), item(4, false)])).toEqual({
            todo: 3,
            done: 1,
        });
    });

    it("returns zeros for an empty list", () => {
        expect(countItems([])).toEqual({ todo: 0, done: 0 });
    });
});
