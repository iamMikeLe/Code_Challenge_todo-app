import { expect, test } from "@playwright/test";

test("add, complete, edit and delete an item", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Add item" }).click();
    await page.getByRole("textbox", { name: "Item label" }).fill("E2E item");
    await page.getByRole("button", { name: "Save" }).click();

    const checkbox = page.getByRole("checkbox", { name: "E2E item" });
    await expect(checkbox).toBeVisible();
    await expect(checkbox).not.toBeChecked();

    await checkbox.click();
    await expect(checkbox).toBeChecked();

    const row = page.getByRole("listitem").filter({ has: page.getByRole("checkbox", { name: "E2E item" }) });
    await row.getByRole("button", { name: "Edit" }).click();
    await page.getByRole("textbox", { name: "Item label" }).fill("E2E item renamed");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("E2E item", { exact: true })).toHaveCount(0);
    await expect(page.getByRole("checkbox", { name: "E2E item renamed", checked: true })).toBeVisible();

    const renamedRow = page
        .getByRole("listitem")
        .filter({ has: page.getByRole("checkbox", { name: "E2E item renamed" }) });
    await renamedRow.getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("E2E item renamed")).toHaveCount(0);
});
