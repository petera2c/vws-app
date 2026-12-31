import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from "../../db/firestore";
import { db } from "../../config/db_init";
import type { Quote } from "../../types";

export const POPULAR_QUOTE_LIKE_MINIMUM = 10;

export const getPopularQuotes = async () => {
  const snapshot = await getDocs(
    query(
      collection(db, "quotes"),
      where("like_counter", ">", POPULAR_QUOTE_LIKE_MINIMUM),
      orderBy("like_counter", "desc"),
      limit(50)
    )
  );

  const quotes: Quote[] = [];
  for (const quoteDoc of snapshot.docs) {
    const quoteData = quoteDoc.data();
    if (!quoteData?.value) continue;
    quotes.push({
      id: quoteDoc.id,
      author: quoteData.author,
      like_counter: quoteData.like_counter,
      userID: quoteData.userID,
      value: quoteData.value,
    });
  }
  return quotes;
};
