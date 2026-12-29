import { getDocs, collection, orderBy, query, where } from "../../../db/firestore";
import { db } from "../../../config/db_init";
import dayjs from "dayjs";
import type { Dispatch, SetStateAction } from "react";
import type { IsMounted, Quote } from "../../../types";

export const getQuotes = async (
  isMounted: IsMounted,
  setQuotes: Dispatch<SetStateAction<Quote[]>>
) => {
  const snapshot = await getDocs(
    query(
      collection(db, "quotes"),
      where("is_featured", "==", true),
      where("server_timestamp", ">", dayjs().subtract(30, "day").valueOf()),
      orderBy("server_timestamp", "desc")
    )
  );

  if (isMounted())
    setQuotes(
      snapshot.docs.map((doc) => {
        return { id: doc.id, doc, ...doc.data() };
      })
    );
};
