import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",

    include: [
      "src/**/*.test.ts",
      "src/**/*.test.tsx",
      "tests/**/*.test.ts",
    ],

    globals: false,
    clearMocks: true,
    restoreMocks: true,
    testTimeout: 10000,
  },
});