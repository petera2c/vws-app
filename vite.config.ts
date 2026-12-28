import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const functionsAppPath = "/vent-with-strangers-2acc6/us-central1/app";

const proxyToFunctionsApp = {
  target: "http://127.0.0.1:5001",
  changeOrigin: true,
  rewrite: (path: string) => `${functionsAppPath}${path}`,
};

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ["react", "react-dom"],
  },
  build: {
    outDir: "functions/build",
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    proxy: {
      "/subscribe": proxyToFunctionsApp,
      "/sitemap.xml": proxyToFunctionsApp,
      "/sitemapurls.xml": proxyToFunctionsApp,
    },
  },
});
