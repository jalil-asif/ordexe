import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // The URLs a .env sets: lib/constants refuses to load without them.
    env: {
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      NEXT_PUBLIC_STOREFRONT_URL: "http://localhost:3001",
    },
  },
});
