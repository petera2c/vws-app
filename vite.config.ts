import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const proxyToApi = {
  target: "http://127.0.0.1:4000",
  changeOrigin: true,
};

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: [
      {
        find: /^react-dom$/,
        replacement: path.resolve(import.meta.dirname, "reactDomWithCreateRoot.ts"),
      },
    ],
  },
  build: {
    outDir: "functions/build",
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
