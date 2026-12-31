import { collection, getDocs, limit, query, where } from "../../db/firestore";
import { db } from "../../config/db_init";
import type { Dispatch, SetStateAction } from "react";
import type { UserBasicInfo, Vent } from "../../types";

export const searchUsers = async (
  search: string,
  setUsers: Dispatch<SetStateAction<UserBasicInfo[] | undefined>>
) => {
  const queries = [search];
  const capitolizedSearch = search.charAt(0).toUpperCase() + search.slice(1);
  if (capitolizedSearch !== search) queries.push(capitolizedSearch);

  const users: UserBasicInfo[] = [];
  const seen: Record<string, boolean> = {};

  for (let index in queries) {
    const snapshot = await getDocs(
      query(
        collection(db, "users_display_name"),
        where("displayName", ">=", queries[index]),
        where("displayName", "<=", queries[index] + "\uf8ff"),
        limit(5)
      )
    );

    for (let docIndex in snapshot.docs) {
      const userDoc = snapshot.docs[docIndex];
      if (!seen[userDoc.id]) {
        seen[userDoc.id] = true;
        users.push({
          ...userDoc.data(),
          objectID: userDoc.id,
        });
      }
    }
  }

  setUsers(users.slice(0, 5));
};

export const searchVents = async (
  search: string,
  setVents: Dispatch<SetStateAction<Vent[] | undefined>>
) => {
  const snapshot = await getDocs(
    query(
      collection(db, "vents"),
      where("title", ">=", search),
      where("title", "<=", search + "\uf8ff"),
      limit(10)
    )
  );
  let vents: Vent[] | undefined;

  if (snapshot && snapshot.docs && snapshot.docs.length > 0)
    vents = snapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    }));

  setVents(vents || []);
};
