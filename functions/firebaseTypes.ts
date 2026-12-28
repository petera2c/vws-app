import type {
  DocumentReference,
  DocumentSnapshot,
  QueryDocumentSnapshot,
  Transaction,
} from "firebase-admin/firestore";
import type { DataSnapshot } from "firebase-admin/database";
import type { UserRecord } from "firebase-admin/auth";
import type { Change, EventContext } from "firebase-functions/v1";
import type { Request, Response } from "express";

export type FirestoreChange = Change<DocumentSnapshot>;
export type DatabaseChange = Change<DataSnapshot>;
export type {
  DataSnapshot,
  DocumentReference,
  DocumentSnapshot,
  EventContext,
  QueryDocumentSnapshot,
  Request,
  Response,
  Transaction,
  UserRecord,
};
