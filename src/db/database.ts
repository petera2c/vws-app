import {
  apiPost,
  getSocket,
  subscribePathRoom,
  unsubscribePathRoom,
} from "../config/api";
import {
  failLocalPath,
  finishLocalPath,
  overlayPendingPath,
  pathTouches,
  readLocalPath,
  rememberPath,
  updateLocalPath,
  writeLocalPath,
} from "./localPaths";

export const db2 = {};

export type DatabaseReference = {
  path: string;
};

type Snapshot = {
  val: () => unknown;
  key: string | null;
  forEach: (callback: (child: Snapshot) => void) => void;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const makeSnapshot = (path: string, value: unknown): Snapshot => {
  const parts = path.split("/").filter(Boolean);
  return {
    val: () => value,
    key: parts[parts.length - 1] || null,
    forEach: (callback) => {
      if (!isRecord(value)) return;
      for (const [key, child] of Object.entries(value)) {
        callback(makeSnapshot(`${path}/${key}`, child));
      }
    },
  };
};

type QueryRef = {
  path: string;
  filters: Array<{ type: string; value?: unknown; field?: string }>;
};

export const ref = (_db: unknown, path: string): DatabaseReference => ({ path });

type PathListener = {
  path: string;
  notify: () => void;
};

const pathListeners = new Set<PathListener>();

const notifyLocalPath = (path: string) => {
  for (const listener of pathListeners) {
    if (pathTouches(listener.path, path)) listener.notify();
  }
};

const pendingPathGets = new Map<string, Promise<unknown>>();

const loadPathValue = (path: string) => {
  const pending = pendingPathGets.get(path);
  if (pending) return pending;
  const request = apiPost<{ value: unknown }>("/api/rtdb/get", { path }).then(
    (result) => {
      rememberPath(path, result.value);
      return result.value;
    }
  );
  pendingPathGets.set(path, request);
  request.then(
    () => {
      pendingPathGets.delete(path);
    },
    () => {
      pendingPathGets.delete(path);
    }
  );
  return request;
};

export const get = async (reference: DatabaseReference | QueryRef) => {
  const path = reference.path;
  const loaded = await loadPathValue(path);
  let value = overlayPendingPath(path, loaded);
  if ("filters" in reference && isRecord(value)) {
    value = applyQuery(value, reference);
  }
  return makeSnapshot(path, value);
};

export const query = (
  reference: DatabaseReference,
  ...filters: Array<{ type: string; value?: unknown; field?: string }>
): QueryRef => ({
  path: reference.path,
  filters,
});

export const orderByChild = (field: string) => ({ type: "orderByChild", field });
export const orderByKey = () => ({ type: "orderByKey" });
export const equalTo = (value: unknown) => ({ type: "equalTo", value });
export const limitToLast = (value: number) => ({ type: "limitToLast", value });
export const limitToFirst = (value: number) => ({ type: "limitToFirst", value });
export const startAfter = (value: unknown) => ({ type: "startAfter", value });
export const endAt = (value: unknown, key?: string) => ({
  type: "endAt",
  value,
  key,
});

const applyQuery = (
  value: Record<string, unknown>,
  queryRef: QueryRef
) => {
  let entries = Object.entries(value);
  const order = queryRef.filters.find(
    (filter) => filter.type === "orderByChild" || filter.type === "orderByKey"
  );
  const equal = queryRef.filters.find((filter) => filter.type === "equalTo");
  const start = queryRef.filters.find((filter) => filter.type === "startAfter");
  const end = queryRef.filters.find((filter) => filter.type === "endAt");
  const last = queryRef.filters.find((filter) => filter.type === "limitToLast");
  const first = queryRef.filters.find((filter) => filter.type === "limitToFirst");

  if (equal) {
    entries = entries.filter(([, child]) => {
      if (order?.field && isRecord(child)) return child[order.field] === equal.value;
      return child === equal.value;
    });
  }

  entries.sort((a, b) => {
    if (order?.type === "orderByChild" && order.field) {
      const aValue = isRecord(a[1]) ? a[1][order.field] : a[1];
      const bValue = isRecord(b[1]) ? b[1][order.field] : b[1];
      if (aValue === bValue) return a[0] < b[0] ? -1 : 1;
      if (typeof aValue === "number" && typeof bValue === "number")
        return aValue < bValue ? -1 : 1;
      return String(aValue) < String(bValue) ? -1 : 1;
    }
    return a[0] < b[0] ? -1 : 1;
  });

  if (start?.value !== undefined) {
    entries = entries.filter(([key]) => key > String(start.value));
  }
  if (end?.value !== undefined) {
    entries = entries.filter(([, child]) => {
      const childValue =
        isRecord(child) && order?.field ? child[order.field] : child;
      if (typeof childValue === "number" && typeof end.value === "number")
        return childValue <= end.value;
      return String(childValue) <= String(end.value);
    });
  }
  if (typeof last?.value === "number") entries = entries.slice(-last.value);
  if (typeof first?.value === "number") entries = entries.slice(0, first.value);

  return Object.fromEntries(entries);
};

export const set = async (reference: DatabaseReference, value: unknown) => {
  const previous = readLocalPath(reference.path);
  writeLocalPath(reference.path, value);
  notifyLocalPath(reference.path);
  try {
    const result = await apiPost<{ value?: unknown }>("/api/rtdb/set", {
      path: reference.path,
      value,
    });
    finishLocalPath(
      reference.path,
      result.value === undefined ? value : result.value
    );
    notifyLocalPath(reference.path);
  } catch (error) {
    failLocalPath(reference.path, previous);
    notifyLocalPath(reference.path);
    throw error;
  }
};

export const update = async (
  reference: DatabaseReference,
  value: Record<string, unknown>
) => {
  const previous = readLocalPath(reference.path);
  updateLocalPath(reference.path, value);
  notifyLocalPath(reference.path);
  try {
    await apiPost("/api/rtdb/update", { path: reference.path, value });
    finishLocalPath(reference.path, readLocalPath(reference.path));
    notifyLocalPath(reference.path);
  } catch (error) {
    failLocalPath(reference.path, previous);
    notifyLocalPath(reference.path);
    throw error;
  }
};

export const serverTimestamp = () => Date.now();

export const onValue = (
  reference: DatabaseReference,
  callback: (snapshot: Snapshot) => void
) => {
  const socket = getSocket();
  const load = async () => {
    if (reference.path === ".info/connected") {
      callback(makeSnapshot(reference.path, socket.connected));
      return;
    }
    const snapshot = await get(reference);
    callback(snapshot);
  };
  const listener: PathListener = {
    path: reference.path,
    notify: () => {
      callback(makeSnapshot(reference.path, readLocalPath(reference.path)));
    },
  };
  const onPath = (payload: { path: string; value?: unknown }) => {
    if (payload.path === reference.path && "value" in payload) {
      rememberPath(reference.path, payload.value);
      callback(
        makeSnapshot(
          reference.path,
          overlayPendingPath(reference.path, payload.value)
        )
      );
      return;
    }
    if (
      "value" in payload &&
      payload.path.startsWith(reference.path + "/")
    ) {
      if (readLocalPath(reference.path) === undefined) {
        load();
        return;
      }
      rememberPath(payload.path, payload.value);
      callback(
        makeSnapshot(
          reference.path,
          overlayPendingPath(reference.path, readLocalPath(reference.path))
        )
      );
      return;
    }
    if (
      payload.path === reference.path ||
      reference.path.startsWith(payload.path) ||
      payload.path.startsWith(reference.path)
    )
      load();
  };
  const onConnect = () => {
    load();
  };

  if (reference.path === ".info/connected") {
    socket.on("connect", load);
    socket.on("disconnect", load);
    load();
    return () => {
      socket.off("connect", load);
      socket.off("disconnect", load);
    };
  }

  pathListeners.add(listener);
  subscribePathRoom(reference.path);
  socket.on("path", onPath);
  socket.on("connect", onConnect);
  load();
  return () => {
    pathListeners.delete(listener);
    unsubscribePathRoom(reference.path);
    socket.off("path", onPath);
    socket.off("connect", onConnect);
  };
};

export const off = (reference?: DatabaseReference | (() => void)) => {
  if (typeof reference === "function") reference();
};

export const onDisconnect = (reference: DatabaseReference) => ({
  set: async (value: unknown) => {
    const socket = getSocket();
    const handler = () => {
      set(reference, value);
    };
    socket.on("disconnect", handler);
  },
});
