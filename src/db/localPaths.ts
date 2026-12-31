const pending = new Map<string, unknown>();
let tree: Record<string, unknown> = {};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const pathParts = (path: string) => path.split("/").filter(Boolean);

const cloneValue = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(cloneValue);
  if (!isRecord(value)) return value;
  const next: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) next[key] = cloneValue(item);
  return next;
};

export const readLocalPath = (path: string) => {
  if (pending.has(path)) return pending.get(path);
  const parts = pathParts(path);
  if (parts.length === 0) return tree;
  let current: unknown = tree;
  for (const part of parts) {
    if (!isRecord(current) || !(part in current)) return undefined;
    current = current[part];
  }
  return current;
};

export const writeLocalPath = (path: string, value: unknown) => {
  pending.set(path, value);
  const parts = pathParts(path);
  if (parts.length === 0) {
    tree = isRecord(value) ? { ...value } : {};
    return;
  }
  const nextTree = { ...tree };
  let current: Record<string, unknown> = nextTree;
  for (let index = 0; index < parts.length - 1; index++) {
    const part = parts[index];
    const child = current[part];
    const nextChild = isRecord(child) ? { ...child } : {};
    current[part] = nextChild;
    current = nextChild;
  }
  const last = parts[parts.length - 1];
  if (value === null) delete current[last];
  else current[last] = cloneValue(value);
  tree = nextTree;
};

export const updateLocalPath = (
  path: string,
  value: Record<string, unknown>
) => {
  const current = readLocalPath(path);
  const next = isRecord(current) ? { ...current } : {};
  for (const [key, item] of Object.entries(value)) {
    if (item === null) delete next[key];
    else next[key] = item;
  }
  writeLocalPath(path, next);
};

export const rememberPath = (path: string, value: unknown) => {
  if (pending.has(path)) return;
  writeLocalPath(path, value);
  pending.delete(path);
};

export const finishLocalPath = (path: string, value: unknown) => {
  pending.delete(path);
  writeLocalPath(path, value);
  pending.delete(path);
};

export const failLocalPath = (path: string, previous: unknown) => {
  pending.delete(path);
  writeLocalPath(path, previous === undefined ? null : previous);
  pending.delete(path);
};

export const overlayPendingPath = (path: string, value: unknown) => {
  if (pending.has(path)) return pending.get(path);
  let next = value;
  for (const [pendingPath, pendingValue] of pending.entries()) {
    if (pendingPath === path) return pendingValue;
    if (!pendingPath.startsWith(path + "/") && path !== "") continue;
    const relative = path ? pendingPath.slice(path.length + 1) : pendingPath;
    if (!relative || relative.includes("/")) continue;
    const base = isRecord(next) ? { ...next } : {};
    if (pendingValue === null) delete base[relative];
    else base[relative] = pendingValue;
    next = base;
  }
  return next;
};

export const pathTouches = (listenerPath: string, writePath: string) =>
  listenerPath === writePath ||
  listenerPath.startsWith(writePath + "/") ||
  writePath.startsWith(listenerPath + "/") ||
  listenerPath === "" ||
  writePath === "";
