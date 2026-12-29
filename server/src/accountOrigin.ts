import type { Request } from "express";

const firstForwardedIp = (value: string | string[] | undefined) => {
  if (typeof value === "string" && value) return value.split(",")[0]?.trim() || "";
  if (Array.isArray(value) && value[0]) return value[0].split(",")[0]?.trim() || "";
  return "";
};

export const cleanIp = (value: string) => {
  if (value.startsWith("::ffff:")) return value.slice(7);
  return value;
};

export const isPrivateIp = (ip: string) => {
  if (ip === "127.0.0.1" || ip === "::1") return true;
  if (ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("fc") || ip.startsWith("fd"))
    return true;
  const parts = ip.split(".");
  if (parts[0] === "172") {
    const second = Number(parts[1]);
    return second >= 16 && second <= 31;
  }
  return false;
};

export const readRequestIp = (req: Request) => {
  const forwarded = firstForwardedIp(req.headers["x-forwarded-for"]);
  if (forwarded) return cleanIp(forwarded);
  if (req.ip) return cleanIp(req.ip);
  return cleanIp(req.socket.remoteAddress || "");
};

const lookupCountry = async (ip: string) => {
  if (!ip || isPrivateIp(ip)) return "";
  try {
    const response = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, {
      signal: AbortSignal.timeout(2500),
    });
    const data: unknown = await response.json();
    if (!data || typeof data !== "object") return "";
    if (!("success" in data) || data.success !== true) return "";
    if ("country" in data && typeof data.country === "string") return data.country;
    return "";
  } catch {
    return "";
  }
};

export const readAccountOrigin = async (req: Request) => {
  const ip = readRequestIp(req);
  const country = await lookupCountry(ip);
  return { ip, country };
};
