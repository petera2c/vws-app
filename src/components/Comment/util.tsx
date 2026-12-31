import React from "react";
import {
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  Timestamp,
  updateDoc,
} from "../../db/firestore";
import { db } from "../../config/db_init";
import { message } from "../../antdMessage";
import { trackEvent } from "../../analytics";
import type { User } from "../../auth";
import type { Dispatch, SetStateAction } from "react";
import type { Comment, IsMounted } from "../../types";

export const deleteComment = async (
  commentID: string,
  setComments?: Dispatch<SetStateAction<Comment[] | undefined>>
) => {
  if (setComments)
    setComments((comments) => {
      if (!comments) return comments;
      comments.splice(
        comments.findIndex((comment) => comment.id === commentID),
        1
      );
      return [...comments];
    });
  await deleteDoc(doc(db, "comments", commentID));
  trackEvent("delete_comment");
  message.success("Comment deleted!");
};

export const editComment = async (
  commentID: string,
  commentString: string,
  setComments: Dispatch<SetStateAction<Comment[] | undefined>>
) => {
  updateDoc(doc(db, "comments", commentID), {
    text: commentString,
    last_updated: Timestamp.now().toMillis(),
  });

  setComments((comments) => {
    if (!comments) return comments;
    const commentIndex = comments.findIndex(
      (comment) => comment.id === commentID
    );
    comments[commentIndex].text = commentString;
    return [...comments];
  });
  trackEvent("edit_comment");
};

export const getComment = async (commentID: string) => {
  const snapshot = await getDoc(doc(db, "comments", commentID));
  if (!snapshot.exists()) return null;
  return {
    id: snapshot.id,
    ...snapshot.data(),
  };
};

export const listenToComment = (
  commentID: string | undefined,
  isMounted: IsMounted,
  setComment: Dispatch<SetStateAction<Comment | undefined>>
) => {
  if (!commentID) return () => {};

  return onSnapshot(doc(db, "comments", commentID), (snapshot) => {
    if (!isMounted() || !snapshot.exists()) return;
    setComment((current) => ({
      ...(current || {}),
      id: snapshot.id,
      doc: snapshot,
      ...snapshot.data(),
    }));
  });
};

export const getCommentHasLiked = async (
  commentID: string,
  isMounted: IsMounted,
  setHasLiked: Dispatch<SetStateAction<boolean>>,
  userID: string
) => {
  const snapshot = await getDoc(
    doc(db, "comment_likes", commentID + "|||" + userID)
  );

  if (!snapshot || !snapshot.data()) return;
  const value = snapshot.data()?.liked;
  if (isMounted()) setHasLiked(Boolean(value));
};

export const likeOrUnlikeComment = async (
  comment: Comment,
  hasLiked: boolean,
  user?: User | null
) => {
  if (!user)
    return message.error(
      "You must sign in or register an account to support a comment!"
    );

  await setDoc(doc(db, "comment_likes", comment.id + "|||" + user.uid), {
    liked: !hasLiked,
    commentID: comment.id,
    userID: user.uid,
  });
  if (hasLiked) trackEvent("unlike_comment");
  else trackEvent("like_comment");
};

export const reportComment = async (
  commentID: string,
  option: number,
  userID: string,
  ventID: string
) => {
  await setDoc(doc(db, "comment_reports", commentID + "|||" + userID), {
    commentID,
    option,
    userID,
    ventID,
  });

  trackEvent("report_comment");
  message.success("Report successful");
};

export const swapTags = (commentText?: string) => {
  if (!commentText) return;
  const regexFull = /@\[[\x21-\x5A|\x61-\x7A|\x5f]+\]\([\x21-\x5A|\x61-\x7A]+\)/gi;
  const regexDisplay = /\[[\x21-\x5A|\x61-\x7A|\x5f]+\]/gi;

  let listOfTaggedDisplayNames: {
    end: number;
    start: number;
    value: string;
  }[] = [];

  commentText.replace(regexFull, (possibleTag: string, index: number) => {
    const displayNameArray = possibleTag.match(regexDisplay);

    if (displayNameArray && displayNameArray[0]) {
      let displayTag = displayNameArray[0];
      if (displayTag)
        displayTag = "@" + displayTag.slice(1, displayTag.length - 1);

      listOfTaggedDisplayNames.push({
        start: index,
        end: possibleTag.length + index,
        value: displayTag,
      });
      return displayNameArray[0];
    } else return possibleTag;
  });

  if (listOfTaggedDisplayNames.length === 0) return commentText;
  else {
    return [
      ...listOfTaggedDisplayNames.map((obj, index) => {
        if (index === 0) {
          return [
            commentText.slice(0, obj.start),
            <span className="mentions__mention" key={index}>
              {obj.value}
            </span>,
          ];
        } else {
          return [
            commentText.slice(
              listOfTaggedDisplayNames[index - 1].end,
              obj.start
            ),
            <span className="mentions__mention" key={index}>
              {obj.value}
            </span>,
          ];
        }
      }),
      commentText.slice(
        listOfTaggedDisplayNames[listOfTaggedDisplayNames.length - 1].end,
        commentText.length
      ),
    ];
  }
};
