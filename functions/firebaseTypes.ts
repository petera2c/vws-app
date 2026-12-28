import type {
  DocumentReference,
  DocumentSnapshot,
  QueryDocumentSnapshot,
  Transaction,
} from "firebase-admin/firestore";
import type { DataSnapshot } from "firebase-admin/database";
import type { ListUsersResult, UserRecord } from "firebase-admin/auth";
import type { Change, EventContext } from "firebase-functions/v1";
import type { NextFunction, Request, Response } from "express";
import type { AWSError, S3 } from "aws-sdk";

export type FirestoreChange = Change<DocumentSnapshot>;
export type DatabaseChange = Change<DataSnapshot>;
export type {
  AWSError,
  DataSnapshot,
  DocumentReference,
  DocumentSnapshot,
  EventContext,
  ListUsersResult,
  NextFunction,
  QueryDocumentSnapshot,
  Request,
  Response,
  S3,
  Transaction,
  UserRecord,
};
