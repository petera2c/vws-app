import {
  collection,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  startAfter,
} from "../../db/firestore";
import {
  endAt,
  get,
  limitToLast,
  orderByChild,
  query as query2,
  ref,
} from "../../db/database";
import { db, db2 } from "../../config/db_init";
import { appendUniqueById, getEndAtValueTimestamp } from "../../util";
import type { User } from "../../auth";
import type { Dispatch, SetStateAction } from "react";
import type { IsMounted, Vent } from "../../types";
import type { DocumentSnapshot } from "../../db/firestore";

export const getVents = async (
  isMounted: IsMounted,
  setCanLoadMore: Dispatch<SetStateAction<boolean>>,
  setVents: Dispatch<SetStateAction<Vent[] | undefined>>,
  user: User | undefined,
  vents: Vent[] | undefined,
  whatPage: string
) => {
  let startAt = getEndAtValueTimestamp(vents);

  let snapshot: { docs: DocumentSnapshot[] } | undefined;
  let snapshotRTDB: Awaited<ReturnType<typeof get>> | undefined;
  if (whatPage === "recent") {
    snapshot = await getDocs(
      query(
        collection(db, "vents"),
        orderBy("server_timestamp", "desc"),
        startAfter(startAt),
        limit(10)
      )
    );
  } else if (whatPage === "my-feed" && user) {
    if (vents && vents.length > 0) {
      snapshotRTDB = await get(
        query2(
          ref(db2, "feed/" + user.uid),
          endAt(
            vents[vents.length - 1].server_timestamp,
            vents[vents.length - 1].id
          ),
          limitToLast(10),
          orderByChild("server_timestamp")
        )
      );
    } else
      snapshotRTDB = await get(
        query2(
          ref(db2, "feed/" + user.uid),
          limitToLast(10),
          orderByChild("server_timestamp")
        )
      );
  }
  if (!isMounted()) return;

  if (snapshot && snapshot.docs && snapshot.docs.length > 0) {
    let newVents = snapshot.docs.map((doc) => ({
      doc,
      id: doc.id,
      ...doc.data(),
    }));

    if (newVents.length < 9) setCanLoadMore(false);
    if (vents && vents.length > 0) {
      return setVents((oldVents) => {
        if (oldVents && oldVents.length > 0)
          return appendUniqueById(oldVents, newVents);
        else return newVents;
      });
    } else {
      return setVents(newVents);
    }
  } else if (snapshotRTDB && snapshotRTDB.val()) {
    let newVents: Vent[] = [];

    snapshotRTDB.forEach((data) => {
      const value = data.val();
      let serverTimestamp: number | undefined;
      if (value && typeof value === "object" && "server_timestamp" in value) {
        const stamp = (value as { server_timestamp?: unknown }).server_timestamp;
        if (typeof stamp === "number") serverTimestamp = stamp;
      }
      newVents.unshift({
        id: data.key || undefined,
        server_timestamp: serverTimestamp,
      });
    });

    if (vents && vents.length > 0) {
      newVents.shift();
    }

    if (isMounted()) {
      if (newVents.length < 10) setCanLoadMore(false);

      if (vents && vents.length > 0) {
        return setVents((oldVents) => {
          if (oldVents && oldVents.length > 0)
            return appendUniqueById(oldVents, newVents);
          else return newVents;
        });
      } else {
        return setVents(newVents);
      }
    }
  } else {
    setCanLoadMore(false);
    if (!vents || vents.length === 0) setVents([]);
  }
};

export const getWhatPage = (pathname: string) => {
  if (pathname === "/") return "recent";
  else if (pathname === "/my-feed") return "my-feed";
  else if (pathname === "/recent") return "recent";

  return "";
};

export const newVentListener = (
  isMounted: IsMounted,
  setWaitingVents: Dispatch<SetStateAction<Vent[]>>,
  whatPage: string,
  first = true
) => {
  if (whatPage !== "recent") return;

  const unsubscribe = onSnapshot(
    query(
      collection(db, "vents"),
      orderBy("server_timestamp", "desc"),
      limit(1)
    ),
    (querySnapshot) => {
      if (first) {
        first = false;
      } else if (querySnapshot.docs && querySnapshot.docs[0]) {
        if (
          querySnapshot.docChanges()[0]?.type === "added" ||
          querySnapshot.docChanges()[0]?.type === "removed"
        ) {
          if (isMounted())
            setWaitingVents((vents) =>
              appendUniqueById(vents, [
                {
                  doc: querySnapshot.docs[0],
                  id: querySnapshot.docs[0].id,
                  ...querySnapshot.docs[0].data(),
                },
              ])
            );
        }
      }
    }
  );

  return unsubscribe;
};
