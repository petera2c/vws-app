import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";

const buildDir = path.resolve("functions/build");
const port = Number(process.env.PORT) || 3000;

const contentTypes = {
  ".css": "text/css",
  ".gif": "image/gif",
  ".html": "text/html",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript",
  ".json": "application/json",
  ".map": "application/json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const sendFile = async (res, filePath) => {
  const body = await readFile(filePath);
  const ext = path.extname(filePath);
  res.writeHead(200, {
    "Content-Type": contentTypes[ext] || "application/octet-stream",
  });
  res.end(body);
};

createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    const requested = path.normalize(path.join(buildDir, urlPath));
    if (!requested.startsWith(buildDir)) {
      res.writeHead(403);
      res.end();
      return;
    }

    try {
      const fileStat = await stat(requested);
      if (fileStat.isFile()) {
        await sendFile(res, requested);
        return;
      }
    } catch {
    }

    await sendFile(res, path.join(buildDir, "index.html"));
  } catch (error) {
    console.log(error);
    res.writeHead(500);
    res.end("Unable to load the app.");
  }
}).listen(port);
