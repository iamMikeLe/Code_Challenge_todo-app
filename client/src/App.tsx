import { Container } from "./components/Container";
import { Layout } from "./components/Layout";
import { List } from "./components/List";
import { ListItem } from "./components/ListItem";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { countItems } from "./items/countItems";
import { useItems } from "./hooks/useItems";
import "./global.css";

export const App = () => {
    const { items, isLoading, error, add, editLabel, toggleDone, remove } = useItems();

    const { todo, done } = countItems(items);

    return (
        <Container>
            <Layout>
                <Header onItemAdd={add}>To Do app</Header>
                <List>
                    {isLoading && <p>Loading...</p>}
                    {error && <p role="alert">{error}</p>}
                    {items.map((item) => (
                        <ListItem
                            key={item.id}
                            label={item.label}
                            isDone={item.isDone}
                            onItemLabelEdit={(label) => editLabel(item.id, label)}
                            onItemDoneToggle={(isDone) => toggleDone(item.id, isDone)}
                            onItemDelete={() => remove(item.id)}
                        />
                    ))}
                </List>
                <Footer todoItems={todo} doneItems={done} />
            </Layout>
        </Container>
    );
};
