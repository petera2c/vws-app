import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { off } from "../../db/database";

import { Button, Dropdown } from "antd";
import { message } from "../../antdMessage";

import { faCakeCandles } from "@fortawesome/free-solid-svg-icons";
import { faComment } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Comment from "../Comment";
import Container from "../containers/Container";
import CountAction from "../views/CountAction";
import DisplayName from "../views/DisplayName";
import EmptyState from "../EmptyState";
import LikeButton from "../views/LikeButton";
import LoadMoreButton from "../LoadMoreButton";
import LoadingHeart from "../views/loaders/Heart";
import MentionsField from "../MentionsField";
import MessageUserButton from "../views/MessageUserButton";
import Options from "../Options";
import RelativeTime from "../views/RelativeTime";
import ShareButton from "../views/ShareButton";
import StarterModal from "../modals/Starter";
import TagChip from "../views/TagChip";

import { UserContext } from "../../context";
import { useAuthor } from "../../hooks/useAuthor";
import { useIsBlocked } from "../../hooks/useIsBlocked";
import type { Comment as CommentType, StarterModalState, Vent as VentType } from "../../types";
import { getComment } from "../Comment/util";
import {
  getIsUserOnline,
  isUserAccountNew,
  isUserKarmaSufficient,
  readSearchParam,
  useIsMounted,
  userSignUpProgressFunction,
  ventEditHref,
} from "../../util";
import {
  commentVent,
  deleteVent,
  getVent,
  getVentComments,
  getVentDescription,
  getVentPartialLink,
  likeOrUnlikeVent,
  listenToVent,
  newVentCommentListener,
  selectCommentPlaceholder,
  reportVent,
  ventHasLiked,
} from "./util";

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
  showVentHeader = true,
  ventID,
  ventInit,
}: VentProps) {
  const isMounted = useIsMounted();
  const location = useLocation();
  const navigate = useNavigate();
  const textInput = useRef(null);
  const scrolledCommentID = useRef("");
  const sharedCommentID = readSearchParam(location.search, "comment");

  const { user, userBasicInfo } = useContext(UserContext);

  const [activeSort, setActiveSort] = useState("First");
  const [canLoadMoreComments, setCanLoadMoreComments] = useState(false);
  const [comments, setComments] = useState<CommentType[]>();
  const [commentString, setCommentString] = useState("");
  const [commentPlaceholder] = useState(() => selectCommentPlaceholder());
  const [hasLiked, setHasLiked] = useState(false);
  const [isUserOnline, setIsUserOnline] = useState<boolean | string>(false);
  const [starterModal, setStarterModal] = useState<StarterModalState>(false);
  const [vent, setVent] = useState<VentType | null | undefined>(ventInit);

  const [isUserAccountNewLocal, setIsUserAccountNewLocal] = useState<boolean>();
  const [signUpProgressFunction, setSignUpProgressFunction] = useState<
    false | (() => void)
  >();
  const [partialLink, setPartialLink] = useState("");
  const [ventPreview, setVentPreview] = useState("");
  const author = useAuthor(vent?.userID, vent?.author);
  const isContentBlocked = useIsBlocked(user?.uid, vent?.userID);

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

  useEffect(() => {
    if (!sharedCommentID || !comments) return;
    const currentVentID = ventID || vent?.id;
    if (!comments.some((comment) => comment.id === sharedCommentID)) {
      getComment(sharedCommentID).then((comment) => {
        if (!isMounted() || !comment || comment.ventID !== currentVentID) return;
        setComments((current) => {
          if (!current) return [comment];
          if (current.some((item) => item.id === comment.id)) return current;
          return [...current, comment];
        });
      });
      return;
    }
    if (scrolledCommentID.current === sharedCommentID) return;
    const node = document.getElementById("comment-" + sharedCommentID);
    if (!node) return;
    scrolledCommentID.current = sharedCommentID;
    node.scrollIntoView({ block: "center" });
  }, [comments, isMounted, sharedCommentID, vent?.id, ventID]);

  if ((!vent || (vent && !vent.server_timestamp)) && isOnSingleVentPage)
    return (
      <LoadingHeart />
    );

  if (user && isContentBlocked === undefined && isOnSingleVentPage)
    return <LoadingHeart />;

  if (isContentBlocked) return <div />;

  return (
    <Container className="w-full">
      {vent && (
        <Container className="w-full flex-col bg-surface rounded-lg">
          {showVentHeader && (
          <Container className="flex-col border-b border-line [&.active]:border-accent gap-2 py-4 px-4">
            <Container className="flex w-full items-center gap-1">
              <DisplayName
                displayName={author.displayName}
                isUserOnline={isUserOnline}
                userBasicInfo={author}
                userID={author.id}
              />
              {vent.is_birthday_post && (
                <Container className="items-center gap-2">
                  <FontAwesomeIcon
                    className="!text-orange !fill-orange"
                    icon={faCakeCandles}
                  />
                  <FontAwesomeIcon
                    className="text-purple"
                    icon={faCakeCandles}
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
                    navigate(ventEditHref(vent.id));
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
                  <TagChip key={index} tag={tag} />
                ))}
              </Container>
            )}
          </Container>
          )}
          <SmartLink
            className={
              "flex min-w-0 box-border max-w-full flex-col border-b border-line [&.active]:border-accent py-4 px-4 " +
              (disablePostOnClick ? "" : "cursor-pointer")
            }
            disablePostOnClick={disablePostOnClick}
            to={vent && vent.id ? partialLink : ""}
          >
            {setTitle && <h1 className="text-xl !text-primary mb-2">{vent.title}</h1>}
            {!setTitle && <h2 className="text-xl !text-primary mb-2">{vent.title}</h2>}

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
              <RelativeTime clock timestamp={vent.server_timestamp} />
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
                <LikeButton
                  count={vent.like_counter}
                  liked={hasLiked}
                  onClick={() => {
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
                />

                {disablePostOnClick ? (
                  <CountAction
                    ariaLabel="Comment"
                    count={vent.comment_counter}
                    icon={faComment}
                    onClick={() => textInput.current?.focus()}
                  />
                ) : (
                  <CountAction
                    ariaLabel="Comment"
                    count={vent.comment_counter}
                    icon={faComment}
                    to={partialLink}
                  />
                )}
                {partialLink && <ShareButton path={partialLink} />}
              </Container>

              {(!user || (user && user.uid !== vent.userID && author.id)) && (
                <MessageUserButton
                  onBlocked={() => {
                    if (signUpProgressFunction) {
                      signUpProgressFunction();
                      return true;
                    }
                    return false;
                  }}
                  user={user}
                  userID={vent.userID}
                />
              )}
            </Container>
          )}

          {!searchPreviewMode && displayCommentField && comments && (
            <Container className="flex-col gap-4">
              {vent.comment_counter > 0 && (
                <Container className="border-b border-line [&.active]:border-accent px-4 py-4">
                  <Dropdown
                    menu={{
                      items: ["First", "Best", "Last"].map((sort) => ({
                        key: sort,
                        label: sort,
                        onClick: () => {
                          setActiveSort(sort);
                          getVentComments(
                            sort,
                            [],
                            isMounted,
                            setCanLoadMoreComments,
                            setComments,
                            false,
                            ventID ? ventID : vent.id
                          );
                        },
                      })),
                    }}
                    trigger={["click"]}
                  >
                    <Button>Sort By: {activeSort}</Button>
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
                    <LoadMoreButton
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
                    >
                      Load More Comments
                    </LoadMoreButton>
                  )}
                </Container>
              )}
              {vent.comment_counter === 0 &&
                comments &&
                comments.length === 0 && (
                  <EmptyState>
                    There are no comments yet.
                  </EmptyState>
                )}
            </Container>
          )}
          {displayCommentField && !comments && <LoadingHeart />}

          {!searchPreviewMode && displayCommentField && (
            <Container
              className="sticky z-[1] flex-col w-full bg-surface border-t border-line [&.active]:border-accent shadow-[var(--shadow)] rounded-lg p-4"
              style={{ bottom: 0 }}
            >
              {isUserAccountNewLocal && (
                <Link className="ml-2 mb-2" to="/rules">
                  Read Our VWS Rules
                </Link>
              )}
              <Container className="flex-1 items-center gap-2">
                <Container className="relative flex-col flex-1">
                  <label className="sr-only" htmlFor="vent-comment">
                    Comment
                  </label>
                  <MentionsField
                    id="vent-comment"
                    inputRef={textInput}
                    markup="@[__display__](__id__)"
                    onChange={(value) => {
                      if (signUpProgressFunction)
                        return signUpProgressFunction();

                      if (!isUserKarmaSufficient(userBasicInfo))
                        return message.error(
                          "Your karma is too low to interact with this"
                        );

                      setCommentString(value);
                    }}
                    placeholder={commentPlaceholder}
                    value={commentString}
                    ventID={vent.id}
                  />
                </Container>
                <Button
                  onClick={async () => {
                    if (signUpProgressFunction) return signUpProgressFunction();

                    if (!commentString) return;
                    commentVent(commentString, user, vent.id);
                    setVent((current) => {
                      if (!current) return current;
                      return {
                        ...current,
                        comment_counter: (current.comment_counter || 0) + 1,
                      };
                    });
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

export default Vent;
