import { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";

import { Container } from "../Container";
import { Footer } from "../Footer";
import { Header } from "../Header";
import { Layout } from "../Layout";
import { List } from "../List";
import { ListItem } from "../ListItem";

const meta = {
    title: "Layout",
    component: Layout,
    parameters: { layout: "fullscreen" },
    decorators: [
        (Story) => (
            <Container>
                <Story />
            </Container>
        ),
    ],
} satisfies Meta<typeof Layout>;
export default meta;

type Story = StoryObj<typeof meta>;

const itemHandlers = {
    onItemLabelEdit: action("Edit requested"),
    onItemDoneToggle: action("Done state change requested"),
    onItemDelete: action("Removal requested"),
};

/** No items: the footer stays at the bottom edge of the card. */
export const Empty: Story = {
    args: {
        children: (
            <>
                <Header onItemAdd={action("Add requested")}>To-do list</Header>
                <List>{null}</List>
                <Footer />
            </>
        ),
    },
};

/** A few items: the list takes the free space and the footer stays at the bottom edge. */
export const WithContent: Story = {
    args: {
        children: (
            <>
                <Header onItemAdd={action("Add requested")}>To-do list</Header>
                <List>
                    <ListItem {...itemHandlers} label="Lorem ipsum dolor" isDone={false} />
                    <ListItem {...itemHandlers} label="Nullam Adipiscing Ridiculus Fusce" isDone={false} />
                    <ListItem {...itemHandlers} label="Mattis Tristique Parturient" isDone={true} />
                </List>
                <Footer todoItems={2} doneItems={1} />
            </>
        ),
    },
};
