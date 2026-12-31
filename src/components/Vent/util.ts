import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  startAfter,
  Timestamp,
  where,
} from "../../db/firestore";
import { db } from "../../config/db_init";
import { message } from "../../antdMessage";

import { trackEvent } from "../../analytics";
import { ventPath } from "../../seo/slug";
import {
  chatHref,
  getEndAtValueTimestamp,
  getEndAtValueTimestampAsc,
  selectPlaceholder,
  userSignUpProgress,
} from "../../util";
import type { User } from "../../auth";
import type { NavigateFunction } from "react-router-dom";
import type { Dispatch, SetStateAction } from "react";
import type { Comment, IsMounted, UserBasicInfo, Vent } from "../../types";

export const commentVent = async (
  commentString: string,
  user: User,
  ventID: string
) => {
  await addDoc(collection(db, "comments"), {
    like_counter: 0,
    server_timestamp: Timestamp.now().toMillis(),
    text: commentString,
    userID: user.uid,
    ventID,
  });
  trackEvent("comment_vent");
};

export const deleteVent = async (
  navigate: NavigateFunction,
  ventID: string
) => {
  await deleteDoc(doc(db, "vents", ventID));
  trackEvent("delete_vent");
  message.success("Vent deleted!");
  navigate("/");
};

export const findPossibleUsersToTag = async (
  currentTypingWord: string,
  ventID?: string,
  callback?: (users: { display?: string; id: string }[]) => void
) => {
  if (currentTypingWord) {
    const snapshot = await getDocs(
      query(
        collection(db, "users_display_name"),
        where("displayName", ">=", currentTypingWord),
        where("displayName", "<=", currentTypingWord + "\uf8ff"),
        limit(10)
      )
    );
    let users: { display?: string; id: string }[] | undefined;

    if (snapshot && snapshot.docs && snapshot.docs.length > 0)
      users = snapshot.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
        display: doc.data().displayName,
        doc,
      }));

    if (users && callback) callback(users);
  }
};

export const getVent = async (
  setVent: (vent: Vent | null) => void,
  ventID: string
) => {
  const ventDoc = await getDoc(doc(db, "vents", ventID));

  if (!ventDoc.exists()) return setVent(null);
  const newVent = ventDoc.data();

  setVent({
    id: ventDoc.id,
    ...newVent,
  });
};

export const listenToVent = (
  ventID: string,
  onVent: (vent: Vent | null) => void
) => {
  return onSnapshot(doc(db, "vents", ventID), (ventDoc) => {
    if (!ventDoc.exists()) {
      onVent(null);
      return;
    }
    onVent({
      id: ventDoc.id,
      ...ventDoc.data(),
    });
  });
};

export const getVentDescription = (previewMode: boolean | undefined, vent: Vent) => {
  let description = vent.description || "";
  if (previewMode && description.length > 240)
    description = description.slice(0, 240) + "... Read More";
  return description;
};

export const getVentFullLink = (vent: Vent) => {
  return "https://www.ventwithstrangers.com" + getVentPartialLink(vent);
};

export const getVentPartialLink = (vent: Vent) => {
  return ventPath(vent.id || "", vent.title);
};

export const newVentCommentListener = (
  isMounted: IsMounted,
  setComments: Dispatch<SetStateAction<Comment[] | undefined>>,
  ventID: string,
  first = true
) => {
  const unsubscribe = onSnapshot(
    query(
      collection(db, "comments"),
      where("ventID", "==", ventID),
      where("server_timestamp", ">=", Timestamp.now().toMillis()),
      orderBy("server_timestamp", "desc"),
      limit(1)
    ),
    (querySnapshot) => {
      if (first) first = false;
      if (querySnapshot.docs && querySnapshot.docs[0]) {
        if (querySnapshot.docChanges()[0]?.type === "added") {
          if (isMounted()) {
            const nextComment = {
              ...querySnapshot.docs[0].data(),
              id: querySnapshot.docs[0].id,
              doc: querySnapshot.docs[0],
              useToPaginate: false,
            };
            setComments((oldComments) => {
              if (!oldComments) return oldComments;
              if (oldComments.some((comment) => comment.id === nextComment.id))
                return oldComments;
              return [...oldComments, nextComment];
            });
          }
        }
      }
    }
  );

  return unsubscribe;
};

export const getVentComments = async (
  activeSort: string,
  comments: Comment[] | undefined,
  isMounted: boolean | IsMounted,
  setCanLoadMoreComments: Dispatch<SetStateAction<boolean>>,
  setComments: Dispatch<SetStateAction<Comment[] | undefined>>,
  useOldComments: boolean,
  ventID: string
) => {
  let snapshot: Awaited<ReturnType<typeof getDocs>> | undefined;
  if (activeSort === "First") {
    snapshot = await getDocs(
      query(
        collection(db, "comments"),
        where("ventID", "==", ventID),
        orderBy("server_timestamp"),
        startAfter(getEndAtValueTimestampAsc(comments)),
        limit(10)
      )
    );
  } else if (activeSort === "Best") {
    snapshot = await getDocs(
      query(
        collection(db, "comments"),
        where("ventID", "==", ventID),
        orderBy("like_counter", "desc"),
        startAfter(getEndAtValueTimestamp(comments)),
        limit(10)
      )
    );
  } else if (activeSort === "Last") {
    snapshot = await getDocs(
      query(
        collection(db, "comments"),
        where("ventID", "==", ventID),
        orderBy("server_timestamp", "desc"),
        startAfter(getEndAtValueTimestamp(comments)),
        limit(10)
      )
    );
  }

  if (snapshot?.docs && snapshot.docs.length > 0) {
    let newComments: Comment[] = [];
    snapshot.docs.forEach((doc) => {
      if (comments && comments.find((comment) => comment.id === doc.id)) return;
      newComments.push({
        id: doc.id,
        doc,
        useToPaginate: true,
        comment: doc.get("comment"),
        is_anonymous: doc.get("is_anonymous"),
        is_mine: doc.get("is_mine"),
        last_updated: doc.get("last_updated"),
        like_counter: doc.get("like_counter"),
        server_timestamp: doc.get("server_timestamp"),
        text: doc.get("text"),
        userID: doc.get("userID"),
        ventID: doc.get("ventID"),
      });
    });

    if (newComments.length < 10) setCanLoadMoreComments(false);
    else setCanLoadMoreComments(true);

    if (isMounted)
      setComments((oldComments) => {
        if (oldComments && useOldComments) {
          let returnComments = [...oldComments, ...newComments];

          if (activeSort === "First" || activeSort === "first") {
            returnComments.sort((a, b) => {
              if ((a.server_timestamp || 0) < (b.server_timestamp || 0)) return -1;
              if ((a.server_timestamp || 0) > (b.server_timestamp || 0)) return 1;
              return 0;
            });
          } else if (activeSort === "Best" || activeSort === "best") {
            returnComments.sort((a, b) => {
              if ((a.like_counter || 0) < (b.like_counter || 0)) return 1;
              if ((a.like_counter || 0) > (b.like_counter || 0)) return -1;

              if ((a.server_timestamp || 0) < (b.server_timestamp || 0)) return -1;
              if ((a.server_timestamp || 0) > (b.server_timestamp || 0)) return 1;
              return 0;
            });
          } else if (activeSort === "Last" || activeSort === "last") {
            returnComments.sort((a, b) => {
              if ((a.server_timestamp || 0) < (b.server_timestamp || 0)) return 1;
              if ((a.server_timestamp || 0) > (b.server_timestamp || 0)) return -1;
              return 0;
            });
          }

          return returnComments;
        } else return newComments;
      });
  } else if (isMounted) {
    setCanLoadMoreComments(false);
    if (!useOldComments) setComments([]);
  }
};

export const ventHasLiked = async (
  setHasLiked: Dispatch<SetStateAction<boolean>>,
  userID: string,
  ventID: string
) => {
  const ventHasLikedDoc = await getDoc(
    doc(db, "vent_likes", ventID + "|||" + userID)
  );

  if (!ventHasLikedDoc.exists()) return;
  const value = ventHasLikedDoc.data()?.liked;

  setHasLiked(Boolean(value));
};

export const likeOrUnlikeVent = async (
  hasLiked: boolean,
  setHasLiked: Dispatch<SetStateAction<boolean>>,
  user: User,
  vent: Vent
) => {
  setHasLiked(!hasLiked);

  await setDoc(doc(db, "vent_likes", vent.id + "|||" + user.uid), {
    liked: !hasLiked,
    userID: user.uid,
    ventID: vent.id,
  });
  if (hasLiked) trackEvent("unlike_vent");
  else trackEvent("like_vent");
};

export const reportVent = async (
  option: number,
  userID: string,
  ventID: string
) => {
  await setDoc(doc(db, "vent_reports", ventID + "|||" + userID), {
    option,
    userID,
    ventID,
  });

  trackEvent("report_vent");
  message.success("Report successful");
};

export const tagUser = (
  callback:
    | ((value: {
        commentString: string;
        possibleUsersToTag: undefined;
        taggedUsers: { display: string; id: string }[];
      }) => void)
    | undefined,
  commentString: string,
  currentTypingIndex: number,
  taggedUsers: { display: string; id: string }[],
  user: { _id: string }
) => {
  if (!callback || !commentString || !currentTypingIndex || !user) return;

  const taggedUser = {
    display: user._id,
    id: user._id,
  };

  taggedUsers.push(taggedUser);

  return callback({
    commentString,
    possibleUsersToTag: undefined,
    taggedUsers,
  });
};

export const startConversation = async (
  navigate: NavigateFunction,
  user: User,
  ventUserID?: string
) => {
  const userInteractionIssues = userSignUpProgress(user);
  if (userInteractionIssues) return false;

  trackEvent("start_conversation");

  const sortedMemberIDs = [user.uid, ventUserID].sort();
  const conversationQuerySnapshot = await getDocs(
    query(
      collection(db, "conversations"),
      where("members", "==", sortedMemberIDs)
    )
  );

  const goToPage = (conversationID: string) => {
    navigate(chatHref(conversationID));
  };

  let found: string | undefined;
  for (let index in conversationQuerySnapshot.docs) {
    if (!conversationQuerySnapshot.docs[index].data().is_group)
      found = conversationQuerySnapshot.docs[index].id;
  }

  if (found) {
    goToPage(found);
  } else {
    let tempHasSeenObject: Record<string, boolean> = {};
    for (let index in sortedMemberIDs) {
      const memberID = sortedMemberIDs[index];
      if (memberID) tempHasSeenObject[memberID] = false;
    }

    const conversationDocNew = await addDoc(collection(db, "conversations"), {
      last_updated: Timestamp.now().toMillis(),
      members: sortedMemberIDs,
      server_timestamp: Timestamp.now().toMillis(),
      ...tempHasSeenObject,
    });
    goToPage(conversationDocNew.id);
  }
};

export const selectCommentPlaceholder = () => {
  const commentPlaceholdersArray = [
    "Write a comment",
    "Say something kind",
    "They are listening. Be gentle.",
    "Leave a little support",
    "What would you want to hear?",
  ];

  return selectPlaceholder(commentPlaceholdersArray);
};
