import { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";

import { ClearDoneItems } from "../ClearDoneItems";

const meta = {
    title: "Clear Done Items",
    component: ClearDoneItems,
    args: {
        onClearDone: action("cleared"),
        focusAfterClear: action("focused after clear"),
    },
} satisfies Meta<typeof ClearDoneItems>;
export default meta;
type Story = StoryObj<typeof meta>;

export const NoneDone: Story = {
    args: {
        doneItems: 0,
    },
};

export const SomeDone: Story = {
    args: {
        doneItems: 2,
    },
};
