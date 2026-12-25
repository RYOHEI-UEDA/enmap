import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // tsconfig.jsonのpathsを読み、テストでも「@/」で始まるimportを使えるようにする
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
