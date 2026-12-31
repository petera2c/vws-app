import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  Timestamp,
  updateDoc,
  where,
} from "../../db/firestore";

import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { db } from "../../config/db_init";

import { message } from "../../antdMessage";

import { trackEvent } from "../../analytics";
import { calculateKarma, selectPlaceholder, userSignUpProgress } from "../../util";
import type { User } from "../../auth";
import type { Dayjs } from "dayjs";
import type { Dispatch, SetStateAction } from "react";
import type {
  Quote,
  StarterModalState,
  UserBasicInfo,
  Vent,
  VentTag,
} from "../../types";

dayjs.extend(utc);

const TITLE_LENGTH_MINIMUM = 0;
const TITLE_LENGTH_MAXIMUM = 100;

export const checks = (
  isUserKarmaSufficient: boolean,
  setStarterModal: Dispatch<SetStateAction<StarterModalState>>,
  user: User | undefined,
  userBasicInfo: UserBasicInfo,
  ventID: string | undefined,
  userVentTimeOut: Dayjs | number | false | undefined
) => {
  if (userVentTimeOut && !ventID) {
    return () => message.error("You need to wait to vent again");
  }

  const userInteractionIssues = userSignUpProgress(user, true);

  if (userInteractionIssues) {
    if (userInteractionIssues === "NSI")
      return () => setStarterModal(true);
    else return () => userSignUpProgress(user);
  }

  if (!isUserKarmaSufficient) {
    return () =>
      message.error(
        "Your karma is currently " +
          calculateKarma(userBasicInfo) +
          ". This indicates you have not been following our rules and are now forbidden to comment or post."
      );
  }

  return false;
};

export const checkVentTitle = (title: string) => {
  if (title.length > TITLE_LENGTH_MAXIMUM) {
    message.error("Title is too long!");
    return false;
  } else if (title.length < TITLE_LENGTH_MINIMUM) {
    message.error("Your title is too short!");
    return false;
  } else if (!title.trim()) {
    message.error("Your title needs more than just white space");
    return false;
  }

  return true;
};

export const getQuote = async () => {
  const lastMonthFormattedDate = dayjs(Timestamp.now().toMillis())
    .utcOffset(0)
    .subtract(1, "month")
    .format("MM-YYYY");

  const quotesSnapshot = await getDocs(
    query(
      collection(db, "quotes"),
      where("formatted_date", "==", lastMonthFormattedDate),
      orderBy("like_counter", "desc"),
      limit(1)
    )
  );

  const quoteDoc = quotesSnapshot.docs[0];
  if (!quoteDoc) return;

  const quoteData = quoteDoc.data();
  const author = quoteData.userID
    ? await getDoc(doc(db, "users_display_name", quoteData.userID))
    : undefined;

  const quote: Quote = {
    displayName: author?.data()?.displayName || "Anonymous",
    formatted_date: quoteData.formatted_date,
    id: quoteDoc.id,
    is_featured: quoteData.is_featured,
    like_counter: quoteData.like_counter,
    quote: quoteData.quote,
    server_timestamp: quoteData.server_timestamp,
    userID: quoteData.userID,
    value: quoteData.value,
  };

  return quote;
};

export const getTags = async () => {
  const snapshot = await getDocs(query(collection(db, "vent_tags")));

  return snapshot.docs.map((temp) => {
    const tag: VentTag = {
      display: temp.data().display,
      id: temp.id,
      objectID: temp.id,
      uses: temp.data().uses,
    };
    return tag;
  });
};

export const getUserVentTimeOut = async (userID: string) => {
  const userVentTimeOutDoc = await getDoc(doc(db, "user_vent_timeout", userID));

  if (!userVentTimeOutDoc.exists()) return false;

  const timeOutDate = dayjs(userVentTimeOutDoc.data().value);
  if (dayjs().diff(timeOutDate) < 0) return timeOutDate;
  return false;
};

export const getVent = async (ventID: string) => {
  const ventDoc = await getDoc(doc(db, "vents", ventID));
  const vent = ventDoc.data();
  if (!vent) return;

  const tags: VentTag[] = vent.new_tags
    ? vent.new_tags.map((tag: string) => {
        return { objectID: tag };
      })
    : [];

  return {
    description: vent.description || "",
    tags,
    title: vent.title || "",
  };
};

export const saveVent = async (
  isBirthdayPost: boolean | undefined,
  tags: VentTag[],
  ventObject: Vent,
  ventID: string | undefined,
  user: User
) => {
  if (!ventID) {
    ventObject.server_timestamp = Timestamp.now().toMillis();
    ventObject.comment_counter = 0;
    ventObject.like_counter = 0;
  }
  ventObject.userID = user.uid;
  ventObject.last_updated = Timestamp.now().toMillis();

  const tagIDs: string[] = [];
  for (const tag of tags) {
    const tagID = tag.objectID || tag.id;
    if (tagID) tagIDs.push(tagID);
  }

  ventObject.new_tags = tagIDs.sort();

  if (ventObject.new_tags && ventObject.new_tags.length >= 4) {
    message.error("You can not set more than 3 tags in a vent!");
    return;
  }

  if (isBirthdayPost) ventObject.is_birthday_post = isBirthdayPost;

  let newVentID = ventID;
  if (ventID) {
    await updateDoc(doc(db, "vents", ventID), ventObject);
    trackEvent("edit_vent");
  } else {
    const newVent = await addDoc(collection(db, "vents"), ventObject);
    newVentID = newVent.id;
    if (isBirthdayPost) trackEvent("post_vent", { birthday: true });
    else trackEvent("post_vent");
  }

  return { id: newVentID, title: ventObject.title };
};

export const selectEncouragingMessage = () => {
  const nicePlaceholdersArray = [
    "Let it all out. You are not alone.",
    "What is going on in your life?",
    "What are you working through?",
    "We are here for you.",
    "Say the thing you have been holding in.",
    "This is a safe place to be honest.",
    "What happened today?",
    "You do not have to carry this alone.",
  ];

  return selectPlaceholder(nicePlaceholdersArray);
};

export const selectVentTitlePlaceholder = () => {
  const titlePlaceholdersArray = [
    "Our community is listening",
    "Give this a few words",
    "What should we call this?",
    "A short title is enough",
  ];

  return selectPlaceholder(titlePlaceholdersArray);
};

export const updateTags = (
  setTags: Dispatch<SetStateAction<VentTag[]>>,
  tag: VentTag
) => {
  setTags((oldTags) => {
    if (
      oldTags &&
      oldTags.findIndex((oldTag) => oldTag.objectID === tag.objectID) >= 0
    ) {
      message.error("Tag is already added");
      return oldTags;
    } else {
      return [tag, ...oldTags].sort((a, b) => {
        if ((a.objectID || "") < (b.objectID || "")) return -1;
        else return 1;
      });
    }
  });
};
