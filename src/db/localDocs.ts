type DocData = Record<string, unknown>;

export type CachedDoc = { id: string } & DocData;

type Constraint =
  | { type: "where"; field: string; op: string; value: unknown }
  | { type: "orderBy"; field: string; direction: "asc" | "desc" }
  | { type: "limit"; value: number }
  | { type: "startAfter"; value: unknown };

type QueryRef = {
  collection: string;
  conversationID?: string;
  constraints: Constraint[];
};

type PendingWrite = {
  collection: string;
  id: string;
  doc: CachedDoc | null;
};

const cache = new Map<string, CachedDoc | null>();
const pending = new Map<string, PendingWrite>();

const cacheKey = (collection: string, id: string) => collection + "\0" + id;

const isRecord = (value: unknown): value is DocData =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const isWriteOp = (
  value: unknown
): value is { type: string; value?: unknown } =>
  isRecord(value) && typeof value.type === "string";

export const newDocId = () => {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    ""
  );
};

export const rememberDoc = (
  collection: string,
  id: string,
  doc: CachedDoc | null
) => {
  const key = cacheKey(collection, id);
  if (pending.has(key)) return;
  cache.set(key, doc);
};

export const hasPendingWrite = (collection: string, id: string) =>
  pending.has(cacheKey(collection, id));

export const readCachedDoc = (collection: string, id: string) => {
  const key = cacheKey(collection, id);
  if (pending.has(key)) return pending.get(key)?.doc ?? null;
  if (!cache.has(key)) return undefined;
  return cache.get(key) ?? null;
};

export const docsInCollection = (collection: string) => {
  const docs: CachedDoc[] = [];
  const seen = new Set<string>();
  for (const write of pending.values()) {
    if (write.collection !== collection) continue;
    seen.add(write.id);
    if (write.doc) docs.push(write.doc);
  }
  for (const [key, doc] of cache.entries()) {
    if (!key.startsWith(collection + "\0")) continue;
    const id = key.slice(collection.length + 1);
    if (seen.has(id) || !doc) continue;
    docs.push(doc);
  }
  return docs;
};

const applyFieldOps = (current: DocData, data: DocData) => {
  const next: DocData = { ...current };
  for (const [field, value] of Object.entries(data)) {
    if (isWriteOp(value) && value.type === "delete") {
      delete next[field];
      continue;
    }
    if (isWriteOp(value) && value.type === "increment") {
      const amount = typeof value.value === "number" ? value.value : 0;
      const before = typeof next[field] === "number" ? next[field] : 0;
      next[field] = before + amount;
      continue;
    }
    if (isWriteOp(value) && value.type === "arrayUnion") {
      const list = Array.isArray(next[field]) ? [...next[field]] : [];
      if (!list.some((item) => JSON.stringify(item) === JSON.stringify(value.value)))
        list.push(value.value);
      next[field] = list;
      continue;
    }
    if (isWriteOp(value) && value.type === "arrayRemove") {
      const list = Array.isArray(next[field]) ? next[field] : [];
      next[field] = list.filter(
        (item) => JSON.stringify(item) !== JSON.stringify(value.value)
      );
      continue;
    }
    next[field] = value;
  }
  return next;
};

export const writeLocalDoc = (
  collection: string,
  id: string,
  data: DocData,
  merge: boolean
) => {
  const key = cacheKey(collection, id);
  const current = pending.get(key)?.doc ?? cache.get(key) ?? null;
  const base = merge && current ? { ...current } : { id };
  const next = { id, ...applyFieldOps(base, data) };
  pending.set(key, { collection, id, doc: next });
  cache.set(key, next);
  return next;
};

export const deleteLocalDoc = (collection: string, id: string) => {
  const key = cacheKey(collection, id);
  pending.set(key, { collection, id, doc: null });
  cache.set(key, null);
};

export const finishLocalWrite = (
  collection: string,
  id: string,
  doc: CachedDoc | null
) => {
  const key = cacheKey(collection, id);
  pending.delete(key);
  cache.set(key, doc);
};

export const failLocalWrite = (
  collection: string,
  id: string,
  previous: CachedDoc | null | undefined
) => {
  const key = cacheKey(collection, id);
  pending.delete(key);
  if (previous === undefined) cache.delete(key);
  else cache.set(key, previous);
};

export const snapshotCachedDoc = (collection: string, id: string) => {
  if (!cache.has(cacheKey(collection, id)) && !pending.has(cacheKey(collection, id)))
    return undefined;
  return readCachedDoc(collection, id) ?? null;
};

const valuesEqual = (left: unknown, right: unknown) =>
  JSON.stringify(left) === JSON.stringify(right);

const compareValues = (left: unknown, right: unknown) => {
  if (left === right) return 0;
  if (typeof left === "number" && typeof right === "number")
    return left < right ? -1 : 1;
  return String(left) < String(right) ? -1 : 1;
};

const matchesWhere = (doc: CachedDoc, field: string, op: string, value: unknown) => {
  const current = doc[field];
  if (op === "==") return valuesEqual(current, value);
  if (op === "!=") return !valuesEqual(current, value);
  if (op === ">") return compareValues(current, value) > 0;
  if (op === ">=") return compareValues(current, value) >= 0;
  if (op === "<") return compareValues(current, value) < 0;
  if (op === "<=") return compareValues(current, value) <= 0;
  if (op === "array-contains")
    return Array.isArray(current) && current.some((item) => valuesEqual(item, value));
  if (op === "in")
    return Array.isArray(value) && value.some((item) => valuesEqual(item, current));
  return true;
};

const startAfterParts = (constraint: Constraint | undefined, orderField?: string) => {
  if (!constraint || constraint.type !== "startAfter") return;
  const value = constraint.value;
  if (
    value &&
    typeof value === "object" &&
    "data" in value &&
    "id" in value &&
    typeof value.data === "function"
  ) {
    const snapshotData = value.data();
    const fieldValue =
      orderField && snapshotData ? snapshotData[orderField] : undefined;
    return { fieldValue, id: String(value.id) };
  }
};

export const queryLocalDocs = (docs: CachedDoc[], queryRef: QueryRef) => {
  const order = queryRef.constraints.find(
    (constraint) => constraint.type === "orderBy"
  );
  const start = queryRef.constraints.find(
    (constraint) => constraint.type === "startAfter"
  );
  const limitConstraint = queryRef.constraints.find(
    (constraint) => constraint.type === "limit"
  );

  let next = docs.filter((doc) => {
    if (queryRef.conversationID && doc.conversationID !== queryRef.conversationID)
      return false;
    for (const constraint of queryRef.constraints) {
      if (constraint.type !== "where") continue;
      if (!matchesWhere(doc, constraint.field, constraint.op, constraint.value))
        return false;
    }
    return true;
  });

  next.sort((left, right) => {
    if (order && order.type === "orderBy") {
      const compared = compareValues(left[order.field], right[order.field]);
      if (compared !== 0)
        return order.direction === "desc" ? -compared : compared;
    }
    if (left.id === right.id) return 0;
    const idOrder = left.id < right.id ? -1 : 1;
    if (order && order.type === "orderBy" && order.direction === "desc")
      return -idOrder;
    return idOrder;
  });

  const after = startAfterParts(
    start,
    order && order.type === "orderBy" ? order.field : undefined
  );
  if (after) {
    next = next.filter((doc) => {
      if (order && order.type === "orderBy") {
        const compared = compareValues(doc[order.field], after.fieldValue);
        if (compared !== 0)
          return order.direction === "desc" ? compared < 0 : compared > 0;
      }
      if (order && order.type === "orderBy" && order.direction === "desc")
        return doc.id < after.id;
      return doc.id > after.id;
    });
  }

  if (limitConstraint && limitConstraint.type === "limit")
    next = next.slice(0, limitConstraint.value);

  return next;
};

export const overlayPendingDocs = (
  docs: CachedDoc[],
  queryRef: QueryRef
) => {
  const byId = new Map<string, CachedDoc>();
  for (const doc of docs) byId.set(doc.id, doc);
  for (const write of pending.values()) {
    if (write.collection !== queryRef.collection) continue;
    if (!write.doc) byId.delete(write.id);
    else byId.set(write.id, write.doc);
  }
  return queryLocalDocs([...byId.values()], queryRef);
};

export const mergeDocIntoQuery = (
  docs: CachedDoc[],
  changed: CachedDoc | null,
  changedId: string,
  queryRef: QueryRef
) => {
  const byId = new Map<string, CachedDoc>();
  for (const doc of docs) byId.set(doc.id, doc);
  if (!changed) byId.delete(changedId);
  else byId.set(changed.id, changed);
  return queryLocalDocs([...byId.values()], queryRef);
};
