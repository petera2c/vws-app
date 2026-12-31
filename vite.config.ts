import { readFileSync } from "fs";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

import { renderIndexHtml, notFoundSeo } from "./src/seo/html.ts";
import {
  askPreviewImage,
  getPageSeo,
  normalizePath,
  siteOrigin,
} from "./src/seo/pages.ts";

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
        url.startsWith("/sitemaps") ||
        url.includes(".")
      )
        return next();
      const accept = req.headers.accept || "";
      if (accept && !accept.includes("text/html") && accept !== "*/*")
        return next();

      try {
        const pathname = normalizePath(url.split("?")[0] || "/");
        const search = url.includes("?") ? url.slice(url.indexOf("?")) : "";
        const askParams = new URLSearchParams(
          search.charAt(0) === "?" ? search.slice(1) : search
        );
        const askSeo =
          pathname === "/profile" && askParams.get("ask") === "1"
            ? {
                title: "Ask me anything",
                description:
                  "What do you want to know? Ask anonymously. They won't see your name.",
                heading: "Ask me anything",
                body: [],
                image: askPreviewImage,
                noindex: true,
                ogUrl:
                  siteOrigin +
                  "/profile?id=" +
                  encodeURIComponent(askParams.get("id") || "") +
                  "&ask=1",
              }
            : null;
        const seo =
          askSeo ||
          getPageSeo(pathname) ||
          (pathname.startsWith("/vent/")
            ? {
                title: "Vent | Vent With Strangers",
                description:
                  "Read this anonymous vent on Vent With Strangers and leave a supportive comment.",
                heading: "Vent",
                body: [
                  "An anonymous vent on Vent With Strangers. Read it and leave a supportive comment.",
                ],
              }
            : null) ||
          notFoundSeo;
        const raw = readFileSync("index.html", "utf8");
        const transformed = await server.transformIndexHtml(url, raw);
        const html = renderIndexHtml(transformed, seo, pathname);
        res.statusCode = seo === notFoundSeo ? 404 : 200;
        res.setHeader("Content-Type", "text/html");
        res.end(html);
      } catch {
        next();
      }
    });
  },
};

const plugins = [react(), tailwindcss(), addCreateRoot];
if (process.env.STORYBOOK !== "true") plugins.push(seoHtml);

export default defineConfig({
  plugins,
  resolve: {
    dedupe: ["react", "react-dom"],
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // Keep init order so the split React and antd chunks can load.
        strictExecutionOrder: true,
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("antd") || id.includes("@ant-design") || id.includes("rc-"))
            return "antd";
          if (
            id.includes("react-dom") ||
            id.includes("react-router") ||
            id.includes("/react/")
          )
            return "react";
          if (id.includes("@fortawesome") || id.includes("fontawesome"))
            return "icons";
          return "vendor";
        },
      },
    },
  },
  server: {
    port: 3000,
    proxy: {
      "/api": proxyToApi,
      "/sitemap.xml": proxyToApi,
      "/sitemaps": proxyToApi,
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
