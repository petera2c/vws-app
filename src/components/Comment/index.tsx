import React, { useContext, useEffect, useState } from "react";
import { Button } from "antd";
import { off } from "../../db/database";

import Container from "../containers/Container";
import DisplayName from "../views/DisplayName";
import LikeButton from "../views/LikeButton";
import MentionsField from "../MentionsField";
import Options from "../Options";
import RelativeTime from "../views/RelativeTime";
import ShareButton from "../views/ShareButton";
import StarterModal from "../modals/Starter";

import { UserContext } from "../../context";
import { useAuthor } from "../../hooks/useAuthor";
import { useIsBlocked } from "../../hooks/useIsBlocked";
import type {
  Comment as CommentType,
  StarterModalState,
} from "../../types";
import type { Dispatch, SetStateAction } from "react";

import { commentPath } from "../../seo/slug";
import {
  getIsUserOnline,
  useIsMounted,
  userSignUpProgressFunction,
} from "../../util";
import {
  deleteComment,
  editComment,
  getCommentHasLiked,
  likeOrUnlikeComment,
  listenToComment,
  reportComment,
  swapTags,
} from "./util";

type CommentProps = {
  arrayLength?: number;
  comment2?: CommentType;
  commentID?: string;
  commentIndex?: number;
  setComments?: Dispatch<SetStateAction<CommentType[] | undefined>>;
};

function Comment({
  arrayLength,
  comment2,
  commentID,
  commentIndex,
  setComments,
}: CommentProps) {
  const isMounted = useIsMounted();
  const { user } = useContext(UserContext);

  const [comment, setComment] = useState<CommentType | undefined>(comment2);
  const [commentString, setCommentString] = useState("");
  const [editingComment, setEditingComment] = useState(false);
  const [hasLiked, setHasLiked] = useState(false);
  const [isUserOnline, setIsUserOnline] = useState<boolean | string>(false);
  const [starterModal, setStarterModal] = useState<StarterModalState>(false);
  const userBasicInfo = useAuthor(comment?.userID, comment?.author);
  const isContentBlocked = useIsBlocked(user?.uid, comment?.userID);
  const signUpProgressFunction = userSignUpProgressFunction(
    setStarterModal,
    user
  );

  useEffect(() => {
    let isUserOnlineSubscribe: ReturnType<typeof getIsUserOnline> | undefined;

    if (user) {
      getCommentHasLiked(
        commentID,
        isMounted,
        (hasLiked) => {
          if (isMounted()) setHasLiked(hasLiked);
        },
        user.uid
      );
    }

    if (comment.userID)
      isUserOnlineSubscribe = getIsUserOnline((isUserOnline) => {
        if (isMounted()) setIsUserOnline(isUserOnline.state);
      }, comment.userID);

    return () => {
      if (isUserOnlineSubscribe) off(isUserOnlineSubscribe);
    };
  }, [comment.author, commentID, comment.text, comment.userID, isMounted, user]);

  useEffect(() => {
    return listenToComment(commentID, isMounted, setComment);
  }, [commentID, isMounted]);

  if (user && isContentBlocked === undefined) return null;

  if (isContentBlocked) return <div />;

  return (
    <Container
      className="w-full flex-col bg-surface mt-px"
      id={comment.id ? "comment-" + comment.id : undefined}
      style={{
        borderTopLeftRadius: commentIndex === 0 ? "8px" : "",
        borderTopRightRadius: commentIndex === 0 ? "8px" : "",
        borderBottomLeftRadius: arrayLength - 1 === commentIndex ? "8px" : "",
        borderBottomRightRadius: arrayLength - 1 === commentIndex ? "8px" : "",
      }}
    >
      <Container className="justify-between py-4">
        <DisplayName
          displayName={userBasicInfo.displayName}
          isUserOnline={isUserOnline}
          userBasicInfo={userBasicInfo}
          userID={comment.userID}
        />

        <Container className="relative flex-col items-center justify-center">
          {user && (
            <Options
              canUserInteractFunction={signUpProgressFunction}
              deleteFunction={() => {
                deleteComment(comment.id, setComments);
              }}
              editFunction={() => {
                setCommentString(comment.text);
                setEditingComment(true);
              }}
              isMine={comment.is_mine}
              objectID={comment.id}
              objectUserID={comment.userID}
              reportFunction={(option) => {
                reportComment(comment.id, option, user.uid, comment.ventID);
              }}
              userID={user.uid}
            />
          )}
        </Container>
      </Container>
      {!editingComment && <p>{swapTags(comment.text)}</p>}
      {editingComment && (
        <Container className="flex-col w-full items-end rounded-lg">
          <Container className="relative w-full">
            <label className="sr-only" htmlFor="edit-comment">
              Edit comment
            </label>
            <MentionsField
              id="edit-comment"
              markup="@{{[[[__id__]]]||[[[__display__]]]}}"
              onChange={setCommentString}
              value={commentString}
              ventID={comment.ventID}
            />
          </Container>
          <Container className="mt-2">
            <Button className="mr-2" onClick={() => setEditingComment(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                editComment(comment.id, commentString, setComments);

                setEditingComment(false);
              }}
              type="primary"
            >
              Save
            </Button>
          </Container>
        </Container>
      )}
      <Container className="items-center justify-between flex shrink-0 flex-wrap gap-2 py-4">
        <Container className="items-center gap-4">
          <LikeButton
            count={comment.like_counter}
            liked={hasLiked}
            onClick={async () => {
              if (signUpProgressFunction) return signUpProgressFunction();

              setHasLiked(!hasLiked);
              setComment((current) => {
                if (!current) return current;
                const likeCount = current.like_counter || 0;
                if (hasLiked)
                  return {
                    ...current,
                    like_counter: Math.max(likeCount - 1, 0),
                  };
                return { ...current, like_counter: likeCount + 1 };
              });
              await likeOrUnlikeComment(comment, hasLiked, user);
            }}
          />
          {comment.ventID && comment.id && (
            <ShareButton path={commentPath(comment.ventID, comment.id)} />
          )}
        </Container>
        <RelativeTime clock timestamp={comment.server_timestamp} />
      </Container>

      {starterModal && (
        <StarterModal
          activeModal={starterModal}
          setActiveModal={setStarterModal}
        />
      )}
    </Container>
  );
}

export default Comment;
