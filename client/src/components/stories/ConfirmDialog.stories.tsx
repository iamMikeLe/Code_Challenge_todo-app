import { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";

import { ConfirmDialog } from "../ConfirmDialog";

const meta = {
    title: "Confirm Dialog",
    component: ConfirmDialog,
    args: {
        onConfirm: action("confirmed"),
        onClose: action("closed"),
    },
} satisfies Meta<typeof ConfirmDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {
    args: {
        isOpen: true,
        confirmLabel: "Delete",
        children: "Delete 2 done items?",
    },
};
