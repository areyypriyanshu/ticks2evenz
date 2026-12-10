import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    // Lets @testing-library/react register its automatic cleanup.
    globals: true,
  },
});
