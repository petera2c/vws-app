export type AuthUser = {
  uid: string;
};

export type DocData = Record<string, unknown>;

export type StoredDoc = DocData & {
  _id: string;
};

export type QueryFilter = {
  field: string;
  op: "==" | "!=" | ">" | ">=" | "<" | "<=" | "array-contains" | "in";
  value: unknown;
};

export type QueryOrder = {
  field: string;
  direction: "asc" | "desc";
};

export type QueryRequest = {
  collection: string;
  filters?: QueryFilter[];
  orderBy?: QueryOrder[];
  limit?: number;
  startAfter?: unknown[];
};

export type WriteOp =
  | { type: "delete" }
  | { type: "increment"; value: number }
  | { type: "arrayRemove"; value: unknown }
  | { type: "arrayUnion"; value: unknown };
