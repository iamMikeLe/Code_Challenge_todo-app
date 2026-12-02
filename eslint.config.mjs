import clientConfig from "./client/eslint.config.js";

// Same rules as the client, applied to playwright.config.ts and e2e/ with the root tsconfig.json.
export default [
    ...clientConfig,
    {
        files: ["**/*.ts"],
        languageOptions: { parserOptions: { project: "tsconfig.json", tsconfigRootDir: import.meta.dirname } },
    },
];
