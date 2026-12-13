import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { siteUrl } from "./scripts/site-url.mjs";

export default defineConfig({
  plugins: [
    react(),
    { name: "site-url", transformIndexHtml: (html) => html.replaceAll("__SITE_URL__", siteUrl()) }
  ],
  server: { port: 5173 },
});
