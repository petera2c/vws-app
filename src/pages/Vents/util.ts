import {
  collection,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  startAfter,
  where,
} from "firebase/firestore";
import {
  endAt,
  get,
  limitToLast,
  orderByChild,
  query as query2,
  ref,
} from "firebase/database";
import { db, db2 } from "../../config/db_init";
import { getEndAtValueTimestamp } from "../../util";
import type { User } from "firebase/auth";
import type { Dispatch, SetStateAction } from "react";
import type { IsMounted, Vent } from "../../types";
import type { DataSnapshot } from "firebase/database";
import type { QuerySnapshot, DocumentData } from "firebase/firestore";

export const getVents = async (
  isMounted: IsMounted,
  setCanLoadMore: Dispatch<SetStateAction<boolean>>,
  setVents: Dispatch<SetStateAction<Vent[]>>,
  user: User | undefined,
  vents: Vent[] | undefined,
  whatPage: string
) => {
  let startAt = getEndAtValueTimestamp(vents);

  let snapshot: QuerySnapshot<DocumentData> | { docs: QuerySnapshot<DocumentData>["docs"] } | undefined;
  let snapshotRTDB: DataSnapshot | undefined;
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
  } else {
    let trending_option = "trending_score_day";
    if (whatPage === "trending-week") trending_option = "trending_score_week";
    if (whatPage === "trending-month") trending_option = "trending_score_month";

    snapshot = await getDocs(
      query(
        collection(db, "vents"),
        orderBy(trending_option, "desc"),
        startAfter(startAt),
        limit(10)
      )
    );

    if ((!snapshot.docs || snapshot.docs.length === 0) && !vents) {
      snapshot = await getTrendingFallback(whatPage);
    }
  }
  if (!isMounted()) return;

  if (snapshot && snapshot.docs && snapshot.docs.length > 0) {
    let newVents = snapshot.docs.map((doc) => ({
      doc,
      id: doc.id,
      ...doc.data(),
    }));

    if (newVents.length < 9) setCanLoadMore(false);
    if (vents) {
      return setVents((oldVents) => {
        if (oldVents) return [...oldVents, ...newVents];
        else return newVents;
      });
    } else {
      return setVents(newVents);
    }
  } else if (snapshotRTDB && snapshotRTDB.val()) {
    let newVents: Vent[] = [];

    snapshotRTDB.forEach((data) => {
      newVents.unshift({
        id: data.key,
        server_timestamp: data.val().server_timestamp,
      });
    });

    if (vents && vents.length > 0) {
      newVents.shift();
    }

    if (isMounted()) {
      if (newVents.length < 10) setCanLoadMore(false);

      if (vents) {
        return setVents((oldVents) => {
          if (oldVents) return [...oldVents, ...newVents];
          else return newVents;
        });
      } else {
        return setVents(newVents);
      }
    }
  } else return setCanLoadMore(false);
};

const getTrendingWindowMs = (whatPage: string) => {
  if (whatPage === "trending-week") return 7 * 24 * 60 * 60 * 1000;
  if (whatPage === "trending-month") return 30 * 24 * 60 * 60 * 1000;
  return 24 * 60 * 60 * 1000;
};

const getTrendingFallback = async (whatPage: string) => {
  const snapshot = await getDocs(
    query(
      collection(db, "vents"),
      where("server_timestamp", ">=", Date.now() - getTrendingWindowMs(whatPage)),
      orderBy("server_timestamp", "desc"),
      limit(30)
    )
  );

  const docs = [...snapshot.docs].sort((a, b) => {
    const aScore = (a.data().like_counter || 0) + (a.data().comment_counter || 0);
    const bScore = (b.data().like_counter || 0) + (b.data().comment_counter || 0);
    if (bScore !== aScore) return bScore - aScore;
    return (b.data().server_timestamp || 0) - (a.data().server_timestamp || 0);
  });

  return { docs: docs.slice(0, 10) };
};

export const getWhatPage = (pathname: string) => {
  if (pathname === "/") return "recent";
  else if (pathname === "/my-feed") return "my-feed";
  else if (pathname === "/recent") return "recent";
  else if (pathname === "/trending") return "trending";
  else if (pathname === "/trending/this-week") return "trending-week";
  else if (pathname === "/trending/this-month") return "trending-month";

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
          querySnapshot.docChanges()[0].type === "added" ||
          querySnapshot.docChanges()[0].type === "removed"
        ) {
          if (isMounted())
            setWaitingVents((vents) => [
              ...vents,
              {
                doc: querySnapshot.docs[0],
                id: querySnapshot.docs[0].id,
                ...querySnapshot.docs[0].data(),
              },
            ]);
        }
      }
    }
  );

  return unsubscribe;
};
