import path from "path"
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
    build: {
        rollupOptions: {
            input: {
                background: "src/background/index.ts",
                content: "src/content/index.ts",
            },
            output: {
                entryFileNames: "[name].js",
            },
        },
        outDir: "dist",
    },
    plugins: [
        react(),
        tailwindcss(),
    ],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
});

