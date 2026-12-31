import { randomBytes } from "crypto";
import type { Filter } from "mongodb";
import { getDb } from "./mongo";
import type { DocData, QueryRequest, StoredDoc, WriteOp } from "./types";

export const newId = () => randomBytes(12).toString("hex");

type AppDoc = DocData & { _id: string };

const appCollection = (collection: string) => getDb().collection<AppDoc>(collection);

export const toClientDoc = (doc: AppDoc | null) => {
  if (!doc) return null;
  const { _id, ...data } = doc;
  return { id: String(_id), ...data };
};

export const getDoc = async (collection: string, id: string) => {
  const doc = await appCollection(collection).findOne({ _id: id });
  return toClientDoc(doc);
};

export const getRawDoc = async (collection: string, id: string) => {
  return appCollection(collection).findOne({ _id: id });
};

export const getDocsByIds = async (collection: string, ids: string[]) => {
  if (ids.length === 0) return [];
  const docs = await appCollection(collection)
    .find({ _id: { $in: ids } })
    .toArray();
  return docs.map((doc) => toClientDoc(doc)).filter((doc) => doc !== null);
};

const isWriteOp = (value: unknown): value is WriteOp => {
  if (!value || typeof value !== "object") return false;
  const type = (value as { type?: unknown }).type;
  return (
    type === "delete" ||
    type === "increment" ||
    type === "arrayRemove" ||
    type === "arrayUnion"
  );
};

export const applyWrite = async (
  collection: string,
  id: string,
  data: DocData,
  merge: boolean
) => {
  const setFields: DocData = {};
  const unsetFields: Record<string, ""> = {};
  const incFields: Record<string, number> = {};
  const pullFields: Record<string, unknown> = {};
  const addToSetFields: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data)) {
    if (isWriteOp(value)) {
      if (value.type === "delete") unsetFields[key] = "";
      else if (value.type === "increment") incFields[key] = value.value;
      else if (value.type === "arrayRemove") pullFields[key] = value.value;
      else addToSetFields[key] = value.value;
      continue;
    }
    setFields[key] = value;
  }

  const update: Record<string, unknown> = {};
  if (Object.keys(setFields).length > 0) update.$set = setFields;
  if (Object.keys(unsetFields).length > 0) update.$unset = unsetFields;
  if (Object.keys(incFields).length > 0) update.$inc = incFields;
  if (Object.keys(pullFields).length > 0) update.$pull = pullFields;
  if (Object.keys(addToSetFields).length > 0) update.$addToSet = addToSetFields;

  const col = appCollection(collection);
  if (!merge) {
    await col.replaceOne({ _id: id }, { _id: id, ...setFields }, { upsert: true });
    if (Object.keys(update).length > 0 && Object.keys(setFields).length !== Object.keys(data).length) {
      await col.updateOne({ _id: id }, update);
    }
    return getDoc(collection, id);
  }

  if (Object.keys(update).length === 0) return getDoc(collection, id);
  await col.updateOne({ _id: id }, update, { upsert: true });
  return getDoc(collection, id);
};

export const deleteDoc = async (collection: string, id: string) => {
  await appCollection(collection).deleteOne({ _id: id });
};

const mergeCompare = (
  filter: Filter<AppDoc>,
  field: string,
  op: "$gt" | "$gte" | "$lt" | "$lte" | "$ne",
  value: unknown
) => {
  const current = filter[field];
  if (current && typeof current === "object" && !Array.isArray(current)) {
    filter[field] = { ...current, [op]: value };
    return;
  }
  filter[field] = { [op]: value };
};

const mongoField = (field: string) => (field === "id" ? "_id" : field);

const mongoFilter = (request: QueryRequest): Filter<AppDoc> => {
  const filter: Filter<AppDoc> = {};
  for (const item of request.filters || []) {
    const field = mongoField(item.field);
    if (item.op === "==") {
      if (Array.isArray(item.value)) filter[field] = item.value;
      else filter[field] = item.value;
    } else if (item.op === "!=") mergeCompare(filter, field, "$ne", item.value);
    else if (item.op === ">") mergeCompare(filter, field, "$gt", item.value);
    else if (item.op === ">=") mergeCompare(filter, field, "$gte", item.value);
    else if (item.op === "<") mergeCompare(filter, field, "$lt", item.value);
    else if (item.op === "<=") mergeCompare(filter, field, "$lte", item.value);
    else if (item.op === "array-contains") filter[field] = item.value;
    else if (item.op === "in" && Array.isArray(item.value))
      filter[field] = { $in: item.value };
  }
  return filter;
};

const startAfterFilter = (request: QueryRequest): Filter<AppDoc> | undefined => {
  if (!request.startAfter || !request.orderBy || request.orderBy.length === 0) return;
  const firstOrder = request.orderBy[0];
  const firstValue = request.startAfter[0];
  if (firstValue === undefined) return;

  if (firstOrder.direction === "desc") {
    return {
      $or: [
        { [firstOrder.field]: { $lt: firstValue } },
        {
          [firstOrder.field]: firstValue,
          _id: { $lt: String(request.startAfter[1] || "") },
        },
      ],
    };
  }

  return {
    $or: [
      { [firstOrder.field]: { $gt: firstValue } },
      {
        [firstOrder.field]: firstValue,
        _id: { $gt: String(request.startAfter[1] || "") },
      },
    ],
  };
};

export const queryDocs = async (
  request: QueryRequest
): Promise<Array<{ id: string } & DocData>> => {
  const filter = mongoFilter(request);
  const after = startAfterFilter(request);
  const combined: Filter<AppDoc> = after ? { $and: [filter, after] } : filter;

  const sort: Record<string, 1 | -1> = {};
  for (const order of request.orderBy || []) {
    if (order.direction === "desc") sort[order.field] = -1;
    else sort[order.field] = 1;
  }
  if ((request.orderBy || []).length > 0)
    sort._id = request.orderBy?.[0].direction === "desc" ? -1 : 1;

  let cursor = appCollection(request.collection).find(combined);
  if (Object.keys(sort).length > 0) cursor = cursor.sort(sort);
  if (request.limit) cursor = cursor.limit(request.limit);

  const docs = await cursor.toArray();
  return docs.map((doc) => toClientDoc(doc)).filter((doc) => doc !== null);
};

export const incrementField = async (
  collection: string,
  id: string,
  field: string,
  amount: number
) => {
  const current = await getRawDoc(collection, id);
  const value = current && typeof current[field] === "number" ? current[field] : 0;
  await setDocFields(collection, id, { [field]: value + amount });
};

export const setDocFields = async (
  collection: string,
  id: string,
  data: DocData
) => {
  await appCollection(collection).updateOne(
    { _id: id },
    { $set: data },
    { upsert: true }
  );
};
