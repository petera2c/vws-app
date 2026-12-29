import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const proxyToApi = {
  target: "http://127.0.0.1:4000",
  changeOrigin: true,
};

const addCreateRoot = {
  name: "react-dom-create-root",
  transform(code: string, id: string) {
    const production = id.includes("/react-dom/cjs/react-dom.production.js");
    const development = id.includes("/react-dom/cjs/react-dom.development.js");
    if (!production && !development) return;
    const clientFile = production
      ? "./react-dom-client.production.js"
      : "./react-dom-client.development.js";
    return `${code}\nexports.createRoot = require("${clientFile}").createRoot;\nexports.hydrateRoot = require("${clientFile}").hydrateRoot;\n`;
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), addCreateRoot],
  resolve: {
    dedupe: ["react", "react-dom"],
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    proxy: {
      "/api": proxyToApi,
      "/subscribe": {
        ...proxyToApi,
        bypass(req) {
          if (req.method === "GET") return "/index.html";
        },
      },
      "/socket.io": { ...proxyToApi, ws: true },
    },
  },
});
