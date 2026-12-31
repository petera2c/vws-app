import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  newDocId,
  setDoc,
  startAfter,
  Timestamp,
  updateDoc,
  where,
} from "../../db/firestore";
import { db } from "../../config/db_init";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { message } from "../../antdMessage";

import { trackEvent } from "../../analytics";
import {
  appendUniqueById,
  getEndAtValueTimestamp,
  selectPlaceholder,
} from "../../util";
import type { User } from "../../auth";
import type { Dispatch, SetStateAction } from "react";
import type { IsMounted, Quote } from "../../types";

dayjs.extend(utc);

export const deleteQuote = async (
  quoteID: string,
  setCanUserCreateQuote: Dispatch<SetStateAction<boolean>>,
  setQuoteID: Dispatch<SetStateAction<string | null>>,
  setQuotes?: Dispatch<SetStateAction<Quote[] | undefined>>
) => {
  if (setQuotes)
    setQuotes((quotes) => {
      if (!quotes) return quotes;
      const quoteIndex = quotes.findIndex((comment) => comment.id === quoteID);
      if (quoteIndex === -1) return quotes;
      quotes.splice(quoteIndex, 1);
      return [...quotes];
    });
  setCanUserCreateQuote(true);
  setQuoteID(null);

  await deleteDoc(doc(db, "quotes", quoteID));
  trackEvent("delete_quote");
  message.success("Quote deleted!");
};

export const getCanUserCreateQuote = async (
  isMounted: IsMounted,
  setCanUserCreateQuote: Dispatch<SetStateAction<boolean>>,
  userID: string
) => {
  const thisMonthFormattedDate = dayjs(Timestamp.now().toMillis())
    .utcOffset(0)
    .format("MM-YYYY");

  const userQuotesThisMonthSnapshot = await getDocs(
    query(
      collection(db, "quotes"),
      where("formatted_date", "==", thisMonthFormattedDate),
      where("userID", "==", userID),
      limit(1)
    )
  );

  if (
    userQuotesThisMonthSnapshot.docs &&
    userQuotesThisMonthSnapshot.docs.length > 0 &&
    isMounted()
  )
    setCanUserCreateQuote(false);
  else if (isMounted()) setCanUserCreateQuote(true);
};

export const getHasUserLikedQuote = async (
  quoteID: string,
  setHasLiked: Dispatch<SetStateAction<boolean>>,
  userID: string
) => {
  const quoteHasLikedDoc = await getDoc(
    doc(db, "quote_likes", quoteID + "|||" + userID)
  );

  if (!quoteHasLikedDoc.exists()) {
    setHasLiked(false);
    return;
  }
  const value = quoteHasLikedDoc.data()?.liked;

  setHasLiked(Boolean(value));
};

export const getQuote = async (quoteID: string) => {
  const snapshot = await getDoc(doc(db, "quotes", quoteID));
  if (!snapshot.exists()) return null;
  return {
    id: snapshot.id,
    ...snapshot.data(),
  };
};

export const listenToQuote = (
  quoteID: string,
  onQuote: (quote: Quote) => void
) => {
  return onSnapshot(doc(db, "quotes", quoteID), (quoteDoc) => {
    if (!quoteDoc.exists()) return;
    onQuote({
      id: quoteDoc.id,
      doc: quoteDoc,
      ...quoteDoc.data(),
    });
  });
};

export const getQuotes = async (
  isMounted: IsMounted,
  quotes: Quote[] | undefined,
  setCanLoadMoreQuotes: Dispatch<SetStateAction<boolean>>,
  setQuotes: Dispatch<SetStateAction<Quote[] | undefined>>
) => {
  let startAt = getEndAtValueTimestamp(quotes);
  const thisMonthFormattedDate = dayjs().utcOffset(0).format("MM-YYYY");

  try {
    const quotesSnapshot = await getDocs(
      query(
        collection(db, "quotes"),
        where("formatted_date", "==", thisMonthFormattedDate),
        orderBy("like_counter", "desc"),
        startAfter(startAt),
        limit(10)
      )
    );

    if (!isMounted()) return;

    let newQuotes: Quote[] = [];

    if (quotesSnapshot.docs && quotesSnapshot.docs.length > 0) {
      for (let index in quotesSnapshot.docs) {
        const quoteDoc = quotesSnapshot.docs[index];
        newQuotes.push({
          id: quoteDoc.id,
          doc: quoteDoc,
          ...quoteDoc.data(),
        });
      }

      if (newQuotes.length < 10) setCanLoadMoreQuotes(false);
      else setCanLoadMoreQuotes(true);
      if (quotes && quotes.length > 0) {
        return setQuotes((oldQuotes) => {
          if (oldQuotes && oldQuotes.length > 0)
            return appendUniqueById(oldQuotes, newQuotes);
          else return newQuotes;
        });
      } else return setQuotes(newQuotes);
    } else {
      setCanLoadMoreQuotes(false);
      if (!quotes || quotes.length === 0) setQuotes([]);
    }
  } catch {
    if (isMounted()) {
      setCanLoadMoreQuotes(false);
      if (!quotes || quotes.length === 0) setQuotes([]);
    }
  }
};

export const likeOrUnlikeQuote = async (
  hasLiked: boolean | undefined,
  quote: Quote,
  user?: User | null
) => {
  if (!user)
    return message.error(
      "You must sign in or register an account to support a comment!"
    );

  await setDoc(doc(db, "quote_likes", quote.id + "|||" + user.uid), {
    liked: !hasLiked,
    quoteID: quote.id,
    userID: user.uid,
  });
  if (hasLiked) trackEvent("unlike_quote");
  else trackEvent("like_quote");
};

export const reportQuote = (
  option: number,
  quoteID: string,
  userID: string
) => {
  setDoc(doc(db, "quote_reports", quoteID + "|||" + userID), {
    option,
    quoteID,
    userID,
  });

  trackEvent("report_quote");
  message.success("Report successful");
};

export const saveQuote = async (
  canUserCreateQuote: boolean,
  isMounted: IsMounted,
  quote: string,
  quoteID: string | null | undefined,
  setCanUserCreateQuote: Dispatch<SetStateAction<boolean>>,
  setMyQuote: Dispatch<SetStateAction<string>>,
  setQuotes: Dispatch<SetStateAction<Quote[] | undefined>>,
  userID: string
) => {
  if (quote.length > 150)
    return message.error(
      "Your quote has too many characters. There is a max of 150 characters."
    );
  if (quoteID) {
    if (isMounted()) {
      setQuotes((oldQuotes) => {
        if (!oldQuotes) return oldQuotes;
        const quoteIndex = oldQuotes.findIndex((quote) => quote.id === quoteID);
        if (quoteIndex === -1) return oldQuotes;
        oldQuotes[quoteIndex].value = quote;
        return [...oldQuotes];
      });
      setMyQuote("");
    }
    await updateDoc(doc(db, "quotes", quoteID), { userID, value: quote });
    trackEvent("edit_quote");
    message.success("Updated successfully!");
  } else if (canUserCreateQuote) {
    const newQuoteID = newDocId();
    if (isMounted()) {
      setQuotes((oldQuotes) => [
        {
          id: newQuoteID,
          userID,
          value: quote,
          like_counter: 0,
        },
        ...(oldQuotes || []),
      ]);
      setCanUserCreateQuote(false);
      setMyQuote("");
    }
    await setDoc(doc(db, "quotes", newQuoteID), {
      userID,
      value: quote,
    });
    trackEvent("save_quote");
    message.success("Quote saved!");
  } else {
    message.error("You can only create one quote per month");
  }
};

export const selectQuotePlaceholder = () => {
  const quotePlaceholdersArray = [
    "Change someone's day",
    "Write a line someone needs to hear",
    "Share a little hope",
    "What words would help a stranger?",
  ];

  return selectPlaceholder(quotePlaceholdersArray);
};
