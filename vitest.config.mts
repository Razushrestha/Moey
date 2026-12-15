import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    // Pure logic + Mongoose schema validation: no DOM or network needed.
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
