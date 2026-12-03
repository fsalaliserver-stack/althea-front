import { defineConfig } from "vite";
import { resolve } from "node:path";
import { readdirSync } from "node:fs";

export default defineConfig({
    base: "./",
    build: {
        rollupOptions: {
            input: Object.fromEntries(
                readdirSync(".")
                    .filter(f => f.endsWith(".html"))
                    .map(f => [f.replace(".html", ""), resolve(f)])
            )
        }
    }
});
