import { rmSync } from "node:fs";

export default function globalTeardown() {
    if (process.env.E2E_TEMP_DIR) {
        rmSync(process.env.E2E_TEMP_DIR, { recursive: true, force: true });
    }
}
