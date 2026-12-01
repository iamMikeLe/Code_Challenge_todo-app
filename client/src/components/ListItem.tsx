import { Pencil1Icon, TrashIcon } from "@radix-ui/react-icons";
import React, { useRef, useState } from "react";
import styles from "./ListItem.module.css";

import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { Form } from "./form";
import { useReturnFocus } from "./form/useReturnFocus";

export type LiteeItemProp = {
    label: string;
    isDone: boolean;
    onItemLabelEdit: (label: string) => void;
    onItemDoneToggle: (isDone: boolean) => void;
    onItemDelete: () => void;
};

export const ListItem = (props: LiteeItemProp) => {
    const { label, isDone, onItemLabelEdit, onItemDoneToggle } = props;

    const [isEditing, setIsEditing] = useState(false);
    const itemReference = useRef<HTMLDivElement>(null);
    useReturnFocus(isEditing, itemReference, "Edit");

    if (isEditing) {
        return (
            <div ref={itemReference} className={styles.item}>
                <Form
                    initialValue={label}
                    onSubmit={(newLabel) => {
                        const trimmedLabel = newLabel.trim();
                        if (!trimmedLabel) return;
                        onItemLabelEdit(trimmedLabel);
                        setIsEditing(false);
                    }}
                    onCancel={() => setIsEditing(false)}
                />
            </div>
        );
    }

    return (
        <div ref={itemReference} className={styles.item}>
            <Checkbox checked={isDone} onCheckedChange={onItemDoneToggle} />
            <label className={styles.label}>{label}</label>
            <div className={styles.actions}>
                <Button label="Delete">
                    <TrashIcon />
                </Button>
                <Button label="Edit" onClick={() => setIsEditing(true)}>
                    <Pencil1Icon />
                </Button>
            </div>
        </div>
    );
};
