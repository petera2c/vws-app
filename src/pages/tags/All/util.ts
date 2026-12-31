import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
} from "../../../db/firestore";
import { db } from "../../../config/db_init";

import { appendUniqueById, getEndAtValueTimestamp } from "../../../util";
import type { Dispatch, SetStateAction } from "react";
import type { IsMounted, VentTag } from "../../../types";

export const getTags = async (
  isMounted: IsMounted,
  setTags: Dispatch<SetStateAction<VentTag[] | undefined>>,
  tags?: VentTag[]
) => {
  let startAt = getEndAtValueTimestamp(tags);

  const tagsSnapshot = await getDocs(
    query(
      collection(db, "vent_tags"),
      orderBy("display"),
      startAfter(startAt),
      limit(20)
    )
  );

  if (!isMounted()) return;

  let newTags: VentTag[] = [];

  for (let index in tagsSnapshot.docs) {
    newTags.push({
      id: tagsSnapshot.docs[index].id,
      doc: tagsSnapshot.docs[index],
      ...tagsSnapshot.docs[index].data(),
    });
  }

  if (tags && tags.length > 0)
    return setTags((oldTags) => {
      if (oldTags && oldTags.length > 0)
        return appendUniqueById(oldTags, newTags);
      else return newTags;
    });
  else return setTags(newTags);
};
