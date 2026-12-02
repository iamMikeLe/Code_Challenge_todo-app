import { Pencil1Icon, TrashIcon } from "@radix-ui/react-icons";
import React, { useId, useRef, useState } from "react";
import styles from "./ListItem.module.css";
import formStyles from "./form/Form.module.css";

import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { Form } from "./form";
import { useReturnFocus } from "../hooks/useReturnFocus";

export type LiteeItemProp = {
    label: string;
    isDone: boolean;
    onItemLabelEdit: (label: string) => void;
    onItemDoneToggle: (isDone: boolean) => void;
    onItemDelete: () => void;
};

export const ListItem = (props: LiteeItemProp) => {
    const { label, isDone, onItemLabelEdit, onItemDoneToggle, onItemDelete } = props;

    const checkboxId = useId();
    const [isEditing, setIsEditing] = useState(false);
    const editButtonReference = useRef<HTMLButtonElement>(null);
    useReturnFocus(isEditing, editButtonReference);

    if (isEditing) {
        return (
            <div className={styles.item} role="listitem">
                <div className={formStyles.row}>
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
            </div>
        );
    }

    return (
        <div className={styles.item} role="listitem">
            <Checkbox id={checkboxId} checked={isDone} onCheckedChange={onItemDoneToggle} />
            <label className={styles.label} htmlFor={checkboxId}>
                {label}
            </label>
            <div className={styles.actions}>
                <Button label="Delete" onClick={onItemDelete}>
                    <TrashIcon />
                </Button>
                <Button ref={editButtonReference} label="Edit" onClick={() => setIsEditing(true)}>
                    <Pencil1Icon />
                </Button>
            </div>
        </div>
    );
};
