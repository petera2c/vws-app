import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { off } from "../../db/database";
import dayjs from "dayjs";
import InfiniteScroll from "react-infinite-scroll-component";
import AutoTextArea from "../../components/views/AutoTextArea";
import { Button, Dropdown, Radio, Space } from "antd";
import { message, modal } from "../../antdMessage";

import { faMeteor } from "@fortawesome/free-solid-svg-icons";
import { faEllipsisVertical } from "@fortawesome/free-solid-svg-icons";
import { faUserLock } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Comment from "../../components/Comment";
import Tabs from "../../components/Tabs";
import Container from "../../components/containers/Container";
import SaveStatus, { useSaveStatus } from "../../components/SaveStatus";
import EmptyState from "../../components/EmptyState";
import KarmaBadge from "../../components/views/KarmaBadge";
import LoadMoreButton from "../../components/LoadMoreButton";
import Question from "../../components/Question";
import MakeAvatar from "../../components/views/MakeAvatar";
import MessageUserButton from "../../components/views/MessageUserButton";
import OnlineDot from "../../components/views/OnlineDot";
import RelativeTime from "../../components/views/RelativeTime";
import LoadingHeart from "../../components/views/loaders/Heart";
import Page from "../../components/containers/Page";
import StarterModal from "../../components/modals/Starter";
import SubscribeColumn from "../../components/SubscribeColumn";
import Vent from "../../components/Vent";

import { UserContext } from "../../context";
import type {
  Comment as CommentType,
  Question as QuestionType,
  UserBasicInfo,
  Vent as VentType,
} from "../../types";

import {
  askQuestion,
  getQuestion,
  selectQuestionPlaceholder,
} from "../../components/Question/util";
import { commentPath } from "../../seo/slug";
import { startConversation } from "../../components/Vent/util";
import {
  blockUser,
  calculateKarma,
  capitolizeFirstChar,
  getIsMobileOrTablet,
  getIsUserOnline,
  getUserBasicInfo,
  hasUserBlockedUser,
  isUserKarmaSufficient,
  profileHref,
  readSearchParam,
  useIsMounted,
  userSignUpProgressFunction,
} from "../../util";
import {
  followOrUnfollowUser,
  getIsFollowing,
  getUser,
  getUsersComments,
  getUsersQuestions,
  getUsersVents,
  updateDefaultProfileSection,
} from "./util";

const readProfileSection = (value: unknown) => {
  if (value === "comments") return "comments";
  if (value === "questions") return "questions";
  return "posts";
};

const readProfileSectionFromSearch = (search: string) => {
  if (!search) return "";
  const raw = search.charAt(0) === "?" ? search.slice(1) : search;
  const section = new URLSearchParams(raw).get("section");
  if (section === "comments" || section === "questions" || section === "posts")
    return section;
  return "";
};

const profileSectionHref = (search: string, section: string) => {
  const userID = readSearchParam(search, "id");
  if (userID) return profileHref(userID) + "&section=" + section;
  return "/profile?section=" + section;
};

function ProfileSection() {
  const isMounted = useIsMounted();
  const { finishSave, startSave, status } = useSaveStatus();
  const { anonymous, user, userBasicInfo: currentUserBasicInfo } =
    useContext(UserContext);

  const navigate = useNavigate();
  const location = useLocation();
  let { search } = location;

  const [activitySection, setActivitySection] = useState(() => {
    const sectionFromSearch = readProfileSectionFromSearch(location.search);
    if (sectionFromSearch) return sectionFromSearch;
    return "posts";
  });
  const [canLoadMoreComments, setCanLoadMoreComments] = useState(false);
  const [canLoadMoreQuestions, setCanLoadMoreQuestions] = useState(false);
  const [canLoadMoreVents, setCanLoadMoreVents] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [isFollowing, setIsFollowing] = useState<boolean>();
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );
  const [isUserOnline, setIsUserOnline] = useState<
    false | { index?: number; last_online?: number; state?: string }
  >(false);
  const [questionString, setQuestionString] = useState("");
  const [questionPlaceholder] = useState(() => selectQuestionPlaceholder());
  const [starterModal, setStarterModal] = useState(false);
  const signUpProgressFunction = userSignUpProgressFunction(
    setStarterModal,
    user
  );
  const [userBasicInfo, setUserBasicInfo] = useState<{
    displayName?: string;
    id?: string;
    server_timestamp?: number;
  }>();
  const [userInfo, setUserInfo] = useState<UserBasicInfo>({});

  const [vents, setVents] = useState<VentType[]>();
  const [comments, setComments] = useState<CommentType[]>();
  const [questions, setQuestions] = useState<QuestionType[]>();
  const scrolledQuestionID = useRef("");
  const sharedQuestionID = readSearchParam(location.search, "question");
  const wantsAsk = readSearchParam(location.search, "ask") === "1";

  search = readSearchParam(search, "id");
  if (!search && user) search = user.uid;

  useEffect(() => {
    let isUserOnlineSubscribe: ReturnType<typeof getIsUserOnline> | undefined;
    setIsMobileOrTablet(getIsMobileOrTablet());

    setUserBasicInfo(undefined);
    setVents(undefined);
    setComments(undefined);
    setQuestions(undefined);
    setCanLoadMoreComments(false);
    setCanLoadMoreQuestions(false);
    setCanLoadMoreVents(false);
    setQuestionString("");
    setIsBlocked(false);

    const sectionFromSearch = readProfileSectionFromSearch(location.search);
    if (sectionFromSearch) setActivitySection(sectionFromSearch);

    if (search) {
      isUserOnlineSubscribe = getIsUserOnline((isUserOnline) => {
        if (isMounted()) setIsUserOnline(isUserOnline);
      }, search);
      getUserBasicInfo((userBasicInfo) => {
        if (isMounted()) setUserBasicInfo(userBasicInfo);
      }, search);
      getUser((userInfo) => {
        if (isMounted()) {
          setUserInfo(userInfo);
          const sectionFromSearch = readProfileSectionFromSearch(
            window.location.search
          );
          if (sectionFromSearch) setActivitySection(sectionFromSearch);
          else
            setActivitySection(
              readProfileSection(userInfo.default_profile_section)
            );
        }

        if (user) getIsFollowing(isMounted, setIsFollowing, user.uid, search);
      }, search);
      if (user && user.uid !== search)
        hasUserBlockedUser(isMounted, user.uid, search, (blocked) => {
          if (isMounted()) setIsBlocked(blocked);
        });
    } else navigate("/");

    getUsersVents(isMounted, search, setCanLoadMoreVents, setVents, []);
    getUsersComments(
      isMounted,
      search,
      setCanLoadMoreComments,
      setComments,
      []
    );
    getUsersQuestions(
      isMounted,
      search,
      setCanLoadMoreQuestions,
      setQuestions,
      []
    );

    return () => {
      if (isUserOnlineSubscribe) off(isUserOnlineSubscribe);
    };
  }, [isMounted, navigate, search, user]);

  useEffect(() => {
    const sectionFromSearch = readProfileSectionFromSearch(location.search);
    if (sectionFromSearch) setActivitySection(sectionFromSearch);
  }, [location.search]);

  useEffect(() => {
    if (!sharedQuestionID || !questions) return;
    if (!questions.some((question) => question.id === sharedQuestionID)) {
      getQuestion(sharedQuestionID).then((question) => {
        if (!isMounted() || !question || question.profileUserID !== search)
          return;
        setQuestions((current) => {
          if (!current) return [question];
          if (current.some((item) => item.id === question.id)) return current;
          return [...current, question];
        });
      });
      return;
    }
    if (scrolledQuestionID.current === sharedQuestionID) return;
    const node = document.getElementById("question-" + sharedQuestionID);
    if (!node) return;
    scrolledQuestionID.current = sharedQuestionID;
    node.scrollIntoView({ block: "center" });
  }, [isMounted, questions, search, sharedQuestionID]);

  const showActivitySection = useCallback(
    (section: string) => {
      const nextSection = readProfileSection(section);
      setActivitySection(nextSection);
      navigate(profileSectionHref(location.search, nextSection), {
        replace: true,
      });
    },
    [location.search, navigate]
  );

  const canAsk = Boolean(
    userBasicInfo &&
      userBasicInfo.displayName &&
      search &&
      (user ? search !== user.uid : true) &&
      !isBlocked
  );
  const askForm = canAsk && userBasicInfo && (
    <Container className="flex-col bg-surface rounded-lg p-4 gap-2">
      {wantsAsk ? (
        <Container className="flex-col gap-2">
          <h2 className="!text-primary font-bold text-[26px]">
            What do you want to ask{" "}
            {capitolizeFirstChar(userBasicInfo.displayName)}?
          </h2>
          <p>Ask anonymously. They won't see your name.</p>
        </Container>
      ) : (
        <label htmlFor="profile-question">Ask a question</label>
      )}
      <AutoTextArea
        className="w-full"
        id="profile-question"
        minRows={wantsAsk ? 4 : 2}
        onChange={(event) => {
          if (signUpProgressFunction) {
            signUpProgressFunction();
            return;
          }
          if (event.target.value.length > 500)
            return message.error(
              "Question has a maximum of 500 characters"
            );
          setQuestionString(event.target.value);
        }}
        placeholder={questionPlaceholder}
        value={questionString}
      />
      <Button
        onClick={async () => {
          if (signUpProgressFunction) {
            signUpProgressFunction();
            return;
          }
          if (!user) return;
          if (!isUserKarmaSufficient(currentUserBasicInfo))
            return message.error(
              "Your karma is too low to interact with this"
            );
          if (!questionString.trim()) return;
          const nextQuestion = questionString.trim();
          const sendQuestion = async () => {
            if (isMounted()) setQuestionString("");
            await askQuestion(
              search,
              nextQuestion,
              user,
              setQuestions,
              wantsAsk || anonymous
            );
            if (isMounted()) showActivitySection("questions");
          };
          if (!wantsAsk && !anonymous) {
            modal.confirm({
              title: "Ask with your name",
              content:
                "Anonymous is off, so they will see your name. Are you sure you would like to ask this question?",
              centered: true,
              onOk: sendQuestion,
            });
            return;
          }
          await sendQuestion();
        }}
        size="large"
        type="primary"
      >
        {wantsAsk ? "Ask anonymously" : "Ask"}
      </Button>
    </Container>
  );

  return (
    <Page
      className="p-4"
      id="scrollable-div"
      title={
        userBasicInfo && userBasicInfo.displayName
          ? capitolizeFirstChar(userBasicInfo.displayName) +
            "'s Profile | Vent With Strangers"
          : null
      }
    >
      {!userBasicInfo && <LoadingHeart />}
      {userBasicInfo && (
      <Container className="flex-1 w-full">
        <Container
          className="flex-col flex-1 gap-4"
          style={{
            maxWidth: isMobileOrTablet ? "" : "calc(100% - 316px)",
          }}
        >
          {wantsAsk && askForm}
          {search && (
            <Container className="flex-col w-full overflow-hidden bg-surface p-4 gap-2 rounded-lg">
              <Container className="w-full items-start gap-4">
                <MakeAvatar
                  displayName={userBasicInfo.displayName}
                  size="large"
                  userBasicInfo={userBasicInfo}
                />
                <Container className="flex-col flex-1">
                  <Container className="items-center gap-2">
                    <OnlineDot
                      isUserOnline={isUserOnline ? isUserOnline.state : undefined}
                    />
                    <h1 className="truncate">
                      {capitolizeFirstChar(userBasicInfo.displayName)}
                    </h1>
                    <KarmaBadge userBasicInfo={userBasicInfo} />
                  </Container>
                  <p>{calculateKarma(userBasicInfo)} Karma Points</p>
                </Container>
              </Container>

              {(Boolean(
                dayjs().year() - dayjs(userInfo.birth_date).year()
              ) ||
                userInfo.gender ||
                userInfo.pronouns ||
                userBasicInfo.server_timestamp) && (
                <Container className="flex flex-wrap gap-4">
                  {Boolean(
                    dayjs().year() - dayjs(userInfo.birth_date).year()
                  ) && (
                    <Container className="flex-col">
                      <h6>Age</h6>
                      <p>
                        {dayjs().diff(
                          dayjs(userInfo.birth_date),
                          "years"
                        )}
                      </p>
                    </Container>
                  )}

                  {userInfo.gender && (
                    <Container className="flex-col">
                      <h6>Gender</h6>
                      <p>{userInfo.gender}</p>
                    </Container>
                  )}
                  {userInfo.pronouns && (
                    <Container className="flex-col">
                      <h6>Pronouns</h6>
                      <p>{userInfo.pronouns}</p>
                    </Container>
                  )}
                  {userBasicInfo.server_timestamp && (
                    <Container className="flex-col">
                      <h6>Created Account</h6>
                      <p>
                        {dayjs(userBasicInfo.server_timestamp).format(
                          "MMMM D YYYY"
                        )}
                      </p>
                    </Container>
                  )}
                </Container>
              )}

              {userInfo.bio && (
                <Container className="flex-col">
                  <h6>Bio</h6>
                  <p className="break-words overflow-hidden text-secondary fill-secondary">{userInfo.bio}</p>
                </Container>
              )}

              {userBasicInfo.displayName &&
                search &&
                (user ? search !== user.uid : true) && (
                  <Container className="w-full flex-wrap items-center justify-between gap-2">
                    <MessageUserButton
                      onBlocked={() => {
                        const signUpProgressFunction =
                          userSignUpProgressFunction(setStarterModal, user);
                        if (signUpProgressFunction) {
                          signUpProgressFunction();
                          return true;
                        }
                        return false;
                      }}
                      user={user}
                      userID={search}
                    />
                    <Button
                      onClick={() => {
                        if (signUpProgressFunction) {
                          signUpProgressFunction();
                          return;
                        }
                        if (!user) return;

                        followOrUnfollowUser(
                          isMounted,
                          !isFollowing,
                          setIsFollowing,
                          user.uid,
                          userBasicInfo.id
                        );
                      }}
                    >
                      <FontAwesomeIcon
                        className="mr-2"
                        icon={faMeteor}
                      />
                      {isFollowing ? "Unfollow" : "Follow"}
                    </Button>
                  </Container>
                )}

              <Container className="w-full items-center justify-between">
                <Container>
                  {isUserOnline &&
                    (isUserOnline.index || isUserOnline.last_online) && (
                      <p>
                        Last Seen:{" "}
                        <RelativeTime
                          inline
                          timestamp={
                            isUserOnline.last_online
                              ? isUserOnline.last_online
                              : isUserOnline.index
                          }
                        />
                      </p>
                    )}
                </Container>
                {userBasicInfo.displayName &&
                  search &&
                  user &&
                  search !== user.uid && (
                    <Dropdown
                      menu={{
                        items: [
                          {
                            key: "block",
                            label: "Block Person",
                            onClick: () => {
                              modal.confirm({
                                title: "Block User",
                                content:
                                  "Blocking this user will remove you from all conversations with this user and you will no longer see any of their vents or comments. Are you sure you would like to block this user?",
                                centered: true,
                                onOk: () => {
                                  blockUser(user.uid, search);
                                },
                              });
                            },
                          },
                        ],
                      }}
                      placement="bottomRight"
                      trigger={["click"]}
                    >
                      <Button aria-label="Profile options" type="text">
                        <FontAwesomeIcon
                          className="text-muted"
                          icon={faEllipsisVertical}
                        />
                      </Button>
                    </Dropdown>
                  )}
              </Container>
            </Container>
          )}
          {!wantsAsk && askForm}

          <h2 className="!text-primary font-bold text-[26px]">Activity</h2>
          {user && search === user.uid && (
            <Container className="flex-col bg-surface rounded-lg p-4 gap-2">
              <Container className="items-center">
                <p>Default when people visit</p>
                <SaveStatus status={status} />
              </Container>
              <Radio.Group
                onChange={async (event) => {
                  if (isMounted())
                    setUserInfo((oldInfo) => ({
                      ...oldInfo,
                      default_profile_section: event.target.value,
                    }));
                  startSave();
                  await updateDefaultProfileSection(event.target.value, user.uid);
                  if (isMounted()) finishSave();
                }}
                value={readProfileSection(userInfo.default_profile_section)}
              >
                <Radio value="posts">Posts</Radio>
                <Radio value="comments">Comments</Radio>
                <Radio value="questions">Questions</Radio>
              </Radio.Group>
            </Container>
          )}
          <Container className="overflow-hidden flex-col bg-surface rounded-lg">
            <Tabs
              activeKey={activitySection}
              items={[
                { key: "posts", label: "Posts" },
                { key: "comments", label: "Comments" },
                { key: "questions", label: "Questions" },
              ]}
              onChange={showActivitySection}
            />
          </Container>
          {activitySection === "posts" && vents && (
            <InfiniteScroll
              dataLength={vents.length}
              endMessage={
                vents.length !== 0 ? (
                  <p className="!text-primary text-center mt-4">
                    You have seen every post.
                  </p>
                ) : (
                  <div />
                )
              }
              hasMore={canLoadMoreVents}
              loader={<LoadingHeart />}
              next={() => {
                if (!vents.length) return;
                getUsersVents(
                  isMounted,
                  search,
                  setCanLoadMoreVents,
                  setVents,
                  vents
                );
              }}
              scrollableTarget="scrollable-div"
              style={{ overflow: "visible" }}
            >
              <Space className="w-full" orientation="vertical" size="middle">
                {vents &&
                  vents.map((vent, index) => (
                    <Vent
                      key={index}
                      navigate={navigate}
                      previewMode={true}
                      ventID={vent.id}
                      ventInit={vent}
                    />
                  ))}
                {vents && vents.length === 0 && (
                  <EmptyState>No vents found.</EmptyState>
                )}
              </Space>
            </InfiniteScroll>
          )}
          {activitySection === "comments" && (
            <Container className="w-full flex-col">
              {comments && comments.length > 0 && (
                <Container className="flex-col bg-surface rounded-lg p-4">
                  {comments &&
                    comments.map((comment, index) => {
                      return (
                        <Container className="flex-col" key={index}>
                          <Comment
                            arrayLength={comments.length}
                            commentID={comment.id}
                            commentIndex={index}
                            comment2={comment}
                          />
                          <Link
                            to={
                              comment.ventID && comment.id
                                ? commentPath(comment.ventID, comment.id)
                                : "/vent/" + comment.ventID + "/"
                            }
                          >
                            View vent
                          </Link>
                        </Container>
                      );
                    })}
                </Container>
              )}
              {comments && comments.length === 0 && (
                <EmptyState>No comments found.</EmptyState>
              )}
              {canLoadMoreComments && comments && comments.length > 0 && (
                <LoadMoreButton
                  onClick={() =>
                    getUsersComments(
                      isMounted,
                      search,
                      setCanLoadMoreComments,
                      setComments,
                      comments
                    )
                  }
                >
                  Load More Comments
                </LoadMoreButton>
              )}
            </Container>
          )}
          {activitySection === "questions" && (
            <Container className="w-full flex-col">
              {questions && questions.length > 0 && (
                <Space className="w-full" orientation="vertical" size="middle">
                  {questions.map((question) => (
                    <Question
                      key={question.id}
                      question={question}
                      setQuestions={setQuestions}
                    />
                  ))}
                </Space>
              )}
              {questions && questions.length === 0 && (
                <EmptyState>No questions found.</EmptyState>
              )}
              {canLoadMoreQuestions && questions && questions.length > 0 && (
                <LoadMoreButton
                  onClick={() =>
                    getUsersQuestions(
                      isMounted,
                      search,
                      setCanLoadMoreQuestions,
                      setQuestions,
                      questions
                    )
                  }
                >
                  Load More Questions
                </LoadMoreButton>
              )}
            </Container>
          )}
          {((!vents && activitySection === "posts") ||
            (!comments && activitySection === "comments") ||
            (!questions && activitySection === "questions")) && (
            <LoadingHeart />
          )}
        </Container>

        <SubscribeColumn />
      </Container>
      )}
      {starterModal && (
        <StarterModal
          activeModal={starterModal}
          setActiveModal={setStarterModal}
        />
      )}
    </Page>
  );
}

export default ProfileSection;
