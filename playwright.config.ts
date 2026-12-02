import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

// Playwright loads this file again in every worker, so the values chosen on the first load
// are kept in environment variables, which the workers inherit.
const freePort = () =>
    Number(
        execFileSync(process.execPath, [
            "-e",
            "const s=require('node:net').createServer().listen(0,()=>{console.log(s.address().port);s.close()})",
        ])
            .toString()
            .trim()
    );

process.env.E2E_SERVER_PORT ??= String(freePort());
process.env.E2E_CLIENT_PORT ??= String(freePort());
if (!process.env.E2E_TEMP_DIR) {
    process.env.E2E_TEMP_DIR = mkdtempSync(path.join(tmpdir(), "todo-e2e-"));
    copyFileSync(path.join(__dirname, "server", "db.json"), path.join(process.env.E2E_TEMP_DIR, "db.json"));
}

const serverPort = process.env.E2E_SERVER_PORT;
const clientPort = process.env.E2E_CLIENT_PORT;

export default defineConfig({
    testDir: "./e2e",
    globalTeardown: "./e2e/global-teardown.ts",
    reporter: [["list"], ["html", { open: "never" }]],
    use: {
        baseURL: `http://localhost:${clientPort}`,
        trace: "retain-on-failure",
    },
    projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
    webServer: [
        {
            command: "pnpm -C server exec node server.js",
            url: `http://localhost:${serverPort}/items`,
            env: { PORT: serverPort, DB_FILE: path.join(process.env.E2E_TEMP_DIR, "db.json") },
            reuseExistingServer: false,
        },
        {
            command: `pnpm -C client exec vite --port ${clientPort} --strictPort`,
            url: `http://localhost:${clientPort}`,
            env: { VITE_API_URL: `http://localhost:${serverPort}` },
            reuseExistingServer: false,
        },
    ],
});
