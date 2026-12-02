import { Meta, StoryObj } from "@storybook/react-vite";

import { ListItem } from "../ListItem";

const meta = {
    title: "List Item",
    component: ListItem,
    argTypes: {
        onItemDelete: { action: "removed" },
        onItemLabelEdit: { action: "edited" },
    },
} as Meta<typeof ListItem>;
export default meta;
type Story = StoryObj<typeof ListItem>;
export const ToDo: Story = {
    args: {
        label: "Lorem ipsum dolor",
    },
};
export const Done: Story = {
    args: {
        ...ToDo.args,
        isDone: true,
    },
};
export const LongLabel: Story = {
    args: {
        ...ToDo.args,
        label: "Lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua Supercalifragilisticexpialidocious_Pneumonoultramicroscopicsilicovolcanoconiosis",
    },
    decorators: [
        (Story) => (
            <div style={{ width: 280 }}>
                <Story />
            </div>
        ),
    ],
};
// Forces :hover with the pseudo-states addon, so the actions show without hovering by hand.
export const Hovered: Story = {
    args: {
        ...ToDo.args,
    },
    parameters: {
        pseudo: { hover: true },
    },
};
