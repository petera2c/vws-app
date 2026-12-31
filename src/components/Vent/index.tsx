import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { off } from "../../db/database";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

import { MentionsInput, Mention } from "react-mentions";
import type { SuggestionDataItem } from "react-mentions";
import { Button, Dropdown, message } from "antd";

import { faCakeCandles } from "@fortawesome/free-solid-svg-icons";
import { faClock, faHeart } from "@fortawesome/free-regular-svg-icons";
import { faComment, faComments, faHeart as faHeartSolid } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Comment from "../Comment";
import Container from "../containers/Container";
import MakeAvatar from "../views/MakeAvatar";
import EmptyState from "../EmptyState";
import KarmaBadge from "../views/KarmaBadge";
import LoadingHeart from "../views/loaders/Heart";
import Options from "../Options";
import StarterModal from "../modals/Starter";

import { UserContext } from "../../context";
import type { Comment as CommentType, StarterModalState, UserBasicInfo, Vent as VentType } from "../../types";
import {
  capitolizeFirstChar,
  getIsUserOnline,
  getUserBasicInfo,
  hasUserBlockedUser,
  isUserAccountNew,
  isUserKarmaSufficient,
  useIsMounted,
  userSignUpProgressFunction,
  viewTagFunction,
} from "../../util";
import {
  commentVent,
  deleteVent,
  findPossibleUsersToTag,
  getVent,
  getVentComments,
  getVentDescription,
  getVentPartialLink,
  likeOrUnlikeVent,
  listenToVent,
  newVentCommentListener,
  reportVent,
  startConversation,
  ventHasLiked,
} from "./util";

dayjs.extend(relativeTime);

const SmartLink = ({
  children,
  className,
  disablePostOnClick,
  to,
}: {
  children?: React.ReactNode;
  className?: string;
  disablePostOnClick?: boolean;
  to?: string;
}) => {
  if (disablePostOnClick || !to) {
    return <Container className={className}>{children}</Container>;
  } else {
    return (
      <Link className={className} to={to}>
        {children}
      </Link>
    );
  }
};

type VentProps = {
  disablePostOnClick?: boolean;
  displayCommentField?: boolean;
  isOnSingleVentPage?: boolean;
  previewMode?: boolean;
  searchPreviewMode?: boolean;
  setTitle?: (title: string) => void;
  setVentFound?: (found: boolean) => void;
  navigate?: unknown;
  showVentHeader?: boolean;
  ventID?: string;
  ventIndex?: number;
  ventInit?: VentType;
};

function Vent({
  disablePostOnClick,
  displayCommentField,
  isOnSingleVentPage,
  previewMode,
  searchPreviewMode,
  setTitle,
  setVentFound,
  ventID,
  ventInit,
}: VentProps) {
  const isMounted = useIsMounted();
  const navigate = useNavigate();
  const textInput = useRef(null);

  const { user, userBasicInfo } = useContext(UserContext);

  const [activeSort, setActiveSort] = useState("First");
  const [author, setAuthor] = useState<UserBasicInfo>({});
  const [canLoadMoreComments, setCanLoadMoreComments] = useState(false);
  const [comments, setComments] = useState<CommentType[]>([]);
  const [commentString, setCommentString] = useState("");
  const [hasLiked, setHasLiked] = useState(false);
  const [isContentBlocked, setIsContentBlocked] = useState(user ? true : false);
  const [isUserOnline, setIsUserOnline] = useState<boolean | string>(false);
  const [starterModal, setStarterModal] = useState<StarterModalState>(false);
  const [vent, setVent] = useState<VentType | null | undefined>(ventInit);

  const [isUserAccountNewLocal, setIsUserAccountNewLocal] = useState<boolean>();
  const [signUpProgressFunction, setSignUpProgressFunction] = useState<
    false | (() => void)
  >();
  const [partialLink, setPartialLink] = useState("");
  const [ventPreview, setVentPreview] = useState("");

  useEffect(() => {
    let isUserOnlineSubscribe: ReturnType<typeof getIsUserOnline> | undefined;
    let newCommentListenerUnsubscribe: (() => void) | undefined;
    let ventListenerUnsubscribe: (() => void) | undefined;

    const ventSetUp = (newVent: VentType) => {
      if (newVent.userID)
        isUserOnlineSubscribe = getIsUserOnline((isUserOnline) => {
          if (isMounted()) setIsUserOnline(isUserOnline.state);
        }, newVent.userID);

      setPartialLink(getVentPartialLink(newVent));
      setVentPreview(getVentDescription(previewMode, newVent));

      if (setTitle && newVent && newVent.title && isMounted())
        setTitle(newVent.title);

      if (newVent.userID)
        getUserBasicInfo((author) => {
          if (isMounted()) setAuthor(author);
        }, newVent.userID);
      else if (isMounted()) setAuthor({ displayName: "Anonymous" });

      if (user && newVent.userID)
        hasUserBlockedUser(
          isMounted,
          user.uid,
          newVent.userID,
          setIsContentBlocked
        );
      else if (isMounted()) setIsContentBlocked(false);

      setIsUserAccountNewLocal(isUserAccountNew(userBasicInfo));

      setSignUpProgressFunction(() =>
        userSignUpProgressFunction(setStarterModal, user)
      );

      if (isMounted()) setVent(newVent);
    };

    if (!ventInit) {
      getVent((newVent) => {
        if (!newVent) {
          if (setVentFound) setVentFound(false);
          return;
        }
        if (setVentFound) setVentFound(true);
        ventSetUp(newVent);
      }, ventID);
    } else {
      if (setVentFound) setVentFound(true);
      ventSetUp(ventInit);
    }

    if (!searchPreviewMode && displayCommentField)
      newCommentListenerUnsubscribe = newVentCommentListener(
        isMounted,
        setComments,
        ventID
      );

    if (!searchPreviewMode && !previewMode) {
      getVentComments(
        "First",
        undefined,
        isMounted,
        setCanLoadMoreComments,
        setComments,
        false,
        ventID
      );
    }

    if (user && !searchPreviewMode)
      ventHasLiked(
        (newHasLiked) => {
          if (isMounted()) setHasLiked(newHasLiked);
        },
        user.uid,
        ventID
      );

    if (ventID) {
      ventListenerUnsubscribe = listenToVent(ventID, (nextVent) => {
        if (!isMounted()) return;
        if (!nextVent) {
          if (setVentFound) setVentFound(false);
          setVent(null);
          return;
        }
        if (setVentFound) setVentFound(true);
        setVent((current) => ({
          ...(current || {}),
          ...nextVent,
        }));
      });
    }

    return () => {
      if (isUserOnlineSubscribe) off(isUserOnlineSubscribe);
      if (newCommentListenerUnsubscribe) newCommentListenerUnsubscribe();
      if (ventListenerUnsubscribe) ventListenerUnsubscribe();
    };
  }, [
    displayCommentField,
    isMounted,
    previewMode,
    searchPreviewMode,
    setTitle,
    setVentFound,
    user,
    userBasicInfo,
    ventInit,
    ventID,
  ]);

  if ((!vent || (vent && !vent.server_timestamp)) && isOnSingleVentPage)
    return (
      <Container className="w-full items-center justify-center">
        <LoadingHeart />
      </Container>
    );

  if (isContentBlocked) return <div />;

  return (
    <Container className="w-full">
      {vent && (
        <Container className="w-full flex-col bg-surface rounded-lg">
          <Container
            className={`flex-col border-b border-line [&.active]:border-accent gap-2 py-4 px-4 ${
              disablePostOnClick ? "" : "cursor-pointer"
            }`}
            onClick={() => {
              if (!disablePostOnClick) navigate(partialLink);
            }}
          >
            <Container className="flex w-full items-center gap-1">
              <MakeAvatar
                displayName={author.displayName}
                userBasicInfo={author}
              />
              <Container className="flex-1 items-center overflow-hidden gap-1">
                {author.id ? (
                  <Link
                    className="overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                    to={"/profile?" + author.id}
                  >
                    <h3 className="cursor-pointer hover:underline text-xl text-secondary truncate">
                      {capitolizeFirstChar(author.displayName)}
                    </h3>
                  </Link>
                ) : (
                  <h3 className="text-xl text-secondary truncate">
                    {capitolizeFirstChar(author.displayName) || "Anonymous"}
                  </h3>
                )}
                {isUserOnline === "online" && <div className="shrink-0 size-4 rounded-full bg-online" />}
                <KarmaBadge userBasicInfo={author} />
              </Container>
              {vent.is_birthday_post && (
                <Container className="items-center gap-2">
                  <FontAwesomeIcon
                    className="!text-orange !fill-orange"
                    icon={faCakeCandles}
                    size="3x"
                  />
                  <FontAwesomeIcon
                    className="text-purple"
                    icon={faCakeCandles}
                    size="3x"
                  />
                </Container>
              )}
              {user && (
                <Options
                  canUserInteractFunction={
                    signUpProgressFunction ? signUpProgressFunction : false
                  }
                  deleteFunction={(ventID) => {
                    deleteVent(navigate, ventID);
                  }}
                  editFunction={() => {
                    navigate("/vent-to-strangers?" + vent.id);
                  }}
                  isMine={vent.is_mine}
                  objectID={vent.id}
                  objectUserID={vent.userID}
                  reportFunction={(option) => {
                    if (signUpProgressFunction) return signUpProgressFunction();

                    reportVent(option, user.uid, vent.id);
                  }}
                  userID={user.uid}
                />
              )}
            </Container>

            {vent.new_tags && vent.new_tags.length > 0 && (
              <Container className="flex shrink-0 flex-wrap gap-2">
                {vent.new_tags.map((tag, index) => (
                  <Tag key={index} tag={tag} />
                ))}
              </Container>
            )}
          </Container>
          <SmartLink
            className={
              "flex min-w-0 box-border max-w-full flex-col border-b border-line [&.active]:border-accent py-4 px-4 " +
              (disablePostOnClick ? "" : "cursor-pointer")
            }
            disablePostOnClick={disablePostOnClick}
            to={vent && vent.title && vent.id ? partialLink : ""}
          >
            {setTitle && <h1 className="text-xl !text-primary mb-2">{vent.title}</h1>}
            {!setTitle && <h6 className="text-xl !text-primary mb-2">{vent.title}</h6>}

            <p
              className="font-normal text-secondary fill-secondary description"
              style={{
                WebkitLineClamp: displayCommentField ? 150 : 3,
                lineClamp: displayCommentField ? 150 : 3,
              }}
            >
              {ventPreview}
            </p>
            <Container className="w-full items-center justify-end">
              <FontAwesomeIcon className="text-muted mr-2" icon={faClock} />
              <p className="text-muted text-base">
                {dayjs(vent.server_timestamp).fromNow()}
              </p>
            </Container>
          </SmartLink>

          {!searchPreviewMode && (
            <Container
              className={
                "relative justify-between flex shrink-0 flex-wrap py-4 px-4 gap-2 " +
                (!searchPreviewMode && displayCommentField
                  ? "border-b border-line [&.active]:border-accent"
                  : "")
              }
            >
              <Container className="items-center gap-4">
                <Container className="items-center gap-1">
                  <FontAwesomeIcon
                    className={`cursor-pointer hover:text-danger ${hasLiked ? "text-danger" : "text-muted"}`}
                    icon={hasLiked ? faHeartSolid : faHeart}
                    onClick={(e) => {
                      e.preventDefault();

                      if (signUpProgressFunction)
                        return signUpProgressFunction();

                      likeOrUnlikeVent(hasLiked, setHasLiked, user, vent);
                      setVent((current) => {
                        if (!current) return current;
                        const likeCount = current.like_counter || 0;
                        if (hasLiked)
                          return {
                            ...current,
                            like_counter: Math.max(likeCount - 1, 0),
                          };
                        return { ...current, like_counter: likeCount + 1 };
                      });
                    }}
                    title="Give Support :)"
                  />
                  <p className="text-muted">
                    {Math.max(vent.like_counter || 0, 0)}
                  </p>
                </Container>

                <SmartLink
                  className="flex items-center gap-1"
                  disablePostOnClick={disablePostOnClick}
                  to={vent && vent.title && vent.id ? partialLink : ""}
                >
                  <FontAwesomeIcon
                    className="cursor-pointer text-muted"
                    icon={faComment}
                    onClick={() => {
                      if (disablePostOnClick) textInput.current.focus();
                    }}
                  />
                  <p className="text-muted">
                    {vent.comment_counter ? vent.comment_counter : 0}
                  </p>
                </SmartLink>
              </Container>

              {(!user || (user && user.uid !== vent.userID && author.id)) && (
                <Button
                  onClick={() => {
                    if (signUpProgressFunction) return signUpProgressFunction();

                    startConversation(navigate, user, vent.userID);
                  }}
                >
                  <FontAwesomeIcon className="mr-2" icon={faComments} />
                  Message {capitolizeFirstChar(author.displayName)}
                </Button>
              )}
            </Container>
          )}

          {!searchPreviewMode && displayCommentField && comments && (
            <Container className="flex-col gap-4">
              {vent.comment_counter > 0 && (
                <Container className="border-b border-line [&.active]:border-accent px-4 py-4">
                  <Dropdown
                    popupRender={() => (
                      <Container className="flex-col bg-surface shadow-[var(--shadow)] p-2 rounded-lg">
                        <p
                          className="cursor-pointer text-secondary border-b-2 border-line hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent py-2"
                          onClick={() => {
                            setActiveSort("First");

                            getVentComments(
                              "First",
                              [],
                              isMounted,
                              setCanLoadMoreComments,
                              setComments,
                              false,
                              ventID ? ventID : vent.id
                            );
                          }}
                        >
                          First
                        </p>
                        <p
                          className="cursor-pointer text-secondary border-b-2 border-line hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent py-2"
                          onClick={() => {
                            setActiveSort("Best");

                            getVentComments(
                              "Best",
                              [],
                              isMounted,
                              setCanLoadMoreComments,
                              setComments,
                              false,
                              ventID ? ventID : vent.id
                            );
                          }}
                        >
                          Best
                        </p>
                        <p
                          className="cursor-pointer text-secondary border-b-2 border-line hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent py-2"
                          onClick={() => {
                            setActiveSort("Last");

                            getVentComments(
                              "Last",
                              [],
                              isMounted,
                              setCanLoadMoreComments,
                              setComments,
                              false,
                              ventID ? ventID : vent.id
                            );
                          }}
                        >
                          Last
                        </p>
                      </Container>
                    )}
                    trigger={["click"]}
                  >
                    <button className="!text-accent !fill-accent">Sort By: {activeSort}</button>
                  </Dropdown>
                </Container>
              )}
              {comments && comments.length > 0 && (
                <Container className="flex-col px-4 pb-4">
                  {comments.map((comment, index) => {
                    return (
                      <Comment
                        arrayLength={comments.length}
                        commentID={comment.id}
                        commentIndex={index}
                        comment2={comment}
                        setComments={setComments}
                        key={comment.id}
                      />
                    );
                  })}
                  {canLoadMoreComments && comments.length > 0 && (
                    <button
                      className="!text-accent !fill-accent underline"
                      onClick={() => {
                        getVentComments(
                          activeSort,
                          comments,
                          isMounted,
                          setCanLoadMoreComments,
                          setComments,
                          true,
                          vent.id
                        );
                      }}
                      key={comments.length}
                    >
                      Load More Comments
                    </button>
                  )}
                </Container>
              )}
              {vent.comment_counter === 0 &&
                (!comments || (comments && comments.length === 0)) && (
                  <EmptyState>
                    There are no comments yet. Please help this person :)
                  </EmptyState>
                )}
            </Container>
          )}
          {displayCommentField && !comments && (
            <Container className="w-full items-center justify-center">
              <LoadingHeart />
            </Container>
          )}

          {!searchPreviewMode && displayCommentField && (
            <Container
              className="sticky z-[1] flex-col w-full bg-surface border-t border-line [&.active]:border-accent shadow-[var(--shadow)] rounded-lg p-4"
              style={{ bottom: 0 }}
            >
              {isUserAccountNewLocal && (
                <Link to="/rules">
                  <button className="!text-accent !fill-accent ml-2 mb-2" type="button">
                    Read Our VWS Rules
                  </button>
                </Link>
              )}
              <Container className="flex-1 items-center gap-2">
                <Container className="relative flex-col flex-1">
                  <MentionsInput
                    className="mentions"
                    onChange={(e) => {
                      if (signUpProgressFunction)
                        return signUpProgressFunction();

                      if (!isUserKarmaSufficient(userBasicInfo))
                        return message.error(
                          "Your karma is too low to interact with this"
                        );

                      setCommentString(e.target.value);
                    }}
                    placeholder="Say something nice :)"
                    inputRef={textInput}
                    value={commentString}
                  >
                    <Mention
                      className="mentions__mention"
                      data={(currentTypingTag, callback) => {
                        findPossibleUsersToTag(
                          currentTypingTag,
                          vent.id,
                          callback
                        );
                      }}
                      markup="@[__display__](__id__)"
                      renderSuggestion={(entry: SuggestionDataItem) => {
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
                <Button
                  onClick={async () => {
                    if (signUpProgressFunction) return signUpProgressFunction();

                    if (!commentString) return;
                    commentVent(commentString, user, vent.id);

                    setCommentString("");
                  }}
                  size="large"
                  type="primary"
                >
                  Send
                </Button>
              </Container>
            </Container>
          )}
        </Container>
      )}

      {starterModal && (
        <StarterModal
          activeModal={starterModal}
          setActiveModal={setStarterModal}
        />
      )}
    </Container>
  );
}

function Tag({ tag }: { tag: string }) {
  return (
    <Link
      className="cursor-pointer text-secondary border-b-2 border-line hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent text-base"
      key={tag}
      onClick={(e) => e.stopPropagation()}
      to={"/tags/" + tag}
    >
      {viewTagFunction(tag)}
    </Link>
  );
}
export default Vent;
