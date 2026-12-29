import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  where,
} from "../../../db/firestore";

import { db } from "../../../config/db_init";

import { getEndAtValueTimestamp } from "../../../util";
import type { Dispatch, SetStateAction } from "react";
import type { IsMounted, Vent } from "../../../types";

export const getTagVents = async (
  isMounted: IsMounted,
  setCanLoadMoreVents: Dispatch<SetStateAction<boolean>>,
  setVents: Dispatch<SetStateAction<Vent[]>>,
  tagID: string,
  vents?: Vent[]
) => {
  let startAt = getEndAtValueTimestamp(vents);

  const ventsSnapshot = await getDocs(
    query(
      collection(db, "vents"),
      where("new_tags", "array-contains", tagID),
      orderBy("server_timestamp", "desc"),
      startAfter(startAt),
      limit(10)
    )
  );

  if (!isMounted()) return;

  let newVents: Vent[] = [];

  for (let index in ventsSnapshot.docs) {
    newVents.push({
      id: ventsSnapshot.docs[index].id,
      doc: ventsSnapshot.docs[index],
      ...ventsSnapshot.docs[index].data(),
    });
  }

  if (newVents.length < 10) setCanLoadMoreVents(false);
  else setCanLoadMoreVents(true);

  if (vents)
    return setVents((oldVents) => {
      if (oldVents) return [...oldVents, ...newVents];
      else return newVents;
    });
  else return setVents(newVents);
};
