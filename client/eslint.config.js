import js from "@eslint/js";
import typescriptPlugin from "@typescript-eslint/eslint-plugin";
import typescriptParser from "@typescript-eslint/parser";
import prettierConfig from "eslint-config-prettier";
import storybook from "eslint-plugin-storybook";
import globals from "globals";

export default [
    { ignores: ["dist", "storybook-static"] },
    js.configs.recommended,
    ...typescriptPlugin.configs["flat/recommended"],
    ...storybook.configs["flat/recommended"],
    prettierConfig,
    {
        files: ["**/*.{ts,tsx}"],
        languageOptions: {
            parser: typescriptParser,
            parserOptions: { project: "tsconfig.json", tsconfigRootDir: import.meta.dirname },
            globals: { ...globals.browser, ...globals.node },
        },
        rules: {
            "@typescript-eslint/no-explicit-any": "error",
            "no-unused-vars": "off",
            "@typescript-eslint/no-unused-vars": ["error", { ignoreRestSiblings: true }],
            "no-debugger": "error",
            "no-console": ["error", { allow: ["warn", "error"] }],
        },
    },
];
