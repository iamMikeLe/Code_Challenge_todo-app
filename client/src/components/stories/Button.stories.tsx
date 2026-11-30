import { PlusIcon, TrashIcon } from "@radix-ui/react-icons";
import { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "../Button";

const meta = {
    title: "Button",
    component: Button,
    argTypes: {
        onClick: { action: "clicked" },
    },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
    args: {
        variant: "primary",
        label: "Add item",
        children: <PlusIcon />,
    },
};

export const Ghost: Story = {
    args: {
        variant: "ghost",
        label: "Delete",
        children: <TrashIcon />,
    },
};

export const Disabled: Story = {
    args: {
        variant: "ghost",
        label: "Delete",
        disabled: true,
        children: <TrashIcon />,
    },
};
