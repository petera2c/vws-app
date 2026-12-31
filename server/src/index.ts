import { existsSync } from "fs";
import { readFile } from "fs/promises";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import cors from "cors";
import express from "express";
import { Server } from "socket.io";
import {
  hideAnonymousFromUserQuery,
  prepareAnonymousWrite,
  sanitizeClientDoc,
} from "./anonymous";
import { attachProfile, attachProfiles } from "./attachProfiles";
import { readAuthUser, verifyIdToken } from "./auth";
import {
  banAdminReview,
  dismissAdminReview,
  ensureOnlyAdmin,
  isAdminUser,
  listAdminReviews,
} from "./admin";
import { addAuthRoutes } from "./authRoutes";
import { deleteAccount, ensureAuthIndexes } from "./authUsers";
import {
  applyWrite,
  deleteDoc,
  getDoc,
  getRawDoc,
  newId,
  queryDocs,
} from "./docs";
import {
  deleteUserData,
  notifyQuoteContestWinner,
  onFollowingWrite,
  runDocHooks,
} from "./hooks";
import { connectMongo } from "./mongo";
import { emitCollection, emitDoc, emitPath, setIo } from "./realtime";
import { canReadDoc, canReadQuery, canWriteDoc } from "./rules";
import { compressionMiddleware } from "./compress";
import {
  readRequestSeo,
  renderIndexHtml,
  renderSitemapIndexXml,
  renderStaticSitemapXml,
  renderTagsSitemapXml,
  renderVentsSitemapXml,
  robotsTxt,
} from "./seoHtml";
import { attachVideoChat, readIceServers } from "./videoChat";
import { normalizePath } from "../../src/seo/pages";
import { readPath, updatePath, writePath } from "./rtdb";
import type { DocData, QueryFilter, QueryOrder, QueryRequest } from "./types";

const isQueryOp = (value: string): value is QueryFilter["op"] =>
  value === "==" ||
  value === "!=" ||
  value === ">" ||
  value === ">=" ||
  value === "<" ||
  value === "<=" ||
  value === "array-contains" ||
  value === "in";

const readRecord = (value: unknown): DocData => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const next: DocData = {};
  for (const [key, item] of Object.entries(value)) next[key] = item;
  return next;
};

const readQuery = (value: unknown): QueryRequest => {
  const body = readRecord(value);
  const filters: QueryFilter[] = [];
  const orderBy: QueryOrder[] = [];
  if (Array.isArray(body.filters)) {
    for (const item of body.filters) {
      const filter = readRecord(item);
      if (
        typeof filter.field === "string" &&
        typeof filter.op === "string" &&
        isQueryOp(filter.op)
      )
        filters.push({
          field: filter.field,
          op: filter.op,
          value: filter.value,
        });
    }
  }
  if (Array.isArray(body.orderBy)) {
    for (const item of body.orderBy) {
      const order = readRecord(item);
      if (typeof order.field === "string")
        orderBy.push({
          field: order.field,
          direction: order.direction === "desc" ? "desc" : "asc",
        });
    }
  }
  return {
    collection: String(body.collection || ""),
    filters,
    orderBy,
    limit: typeof body.limit === "number" ? body.limit : undefined,
    startAfter: Array.isArray(body.startAfter) ? body.startAfter : undefined,
  };
};

const loadEnv = async () => {
  try {
    process.loadEnvFile?.(".env.local");
  } catch {
    try {
      process.loadEnvFile?.("../.env.local");
    } catch {
      // The process can still start if MONGODB_URI is already set.
    }
  }
};

const stripId = (doc: DocData | null) => {
  if (!doc) return null;
  const { id, ...data } = doc;
  void id;
  return data;
};

const start = async () => {
  await loadEnv();
  await connectMongo();
  await ensureAuthIndexes();
  await ensureOnlyAdmin();
  await notifyQuoteContestWinner();
  setInterval(() => {
    notifyQuoteContestWinner().catch((error) => console.error(error));
  }, 60 * 60 * 1000);

  const app = express();
  app.set("trust proxy", true);
  app.use((req, res, next) => {
    const host = String(req.headers.host || "");
    const hostname = host.split(":")[0];
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === ""
    )
      return next();
    const proto = String(req.headers["x-forwarded-proto"] || req.protocol);
    const needsHttps = proto !== "https";
    const needsCanonicalHost =
      hostname === "ventwithstrangers.com" ||
      hostname.endsWith(".herokuapp.com");
    if (!needsHttps && !needsCanonicalHost) return next();
    return res.redirect(301, "https://www.ventwithstrangers.com" + req.originalUrl);
  });
  app.use(cors({ origin: true, credentials: true }));
  app.use(compressionMiddleware);
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  addAuthRoutes(app);

  app.post("/api/admin/reviews", async (req, res) => {
    const user = await readAuthUser(req);
    if (!isAdminUser(user?.uid)) return res.status(403).json({ error: "forbidden" });
    res.json({ reviews: await listAdminReviews() });
  });

  app.post("/api/admin/dismiss", async (req, res) => {
    const user = await readAuthUser(req);
    if (!isAdminUser(user?.uid)) return res.status(403).json({ error: "forbidden" });
    await dismissAdminReview(String(req.body.id || ""));
    res.json({ ok: true });
  });

  app.post("/api/admin/ban", async (req, res) => {
    const user = await readAuthUser(req);
    if (!isAdminUser(user?.uid)) return res.status(403).json({ error: "forbidden" });
    await banAdminReview(String(req.body.id || ""));
    res.json({ ok: true });
  });

  app.post("/api/getDoc", async (req, res) => {
    const user = await readAuthUser(req);
    const collection = String(req.body.collection || "");
    const id = String(req.body.id || "");
    const raw = await getRawDoc(collection, id);
    const data = raw ? stripId({ id: raw._id, ...raw, _id: undefined }) : null;
    if (!raw) {
      if (!(await canReadQuery(collection, user)) && !user)
        return res.status(403).json({ error: "forbidden" });
      return res.json({ doc: null });
    }
    const allowed = await canReadDoc(collection, id, data, user);
    if (!allowed) return res.status(403).json({ error: "forbidden" });
    res.json({
      doc: await attachProfile(
        collection,
        await sanitizeClientDoc(collection, await getDoc(collection, id), user),
        user
      ),
    });
  });

  app.post("/api/query", async (req, res) => {
    const user = await readAuthUser(req);
    const request = readQuery(req.body);
    if (!(await canReadQuery(request.collection, user)))
      return res.status(403).json({ error: "forbidden" });
    const docs = await queryDocs(request);
    const visible = [];
    for (const doc of docs) {
      if (!doc) continue;
      const { id, ...data } = doc;
      if (
        (await canReadDoc(request.collection, String(id), data, user)) &&
        !hideAnonymousFromUserQuery(request.collection, request, data, user)
      )
        visible.push(
          await sanitizeClientDoc(request.collection, doc, user)
        );
    }
    res.json({
      docs: await attachProfiles(request.collection, visible, user),
    });
  });

  app.post("/api/setDoc", async (req, res) => {
    const user = await readAuthUser(req);
    const collection = String(req.body.collection || "");
    const id = String(req.body.id || newId());
    const incoming = readRecord(req.body.data);
    const merge = Boolean(req.body.merge);
    const beforeRaw = await getRawDoc(collection, id);
    const before = beforeRaw ? stripId({ id: beforeRaw._id, ...beforeRaw }) : null;
    const after = merge && before ? { ...before, ...incoming } : incoming;
    if (!(await canWriteDoc(collection, id, before, after, user)))
      return res.status(403).json({ error: "forbidden" });
    const data = user
      ? await prepareAnonymousWrite(collection, before, incoming, user)
      : incoming;
    const doc = await applyWrite(collection, id, data, merge || Boolean(before));
    await runDocHooks(collection, id, before, stripId(doc));
    await emitDoc(collection, id);
    emitCollection(collection);
    res.json({
      doc: await attachProfile(
        collection,
        await sanitizeClientDoc(collection, await getDoc(collection, id), user),
        user
      ),
    });
  });

  app.post("/api/addDoc", async (req, res) => {
    const requestedId = String(req.body.id || "");
    req.body.id = /^[a-f0-9]{24}$/.test(requestedId) ? requestedId : newId();
    req.body.merge = false;
    const user = await readAuthUser(req);
    const collection = String(req.body.collection || "");
    const id = String(req.body.id);
    const incoming = readRecord(req.body.data);
    if (/^[a-f0-9]{24}$/.test(requestedId) && (await getRawDoc(collection, id)))
      return res.status(409).json({ error: "exists" });
    if (!(await canWriteDoc(collection, id, null, incoming, user)))
      return res.status(403).json({ error: "forbidden" });
    const data = user
      ? await prepareAnonymousWrite(collection, null, incoming, user)
      : incoming;
    await applyWrite(collection, id, data, false);
    await runDocHooks(collection, id, null, data);
    await emitDoc(collection, id);
    emitCollection(collection);
    res.json({
      doc: await attachProfile(
        collection,
        await sanitizeClientDoc(collection, await getDoc(collection, id), user),
        user
      ),
    });
  });

  app.post("/api/updateDoc", async (req, res) => {
    const user = await readAuthUser(req);
    const collection = String(req.body.collection || "");
    const id = String(req.body.id || "");
    const incoming = readRecord(req.body.data);
    const beforeRaw = await getRawDoc(collection, id);
    if (!beforeRaw) return res.status(404).json({ error: "missing" });
    const before = stripId({ id: beforeRaw._id, ...beforeRaw });
    const after = { ...(before || {}), ...incoming };
    if (!(await canWriteDoc(collection, id, before, after, user)))
      return res.status(403).json({ error: "forbidden" });
    const data = user
      ? await prepareAnonymousWrite(collection, before, incoming, user)
      : incoming;
    await applyWrite(collection, id, data, true);
    const next = await getDoc(collection, id);
    await runDocHooks(collection, id, before, stripId(next));
    await emitDoc(collection, id);
    emitCollection(collection);
    res.json({
      doc: await attachProfile(
        collection,
        await sanitizeClientDoc(collection, next, user),
        user
      ),
    });
  });

  app.post("/api/deleteDoc", async (req, res) => {
    const user = await readAuthUser(req);
    const collection = String(req.body.collection || "");
    const id = String(req.body.id || "");
    const beforeRaw = await getRawDoc(collection, id);
    const before = beforeRaw ? stripId({ id: beforeRaw._id, ...beforeRaw }) : null;
    if (!(await canWriteDoc(collection, id, before, null, user)))
      return res.status(403).json({ error: "forbidden" });
    await deleteDoc(collection, id);
    await runDocHooks(collection, id, before, null);
    await emitDoc(collection, id);
    emitCollection(collection);
    res.json({ ok: true });
  });

  app.post("/api/rtdb/get", async (req, res) => {
    const path = String(req.body.path || "");
    res.json({ value: await readPath(path) });
  });

  app.post("/api/rtdb/set", async (req, res) => {
    const user = await readAuthUser(req);
    const path = String(req.body.path || "");
    const value = req.body.value;
    const parts = path.split("/").filter(Boolean);
    if (!user) return res.status(403).json({ error: "forbidden" });
    if (parts[0] === "status" && parts[1] !== user.uid)
      return res.status(403).json({ error: "forbidden" });
    if (parts[0] === "following" && parts[1] !== user.uid)
      return res.status(403).json({ error: "forbidden" });
    if (parts[0] === "block_check_new" && parts[1] !== user.uid)
      return res.status(403).json({ error: "forbidden" });
    if (parts[0] === "is_typing" && parts[2] && parts[2] !== user.uid)
      return res.status(403).json({ error: "forbidden" });
    if (parts[0] === "muted" && parts[2] !== user.uid)
      return res.status(403).json({ error: "forbidden" });

    const beforeFollowing =
      parts[0] === "following" && parts[2]
        ? await readPath(path)
        : undefined;
    await writePath(path, value);
    if (parts[0] === "following" && parts[1] && parts[2]) {
      await onFollowingWrite(parts[1], parts[2], Boolean(value));
    }
    await emitPath(path, await readPath(path));
    void beforeFollowing;
    res.json({ ok: true, value: await readPath(path) });
  });

  app.post("/api/rtdb/update", async (req, res) => {
    const user = await readAuthUser(req);
    if (!user) return res.status(403).json({ error: "forbidden" });
    const path = String(req.body.path || "");
    await updatePath(path, readRecord(req.body.value));
    await emitPath(path, await readPath(path));
    res.json({ ok: true });
  });

  app.post("/api/video/ice", async (req, res) => {
    const user = await readAuthUser(req);
    if (!user) return res.status(403).json({ error: "forbidden" });
    res.json({ iceServers: readIceServers() });
  });

  app.post("/api/setupUser", async (req, res) => {
    const user = await readAuthUser(req);
    if (!user) return res.status(403).json({ error: "forbidden" });
    const { newUserSetup } = await import("./hooks");
    await newUserSetup(user.uid);
    res.json({ ok: true });
  });

  app.post("/api/deleteAccount", async (req, res) => {
    const user = await readAuthUser(req);
    if (!user) return res.status(403).json({ error: "forbidden" });
    await deleteUserData(user.uid);
    await deleteAccount(user.uid);
    res.json({ ok: true });
  });

  app.post("/subscribe", (_req, res) => {
    res.status(503).send({
      message: "Subscriptions are unavailable right now.",
      success: false,
    });
  });

  app.get("/robots.txt", (_req, res) => {
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.type("text/plain").send(robotsTxt);
  });

  const sendSitemap = async (
    res: express.Response,
    render: () => Promise<string>
  ) => {
    try {
      const xml = await render();
      res.setHeader("Cache-Control", "public, max-age=300");
      res.type("application/xml").send(xml);
    } catch (error) {
      console.error("Sitemap generation failed", error);
      res.status(500).type("text/plain").send("Sitemap unavailable");
    }
  };

  app.get("/sitemap.xml", async (_req, res) => {
    await sendSitemap(res, renderSitemapIndexXml);
  });
  app.get("/sitemaps/static.xml", async (_req, res) => {
    await sendSitemap(res, renderStaticSitemapXml);
  });
  app.get("/sitemaps/tags.xml", async (_req, res) => {
    await sendSitemap(res, renderTagsSitemapXml);
  });
  app.get("/sitemaps/vents-:page.xml", async (req, res) => {
    const page = Number(req.params.page);
    if (!Number.isInteger(page) || page < 1) {
      res.status(404).type("text/plain").send("Sitemap not found");
      return;
    }
    await sendSitemap(res, () => renderVentsSitemapXml(page));
  });

  const distPath = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../../dist",
  );
  if (existsSync(distPath)) {
    app.use((req, res, next) => {
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      if (req.path === "/index.html" || req.path === "/index.htm") {
        const query = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
        return res.redirect(301, "/" + query);
      }
      if (req.path.length > 1 && req.path.endsWith("/")) {
        const query = req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "";
        return res.redirect(301, req.path.slice(0, -1) + query);
      }
      next();
    });
    app.use(
      express.static(distPath, {
        index: false,
        setHeaders(res, filePath) {
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
            return;
          }
          if (filePath.endsWith(".html")) {
            res.setHeader("Cache-Control", "no-cache");
            return;
          }
          res.setHeader("Cache-Control", "public, max-age=86400");
        },
      })
    );
    app.get("/{*splat}", async (req, res) => {
      try {
        const html = await readFile(path.join(distPath, "index.html"), "utf8");
        const pathname = normalizePath(req.path);
        const search = req.url.includes("?")
          ? req.url.slice(req.url.indexOf("?"))
          : "";
        const result = await readRequestSeo(pathname, search);
        if (result.kind === "redirect") {
          const query = req.url.includes("?")
            ? req.url.slice(req.url.indexOf("?"))
            : "";
          return res.redirect(result.status, result.location + query);
        }
        res.setHeader("Cache-Control", "no-cache");
        res
          .status(result.status)
          .type("html")
          .send(renderIndexHtml(html, result.seo, result.pathname));
      } catch (error) {
        console.error("Failed to render page", error);
        res.status(500).type("text/plain").send("Unable to load the page.");
      }
    });
  }

  const httpServer = createServer(app);
  const io = new Server(httpServer, { cors: { origin: true } });
  setIo(io);
  attachVideoChat(io);

  io.on("connection", (socket) => {
    socket.on("auth", async (token: string) => {
      try {
        const user = await verifyIdToken(token);
        socket.data.uid = user.uid;
      } catch {
        socket.data.uid = undefined;
      }
    });

    socket.on("subscribeDoc", ({ collection, id }) => {
      socket.join(`doc:${collection}:${id}`);
    });
    socket.on("unsubscribeDoc", ({ collection, id }) => {
      socket.leave(`doc:${collection}:${id}`);
    });
    socket.on("subscribeCol", ({ collection }) => {
      socket.join(`col:${collection}`);
    });
    socket.on("unsubscribeCol", ({ collection }) => {
      socket.leave(`col:${collection}`);
    });
    socket.on("subscribePath", ({ path }) => {
      socket.join(`path:${path}`);
    });
    socket.on("unsubscribePath", ({ path }) => {
      socket.leave(`path:${path}`);
    });

    socket.on("disconnect", async () => {
      const uid = socket.data.uid;
      if (!uid) return;
      await writePath(`status/${uid}`, {
        last_online: Date.now(),
        state: "offline",
      });
      await emitPath(`status/${uid}`, await readPath(`status/${uid}`));
    });
  });

  const port = Number(process.env.PORT || 4000);
  httpServer.listen(port, () => {
    console.log(`Mongo API listening on ${port}`);
  });
};

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
