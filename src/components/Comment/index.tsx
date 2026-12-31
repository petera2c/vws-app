import React, { useContext, useEffect, useState } from "react";
import { MentionsInput, Mention } from "react-mentions";
import { off } from "../../db/database";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

import { faClock } from "@fortawesome/free-regular-svg-icons";
import { faHeart } from "@fortawesome/free-regular-svg-icons";
import { faHeart as faHeart2 } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../containers/Container";
import DisplayName from "../views/DisplayName";
import KarmaBadge from "../views/KarmaBadge";
import MakeAvatar from "../views/MakeAvatar";
import Options from "../Options";
import StarterModal from "../modals/Starter";

import { UserContext } from "../../context";
import type {
  Comment as CommentType,
  StarterModalState,
  UserBasicInfo,
} from "../../types";
import type { Dispatch, SetStateAction } from "react";

import {
  capitolizeFirstChar,
  getIsUserOnline,
  getUserBasicInfo,
  hasUserBlockedUser,
  useIsMounted,
  userSignUpProgress,
} from "../../util";
import { findPossibleUsersToTag } from "../Vent/util";
import {
  deleteComment,
  editComment,
  getCommentHasLiked,
  likeOrUnlikeComment,
  listenToComment,
  reportComment,
  swapTags,
} from "./util";
dayjs.extend(relativeTime);

type CommentProps = {
  arrayLength?: number;
  comment2?: CommentType;
  commentID?: string;
  commentIndex?: number;
  setComments?: Dispatch<SetStateAction<CommentType[]>>;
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
  const [isContentBlocked, setIsContentBlocked] = useState(user ? true : false);
  const [isUserOnline, setIsUserOnline] = useState<boolean | string>(false);
  const [starterModal, setStarterModal] = useState<StarterModalState>(false);
  const [userBasicInfo, setUserBasicInfo] = useState<UserBasicInfo>({});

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
      if (comment.userID)
        hasUserBlockedUser(
          isMounted,
          user.uid,
          comment.userID,
          setIsContentBlocked
        );
      else if (isMounted()) setIsContentBlocked(false);
    }

    if (comment.userID)
      getUserBasicInfo((newBasicUserInfo) => {
        if (isMounted()) setUserBasicInfo(newBasicUserInfo);
      }, comment.userID);
    else if (isMounted()) setUserBasicInfo({ displayName: "Anonymous" });

    if (comment.userID)
      isUserOnlineSubscribe = getIsUserOnline((isUserOnline) => {
        if (isMounted()) setIsUserOnline(isUserOnline.state);
      }, comment.userID);

    return () => {
      if (isUserOnlineSubscribe) off(isUserOnlineSubscribe);
    };
  }, [commentID, comment.text, comment.userID, isMounted, user]);

  useEffect(() => {
    return listenToComment(commentID, isMounted, setComment);
  }, [commentID, isMounted]);

  if (isContentBlocked) return <div />;

  return (
    <Container
      className="w-full flex-col bg-surface mt-px"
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
              canUserInteractFunction={
                userSignUpProgress(user, true)
                  ? () => {
                      const userInteractionIssues = userSignUpProgress(user);

                      if (userInteractionIssues) {
                        if (userInteractionIssues === "NSI")
                          return setStarterModal(true);
                      }
                    }
                  : false
              }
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
            <MentionsInput
              className="mentions"
              onChange={(e) => {
                setCommentString(e.target.value);
              }}
              value={commentString}
            >
              <Mention
                className="mentions__mention"
                data={(currentTypingTag, callback) => {
                  findPossibleUsersToTag(
                    currentTypingTag,
                    comment.ventID,
                    callback
                  );
                }}
                markup="@{{[[[__id__]]]||[[[__display__]]]}}"
                renderSuggestion={(entry) => {
                  const mentionedUser = {
                    displayName: entry.display,
                    id: String(entry.id),
                  };
                  return (
                    <Container className="flex-1 items-center p-2 gap-2">
                      <MakeAvatar
                        displayName={mentionedUser.displayName}
                        userBasicInfo={mentionedUser}
                      />
                      <Container className="cursor-pointer text-accent hover:[&_*]:text-accent">
                        <h5 className="truncate font-normal mr-2">
                          {capitolizeFirstChar(mentionedUser.displayName)}
                        </h5>
                      </Container>
                      <KarmaBadge
                        userBasicInfo={mentionedUser}
                        noOnClick
                      />
                    </Container>
                  );
                }}
                trigger="@"
              />
            </MentionsInput>
          </Container>
          <Container className="mt-2">
            <button
              className="bg-surface text-secondary border border-line hover:border-secondary px-8 py-2 mr-2 rounded"
              onClick={() => setEditingComment(false)}
            >
              Cancel
            </button>
            <button
              className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent px-8 py-2 rounded"
              onClick={() => {
                editComment(comment.id, commentString, setComments);

                setEditingComment(false);
              }}
            >
              Save
            </button>
          </Container>
        </Container>
      )}
      <Container className="items-center justify-between flex shrink-0 flex-wrap gap-2 py-4">
        <Container
          className="cursor-pointer items-center"
          onClick={async (e) => {
            e.preventDefault();

            const userInteractionIssues = userSignUpProgress(user);

            if (userInteractionIssues) {
              if (userInteractionIssues === "NSI") setStarterModal(true);
              return;
            }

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
        >
          <FontAwesomeIcon
            className={`hover:text-danger ${hasLiked ? "text-danger" : "text-muted"} mr-1`}
            icon={hasLiked ? faHeart2 : faHeart}
          />
          <p className="text-muted">
            {Math.max(comment.like_counter || 0, 0)}
          </p>
        </Container>
        <Container className="items-center">
          <FontAwesomeIcon className="cursor-pointer text-muted mr-2" icon={faClock} />
          <p className="text-muted text-base">
            {dayjs(comment.server_timestamp).fromNow()}
          </p>
        </Container>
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
