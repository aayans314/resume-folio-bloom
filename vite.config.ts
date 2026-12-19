import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { staticPortfolio } from "./scripts/staticPortfolio";

export default defineConfig(({ mode }) => ({
  base: mode === "development" ? "/" : "./",
  build: {
    outDir: "out",
  },
  server: {
    host: "::",
    port: 8080,
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/pdfs/**",
        "**/requirements.txt",
        "**/.planning/**",
        "**/TODO.md",
        "**/TODO-*.md",
      ],
    },
  },
  plugins: [react(), staticPortfolio()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
