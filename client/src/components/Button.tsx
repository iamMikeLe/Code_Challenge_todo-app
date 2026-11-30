import React from "react";
import styles from "./Button.module.css";

type ButtonProps = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> & {
    variant?: "primary" | "ghost";
    /** Accessible name; required for icon-only buttons. */
    label?: string;
};

export const Button = (props: ButtonProps) => {
    const { variant = "ghost", label, type = "button", className, ...rest } = props;

    return (
        <button
            {...rest}
            type={type}
            aria-label={label}
            className={[styles.button, styles[variant], className].filter(Boolean).join(" ")}
        />
    );
};
