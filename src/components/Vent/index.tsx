import React, { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { off } from "../../db/database";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import loadable from "@loadable/component";

import { MentionsInput, Mention } from "react-mentions";
import type { SuggestionDataItem } from "react-mentions";
import { Button, Dropdown, message } from "antd";

import { faCakeCandles } from "@fortawesome/free-solid-svg-icons";
import { faClock } from "@fortawesome/free-regular-svg-icons";
import { faComments } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Comment from "../Comment";
import Container from "../containers/Container";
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

const MakeAvatar = loadable(() => import("../views/MakeAvatar"));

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
      isUserOnlineSubscribe = getIsUserOnline((isUserOnline) => {
        if (isMounted()) setIsUserOnline(isUserOnline.state);
      }, newVent.userID);

      setPartialLink(getVentPartialLink(newVent));
      setVentPreview(getVentDescription(previewMode, newVent));

      if (setTitle && newVent && newVent.title && isMounted())
        setTitle(newVent.title);

      getUserBasicInfo((author) => {
        if (isMounted()) setAuthor(author);
      }, newVent.userID);

      if (user)
        hasUserBlockedUser(
          isMounted,
          user.uid,
          newVent.userID,
          setIsContentBlocked
        );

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
        setCanLoadMoreComments,
        setComments,
        user ? user.uid : "",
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
      <Container className="x-fill full-center">
        <LoadingHeart />
      </Container>
    );

  if (isContentBlocked) return <div />;

  return (
    <Container className="x-fill">
      {vent && (
        <Container className="x-fill column bg-surface br8">
          <Container
            className={`column border-bottom gap8 py16 px16 ${
              disablePostOnClick ? "" : "clickable"
            }`}
            onClick={() => {
              if (!disablePostOnClick) navigate(partialLink);
            }}
          >
            <Container className="flex x-fill align-center gap4">
              <MakeAvatar
                displayName={author.displayName}
                userBasicInfo={author}
              />
              <Container className="flex-fill align-center ov-hidden gap4">
                <Link
                  className="ov-hidden"
                  onClick={(e) => e.stopPropagation()}
                  to={"/profile?" + author.id}
                >
                  <h3 className="button-1 fs-20 grey-11 ellipsis">
                    {capitolizeFirstChar(author.displayName)}
                  </h3>
                </Link>
                {isUserOnline === "online" && <div className="online-dot" />}
                <KarmaBadge userBasicInfo={author} />
              </Container>
              {vent.is_birthday_post && (
                <Container className="align-center gap8">
                  <FontAwesomeIcon
                    className="orange"
                    icon={faCakeCandles}
                    size="3x"
                  />
                  <FontAwesomeIcon
                    className="purple"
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
              <Container className="wrap gap8">
                {vent.new_tags.map((tag, index) => (
                  <Tag key={index} tag={tag} />
                ))}
              </Container>
            )}
          </Container>
          <SmartLink
            className={
              "main-container column border-bottom py16 px16 " +
              (disablePostOnClick ? "" : "clickable")
            }
            disablePostOnClick={disablePostOnClick}
            to={vent && vent.title && vent.id ? partialLink : ""}
          >
            {setTitle && <h1 className="fs-20 primary mb8">{vent.title}</h1>}
            {!setTitle && <h6 className="fs-20 primary mb8">{vent.title}</h6>}

            <p
              className="fw-400 grey-1 description"
              style={{
                WebkitLineClamp: displayCommentField ? 150 : 3,
                lineClamp: displayCommentField ? 150 : 3,
              }}
            >
              {ventPreview}
            </p>
            <Container className="x-fill align-center justify-end">
              <FontAwesomeIcon className="grey-5 mr8" icon={faClock} />
              <p className="grey-5 fs-16">
                {dayjs(vent.server_timestamp).fromNow()}
              </p>
            </Container>
          </SmartLink>

          {!searchPreviewMode && (
            <Container
              className={
                "relative justify-between wrap py16 px16 gap8 " +
                (!searchPreviewMode && displayCommentField
                  ? "border-bottom"
                  : "")
              }
            >
              <Container className="align-center gap16">
                <Container className="align-center gap4">
                  <img
                    alt="Support"
                    className={`clickable heart ${hasLiked ? "red" : "grey-5"}`}
                    onClick={(e) => {
                      e.preventDefault();

                      if (signUpProgressFunction)
                        return signUpProgressFunction();

                      likeOrUnlikeVent(hasLiked, setHasLiked, user, vent);
                    }}
                    src={
                      hasLiked
                        ? "/svgs/support-active.svg"
                        : "/svgs/support.svg"
                    }
                    style={{ height: "32px", width: "32px" }}
                    title="Give Support :)"
                  />
                  <p className="grey-5">
                    {Math.max(vent.like_counter || 0, 0)}
                  </p>
                </Container>

                <SmartLink
                  className="flex align-center gap4"
                  disablePostOnClick={disablePostOnClick}
                  to={vent && vent.title && vent.id ? partialLink : ""}
                >
                  <FontAwesomeIcon
                    className="clickable blue"
                    icon={faComments}
                    onClick={() => {
                      if (disablePostOnClick) textInput.current.focus();
                    }}
                    size="2x"
                  />
                  <p className="grey-5">
                    {vent.comment_counter ? vent.comment_counter : 0}
                  </p>
                </SmartLink>
              </Container>

              {(!user || (user && user.uid !== vent.userID && author.id)) && (
                <Container
                  className="button-2 wrap px16 py8 br8"
                  onClick={() => {
                    if (signUpProgressFunction) return signUpProgressFunction();

                    startConversation(navigate, user, vent.userID);
                  }}
                >
                  <FontAwesomeIcon className="mr8" icon={faComments} />
                  <p className="ic ellipsis">
                    Message {capitolizeFirstChar(author.displayName)}
                  </p>
                </Container>
              )}
            </Container>
          )}

          {!searchPreviewMode && displayCommentField && comments && (
            <Container className="column gap16">
              {vent.comment_counter > 0 && (
                <Container className="border-bottom px16 py16">
                  <Dropdown
                    popupRender={() => (
                      <Container className="column bg-surface shadow-2 pa8 br8">
                        <p
                          className="button-4 py8"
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
                          className="button-4 py8"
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
                          className="button-4 py8"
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
                    <button className="blue">Sort By: {activeSort}</button>
                  </Dropdown>
                </Container>
              )}
              {comments && comments.length > 0 && (
                <Container className="column px16 pb16">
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
                      className="blue underline"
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
                  <p className="tac px16 py16">
                    There are no comments yet. Please help this person :)
                  </p>
                )}
            </Container>
          )}
          {displayCommentField && !comments && (
            <Container className="x-fill full-center">
              <LoadingHeart />
            </Container>
          )}

          {!searchPreviewMode && displayCommentField && (
            <Container
              className="sticky column x-fill bg-surface border-top shadow-2 br8 pa16"
              style={{ bottom: 0 }}
            >
              {isUserAccountNewLocal && (
                <Link to="/rules">
                  <button className="blue ml8 mb8" type="button">
                    Read Our VWS Rules
                  </button>
                </Link>
              )}
              <Container className="flex-fill align-center gap8">
                <Container className="relative column flex-fill">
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
                          <Container className="flex-fill align-center pa8 gap8">
                            <MakeAvatar
                              displayName={mentionedUser.displayName}
                              userBasicInfo={mentionedUser}
                            />
                            <Container className="button-7">
                              <h5 className="ellipsis fw-400 mr8">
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
      className="button-4 fs-16"
      key={tag}
      onClick={(e) => e.stopPropagation()}
      to={"/tags/" + tag}
    >
      {viewTagFunction(tag)}
    </Link>
  );
}
export default Vent;
