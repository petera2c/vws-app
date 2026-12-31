import {
  apiPost,
  getSocket,
  subscribeColRoom,
  subscribeDocRoom,
  unsubscribeColRoom,
  unsubscribeDocRoom,
} from "../config/api";
import {
  deleteLocalDoc,
  failLocalWrite,
  finishLocalWrite,
  hasPendingWrite,
  mergeDocIntoQuery,
  newDocId,
  overlayPendingDocs,
  readCachedDoc,
  rememberDoc,
  writeLocalDoc,
  type CachedDoc,
} from "./localDocs";

export { newDocId };

export const db = {};

type DocData = Record<string, unknown>;

export type DocumentSnapshot = {
  id: string;
  exists: () => boolean;
  data: () => any;
  get: (field: string) => any;
};

export type QueryDocumentSnapshot = DocumentSnapshot;

type DocRef = {
  collection: string;
  id: string;
  conversationID?: string;
};

type CollectionRef = {
  collection: string;
  conversationID?: string;
};

type Constraint =
  | { type: "where"; field: string; op: string; value: unknown }
  | { type: "orderBy"; field: string; direction: "asc" | "desc" }
  | { type: "limit"; value: number }
  | { type: "startAfter"; value: unknown };

type QueryRef = CollectionRef & {
  constraints: Constraint[];
};

const isDocRef = (value: DocRef | QueryRef): value is DocRef =>
  "id" in value && !("constraints" in value);

type DocListener = {
  collection: string;
  id: string;
  notify: () => void;
};

type ColListener = {
  queryRef: QueryRef;
  notify: (changed: CachedDoc | null, id: string) => void;
};

const docListeners = new Set<DocListener>();
const colListeners = new Set<ColListener>();

const snapshotFromCache = (collection: string, id: string) => {
  const cached = readCachedDoc(collection, id);
  if (cached === undefined) return makeSnapshot(null, id);
  return makeSnapshot(cached, id);
};

const notifyLocalWrite = (
  collection: string,
  id: string,
  doc: CachedDoc | null
) => {
  for (const listener of docListeners) {
    if (listener.collection === collection && listener.id === id) listener.notify();
  }
  for (const listener of colListeners) {
    if (listener.queryRef.collection === collection) listener.notify(doc, id);
  }
};

const asQueryRef = (queryRef: QueryRef | CollectionRef): QueryRef => {
  if ("constraints" in queryRef) return queryRef;
  return { ...queryRef, constraints: [] };
};

const docsFromSnapshots = (docs: DocumentSnapshot[]) => {
  const next: CachedDoc[] = [];
  for (const item of docs) {
    const data = item.data();
    if (!data) continue;
    next.push({ id: item.id, ...data });
  }
  return next;
};

const makeSnapshot = (doc: ({ id: string } & DocData) | null, id = ""): DocumentSnapshot => {
  if (!doc) {
    return {
      id,
      exists: () => false,
      data: () => undefined,
      get: () => undefined,
    };
  }
  const { id: docID, ...data } = doc;
  return {
    id: docID,
    exists: () => true,
    data: () => data,
    get: (field: string) => data[field],
  };
};

const isRecord = (value: unknown): value is DocData =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const serializeValue = (value: unknown): unknown => {
  if (isRecord(value) && "type" in value) return value;
  if (Array.isArray(value)) return value.map(serializeValue);
  if (isRecord(value)) {
    const next: DocData = {};
    for (const [key, item] of Object.entries(value)) {
      next[key] = serializeValue(item);
    }
    return next;
  }
  return value;
};

export const collection = (
  _db: unknown,
  name: string,
  conversationID?: string,
  nested?: string
): CollectionRef => {
  if (name === "conversation_extra_data" && nested === "messages" && conversationID) {
    return { collection: "messages", conversationID };
  }
  return { collection: name };
};

export const doc = (
  _db: unknown,
  name: string,
  idOrConversationID: string,
  nested?: string,
  nestedID?: string
): DocRef => {
  if (name === "conversation_extra_data" && nested === "messages" && nestedID) {
    return {
      collection: "messages",
      id: nestedID,
      conversationID: idOrConversationID,
    };
  }
  return { collection: name, id: idOrConversationID };
};

export const where = (field: string, op: string, value: unknown): Constraint => ({
  type: "where",
  field,
  op,
  value,
});

export const orderBy = (
  field: string,
  direction: "asc" | "desc" = "asc"
): Constraint => ({
  type: "orderBy",
  field,
  direction,
});

export const limit = (value: number): Constraint => ({
  type: "limit",
  value,
});

export const startAfter = (value: unknown): Constraint => ({
  type: "startAfter",
  value,
});

export const query = (
  collectionRef: CollectionRef,
  ...constraints: Constraint[]
): QueryRef => ({
  ...collectionRef,
  constraints,
});

const queryBody = (queryRef: QueryRef) => {
  const filters = [];
  const order = [];
  let limitValue: number | undefined;
  let startAfterValues: unknown[] | undefined;

  if (queryRef.conversationID) {
    filters.push({
      field: "conversationID",
      op: "==",
      value: queryRef.conversationID,
    });
  }

  for (const constraint of queryRef.constraints) {
    if (constraint.type === "where") {
      filters.push({
        field: constraint.field,
        op: constraint.op,
        value: constraint.value,
      });
    } else if (constraint.type === "orderBy") {
      order.push({ field: constraint.field, direction: constraint.direction });
    } else if (constraint.type === "limit") {
      limitValue = constraint.value;
    } else if (constraint.type === "startAfter") {
      const value = constraint.value;
      if (
        value &&
        typeof value === "object" &&
        "data" in value &&
        "id" in value &&
        typeof value.data === "function"
      ) {
        const firstOrder = order[0];
        const snapshotData = value.data();
        const fieldValue =
          firstOrder && snapshotData ? snapshotData[firstOrder.field] : undefined;
        startAfterValues = [fieldValue, value.id];
      }
    }
  }

  return {
    collection: queryRef.collection,
    filters,
    orderBy: order,
    limit: limitValue,
    startAfter: startAfterValues,
  };
};

export const getDoc = async (ref: DocRef) => {
  if (hasPendingWrite(ref.collection, ref.id))
    return snapshotFromCache(ref.collection, ref.id);
  const result = await apiPost<{ doc: ({ id: string } & DocData) | null }>(
    "/api/getDoc",
    { collection: ref.collection, id: ref.id }
  );
  rememberDoc(ref.collection, ref.id, result.doc);
  if (hasPendingWrite(ref.collection, ref.id))
    return snapshotFromCache(ref.collection, ref.id);
  return makeSnapshot(result.doc, ref.id);
};

export const getDocs = async (queryRef: QueryRef | CollectionRef) => {
  const resolved = asQueryRef(queryRef);
  const request = queryBody(resolved);
  const result = await apiPost<{ docs: Array<{ id: string } & DocData> }>(
    "/api/query",
    request
  );
  for (const item of result.docs) rememberDoc(resolved.collection, item.id, item);
  const docs = overlayPendingDocs(result.docs, resolved).map((item) =>
    makeSnapshot(item)
  );
  return { docs };
};

const commitWrite = async (
  collection: string,
  id: string,
  previous: CachedDoc | null | undefined,
  request: () => Promise<CachedDoc | null>
) => {
  try {
    const doc = await request();
    finishLocalWrite(collection, id, doc);
    notifyLocalWrite(collection, id, doc);
  } catch (error) {
    failLocalWrite(collection, id, previous);
    const restored = previous === undefined ? null : previous;
    notifyLocalWrite(collection, id, restored);
    throw error;
  }
};

export const setDoc = async (
  ref: DocRef,
  data: DocData,
  options?: { merge?: boolean }
) => {
  const payload = { ...data };
  if (ref.conversationID) payload.conversationID = ref.conversationID;
  const previous = readCachedDoc(ref.collection, ref.id);
  const next = writeLocalDoc(
    ref.collection,
    ref.id,
    payload,
    Boolean(options?.merge)
  );
  notifyLocalWrite(ref.collection, ref.id, next);
  await commitWrite(ref.collection, ref.id, previous, async () => {
    const result = await apiPost<{ doc: ({ id: string } & DocData) | null }>(
      "/api/setDoc",
      {
        collection: ref.collection,
        id: ref.id,
        data: serializeValue(payload),
        merge: Boolean(options?.merge),
      }
    );
    return result.doc || next;
  });
};

export const addDoc = async (collectionRef: CollectionRef, data: DocData) => {
  const payload = { ...data };
  if (collectionRef.conversationID)
    payload.conversationID = collectionRef.conversationID;
  const id = newDocId();
  const previous = readCachedDoc(collectionRef.collection, id);
  const next = writeLocalDoc(collectionRef.collection, id, payload, false);
  notifyLocalWrite(collectionRef.collection, id, next);
  await commitWrite(collectionRef.collection, id, previous, async () => {
    const result = await apiPost<{ doc: { id: string } & DocData }>("/api/addDoc", {
      collection: collectionRef.collection,
      id,
      data: serializeValue(payload),
    });
    return result.doc || next;
  });
  return { id };
};

export const updateDoc = async (ref: DocRef | null, data: DocData) => {
  if (!ref) return;
  const previous = readCachedDoc(ref.collection, ref.id);
  const next = writeLocalDoc(ref.collection, ref.id, data, true);
  notifyLocalWrite(ref.collection, ref.id, next);
  await commitWrite(ref.collection, ref.id, previous, async () => {
    const result = await apiPost<{ doc: ({ id: string } & DocData) | null }>(
      "/api/updateDoc",
      {
        collection: ref.collection,
        id: ref.id,
        data: serializeValue(data),
      }
    );
    return result.doc || next;
  });
};

export const deleteDoc = async (ref: DocRef) => {
  const previous = readCachedDoc(ref.collection, ref.id);
  deleteLocalDoc(ref.collection, ref.id);
  notifyLocalWrite(ref.collection, ref.id, null);
  await commitWrite(ref.collection, ref.id, previous, async () => {
    await apiPost("/api/deleteDoc", {
      collection: ref.collection,
      id: ref.id,
    });
    return null;
  });
};

export const deleteField = () => ({ type: "delete" });
export const arrayRemove = (value: unknown) => ({ type: "arrayRemove", value });
export const arrayUnion = (value: unknown) => ({ type: "arrayUnion", value });
export const increment = (value: number) => ({ type: "increment", value });

export const Timestamp = {
  now: () => ({
    toMillis: () => Date.now(),
  }),
};

const queryChanges = (
  previousDocs: DocumentSnapshot[] | undefined,
  nextDocs: DocumentSnapshot[]
) => {
  const changes: { type: "added" | "removed" | "modified" }[] = [];
  if (!previousDocs) {
    for (const item of nextDocs) changes.push({ type: "added" });
    return changes;
  }
  const previousById = new Map<string, DocumentSnapshot>();
  for (const item of previousDocs) previousById.set(item.id, item);
  const nextIds = new Set(nextDocs.map((item) => item.id));

  for (const item of nextDocs) {
    const before = previousById.get(item.id);
    if (!before) changes.push({ type: "added" });
    else if (JSON.stringify(before.data()) !== JSON.stringify(item.data()))
      changes.push({ type: "modified" });
  }

  for (const item of previousDocs) {
    if (!nextIds.has(item.id)) changes.push({ type: "removed" });
  }
  return changes;
};

export const onSnapshot = (
  ref: DocRef | QueryRef,
  callback: (snapshot: any) => void
) => {
  const socket = getSocket();
  let previousDocs: DocumentSnapshot[] | undefined;
  let loadChain: Promise<void> = Promise.resolve();
  let loadID = 0;

  const emitQuery = (nextDocs: DocumentSnapshot[]) => {
    const changes = queryChanges(previousDocs, nextDocs);
    previousDocs = nextDocs;
    callback({
      docs: nextDocs,
      docChanges: () => changes,
    });
  };

  const loadQuery = async (thisLoad: number) => {
    const result = await getDocs(ref);
    if (thisLoad !== loadID) return;
    emitQuery(result.docs);
  };

  const load = () => {
    const thisLoad = ++loadID;
    loadChain = loadChain
      .then(async (): Promise<void> => {
        if (thisLoad !== loadID) return;
        if (isDocRef(ref)) {
          const snapshot = await getDoc(ref);
          if (thisLoad !== loadID) return;
          callback(snapshot);
          return;
        }
        await loadQuery(thisLoad);
      })
      .catch((): void => undefined);
  };

  const onDoc = (payload: {
    collection: string;
    id: string;
    doc?: ({ id: string } & DocData) | null;
  }) => {
    if (!isDocRef(ref) || payload.collection !== ref.collection || payload.id !== ref.id)
      return;
    if (hasPendingWrite(ref.collection, ref.id)) return;
    if ("doc" in payload) {
      loadID += 1;
      rememberDoc(ref.collection, ref.id, payload.doc || null);
      callback(makeSnapshot(payload.doc || null, ref.id));
      return;
    }
    load();
  };
  const onCol = (payload: { collection: string }) => {
    if (!isDocRef(ref) && payload.collection === ref.collection) load();
  };
  const onConnect = () => {
    load();
  };

  let docListener: DocListener | undefined;
  let colListener: ColListener | undefined;
  if (isDocRef(ref)) {
    docListener = {
      collection: ref.collection,
      id: ref.id,
      notify: () => {
        callback(snapshotFromCache(ref.collection, ref.id));
      },
    };
  } else {
    colListener = {
      queryRef: ref,
      notify: (changed, id) => {
        if (!previousDocs) return;
        const nextDocs = mergeDocIntoQuery(
          docsFromSnapshots(previousDocs),
          changed,
          id,
          ref
        ).map((item) => makeSnapshot(item));
        emitQuery(nextDocs);
      },
    };
  }

  if (docListener) docListeners.add(docListener);
  if (colListener) colListeners.add(colListener);

  if (isDocRef(ref)) {
    subscribeDocRoom(ref.collection, ref.id);
    socket.on("doc", onDoc);
  } else {
    subscribeColRoom(ref.collection);
    socket.on("col", onCol);
  }
  socket.on("connect", onConnect);

  load();

  return () => {
    if (docListener) docListeners.delete(docListener);
    if (colListener) colListeners.delete(colListener);
    socket.off("connect", onConnect);
    if (isDocRef(ref)) {
      unsubscribeDocRoom(ref.collection, ref.id);
      socket.off("doc", onDoc);
    } else {
      unsubscribeColRoom(ref.collection);
      socket.off("col", onCol);
    }
  };
};
