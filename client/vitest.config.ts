import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

export default defineConfig({
    plugins: [react(), tsconfigPaths()],
    test: {
        environment: "./src/test/jsdomWithNodeFetch.ts",
        setupFiles: ["./src/test/setup.ts"],
        // Fixed, so a local env file can't send requests past the MSW handlers.
        env: { VITE_API_URL: "http://localhost:3000" },
    },
});
