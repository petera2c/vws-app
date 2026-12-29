import { readFileSync } from "fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

import { renderIndexHtml, notFoundSeo } from "./src/seo/html.ts";
import { getPageSeo, normalizePath } from "./src/seo/pages.ts";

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

const seoHtml: Plugin = {
  name: "seo-html",
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (req.method !== "GET") return next();
      const url = req.url || "/";
      if (
        url.startsWith("/api") ||
        url.startsWith("/src") ||
        url.startsWith("/@") ||
        url.startsWith("/node_modules") ||
        url.startsWith("/socket.io") ||
        url.includes(".")
      )
        return next();
      const accept = req.headers.accept || "";
      if (accept && !accept.includes("text/html") && accept !== "*/*")
        return next();

      try {
        const pathname = normalizePath(url.split("?")[0] || "/");
        const seo = getPageSeo(pathname) || notFoundSeo;
        const raw = readFileSync("index.html", "utf8");
        const transformed = await server.transformIndexHtml(url, raw);
        const html = renderIndexHtml(transformed, seo, pathname);
        res.statusCode = getPageSeo(pathname) ? 200 : 404;
        res.setHeader("Content-Type", "text/html");
        res.end(html);
      } catch {
        next();
      }
    });
  },
};

export default defineConfig({
  plugins: [react(), tailwindcss(), addCreateRoot, seoHtml],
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
      "/sitemap.xml": proxyToApi,
      "/robots.txt": proxyToApi,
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
