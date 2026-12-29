import { collection, getDocs, query, where } from "../../../db/firestore";
import { db } from "../../../config/db_init";

import type { Dispatch, SetStateAction } from "react";
import type { IsMounted } from "../../../types";

export const createShareLink = (secondUID?: string) => {
  let link = "https://www.ventwithstrangers.com?referral=" + secondUID;
  if (process.env.NODE_ENV === "development")
    link = "http://localhost:3000?referral=" + secondUID;

  return link;
};

export const getSecondUID = async (
  isMounted: IsMounted,
  setSecondUID: Dispatch<SetStateAction<string | undefined>>,
  uid: string
) => {
  const snapshot = await getDocs(
    query(collection(db, "invite_uid"), where("primary_uid", "==", uid))
  );

  if (snapshot.docs && snapshot.docs.length > 0) {
    const doc = snapshot.docs[0];
    if (isMounted()) setSecondUID(doc.id);
  }
};
