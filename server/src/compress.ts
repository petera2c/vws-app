import { constants, createBrotliCompress, createGzip } from "zlib";
import type { NextFunction, Request, Response } from "express";

const COMPRESSIBLE =
  /^(text\/|application\/(javascript|json|xml|xhtml\+xml)|image\/svg\+xml)/i;

const shouldCompress = (req: Request, res: Response) => {
  if (req.method !== "GET" && req.method !== "HEAD") return false;
  if (res.getHeader("Content-Encoding")) return false;
  const type = String(res.getHeader("Content-Type") || "");
  return COMPRESSIBLE.test(type);
};

const pickEncoding = (header: string) => {
  const accept = header.toLowerCase();
  if (accept.includes("br")) return "br";
  if (accept.includes("gzip")) return "gzip";
  return "";
};

export const compressionMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const encoding = pickEncoding(String(req.headers["accept-encoding"] || ""));
  if (!encoding) return next();

  const originalWrite = res.write.bind(res);
  const originalEnd = res.end.bind(res);
  const chunks: Buffer[] = [];
  let ended = false;

  const collect = (chunk: unknown, encodingOrCb?: unknown) => {
    if (!chunk) return;
    if (typeof chunk === "string") {
      const encodingName =
        typeof encodingOrCb === "string" ? encodingOrCb : "utf8";
      chunks.push(Buffer.from(chunk, encodingName as BufferEncoding));
      return;
    }
    if (Buffer.isBuffer(chunk)) chunks.push(chunk);
    else if (chunk instanceof Uint8Array) chunks.push(Buffer.from(chunk));
  };

  res.write = ((chunk: unknown, encodingOrCb?: unknown, cb?: unknown) => {
    collect(chunk, encodingOrCb);
    const callback = typeof encodingOrCb === "function" ? encodingOrCb : cb;
    if (typeof callback === "function") callback();
    return true;
  }) as typeof res.write;

  res.end = ((chunk?: unknown, encodingOrCb?: unknown, cb?: unknown) => {
    if (ended) return res;
    ended = true;
    if (chunk && typeof chunk !== "function") collect(chunk, encodingOrCb);

    const finish = () => {
      const callback =
        typeof chunk === "function"
          ? chunk
          : typeof encodingOrCb === "function"
            ? encodingOrCb
            : cb;
      if (typeof callback === "function") callback();
    };

    if (!shouldCompress(req, res) || chunks.length === 0) {
      res.write = originalWrite;
      res.end = originalEnd;
      if (chunks.length === 1) originalEnd(chunks[0]);
      else if (chunks.length > 1) originalEnd(Buffer.concat(chunks));
      else originalEnd();
      finish();
      return res;
    }

    const body = Buffer.concat(chunks);
    const stream =
      encoding === "br"
        ? createBrotliCompress({
            params: { [constants.BROTLI_PARAM_QUALITY]: 5 },
          })
        : createGzip();
    const compressed: Buffer[] = [];
    stream.on("data", (part) => compressed.push(part as Buffer));
    stream.on("error", () => {
      res.write = originalWrite;
      res.end = originalEnd;
      originalEnd(body);
      finish();
    });
    stream.on("end", () => {
      const output = Buffer.concat(compressed);
      res.write = originalWrite;
      res.end = originalEnd;
      res.setHeader("Content-Encoding", encoding);
      res.setHeader("Vary", "Accept-Encoding");
      res.removeHeader("Content-Length");
      originalEnd(output);
      finish();
    });
    stream.end(body);
    return res;
  }) as typeof res.end;

  next();
};
