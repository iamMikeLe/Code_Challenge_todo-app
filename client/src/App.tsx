import { useRef } from "react";
import { Container } from "./components/Container";
import { Layout } from "./components/Layout";
import { List } from "./components/List";
import { ListItem } from "./components/ListItem";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { ClearDoneItems } from "./components/ClearDoneItems";
import { countItems } from "./items/countItems";
import { useFocusAfterDelete } from "./hooks/useFocusAfterDelete";
import { useItems } from "./hooks/useItems";
import styles from "./App.module.css";
import "./global.css";

export const App = () => {
    const { items, isLoading, error, add, editLabel, toggleDone, remove, clearDone } = useItems();

    const { todo, done } = countItems(items);

    const rowsContainer = useRef<HTMLDivElement>(null);
    const headerContainer = useRef<HTMLDivElement>(null);
    const removeAndMoveFocus = useFocusAfterDelete(items, remove, rowsContainer, headerContainer);

    return (
        <Container>
            <Layout>
                <div ref={headerContainer}>
                    <Header onItemAdd={add}>To Do app</Header>
                </div>
                <List>
                    {isLoading && <p>Loading...</p>}
                    {error && <p role="alert">{error}</p>}
                    <div ref={rowsContainer} className={styles.rows} role="list">
                        {items.map((item) => (
                            <ListItem
                                key={item.id}
                                label={item.label}
                                isDone={item.isDone}
                                onItemLabelEdit={(label) => editLabel(item.id, label)}
                                onItemDoneToggle={(isDone) => toggleDone(item.id, isDone)}
                                onItemDelete={() => removeAndMoveFocus(item.id)}
                            />
                        ))}
                    </div>
                    <ClearDoneItems
                        doneItems={done}
                        onClearDone={clearDone}
                        focusAfterClear={() => headerContainer.current?.querySelector("button")?.focus()}
                    />
                </List>
                <Footer todoItems={todo} doneItems={done} />
            </Layout>
        </Container>
    );
};
