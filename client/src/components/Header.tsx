import { PlusIcon } from "@radix-ui/react-icons";
import React, { useState } from "react";
import styles from "./Header.module.css";

import { Button } from "./Button";
import { Form } from "./form";

type HeaderProps = {
    children: React.ReactNode;
    onItemAdd: (label: string) => void;
};

export const Header = (props: HeaderProps) => {
    const { children, onItemAdd } = props;
    const [isFormOpen, setIsFormOpen] = useState(false);

    return (
        <header className={styles.header}>
            <h1>{children}</h1>
            {isFormOpen ? (
                <Form
                    initialValue=""
                    onSubmit={(label) => {
                        const trimmedLabel = label.trim();
                        if (!trimmedLabel) return;
                        onItemAdd(trimmedLabel);
                        setIsFormOpen(false);
                    }}
                    onCancel={() => setIsFormOpen(false)}
                />
            ) : (
                <Button variant="primary" label="Add item" onClick={() => setIsFormOpen(true)}>
                    <PlusIcon />
                </Button>
            )}
        </header>
    );
};
