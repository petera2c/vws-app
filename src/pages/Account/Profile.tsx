import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { off } from "../../db/database";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import InfiniteScroll from "react-infinite-scroll-component";
import TextArea from "react-textarea-autosize";
import { Button, Dropdown, Modal, Space, message } from "antd";

import { faBaby } from "@fortawesome/free-solid-svg-icons";
import { faComments } from "@fortawesome/free-solid-svg-icons";
import { faMeteor } from "@fortawesome/free-solid-svg-icons";
import { faEllipsisVertical } from "@fortawesome/free-solid-svg-icons";
import { faChampagneGlasses } from "@fortawesome/free-solid-svg-icons";
import { faLandmark } from "@fortawesome/free-solid-svg-icons";
import { faPersonPraying } from "@fortawesome/free-solid-svg-icons";
import { faSchool } from "@fortawesome/free-solid-svg-icons";
import { faUserLock } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Comment from "../../components/Comment";
import Container from "../../components/containers/Container";
import EmptyState from "../../components/EmptyState";
import KarmaBadge from "../../components/views/KarmaBadge";
import Question from "../../components/Question";
import MakeAvatar from "../../components/views/MakeAvatar";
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

import { askQuestion } from "../../components/Question/util";
import { startConversation } from "../../components/Vent/util";
import {
  educationList,
  kidsList,
  partyingList,
  politicalBeliefsList,
} from "../../PersonalOptions";
import {
  blockUser,
  calculateKarma,
  capitolizeFirstChar,
  getIsMobileOrTablet,
  getIsUserOnline,
  getUserBasicInfo,
  hasUserBlockedUser,
  isUserKarmaSufficient,
  useIsMounted,
  userSignUpProgress,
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

dayjs.extend(relativeTime);

const readProfileSection = (value: unknown) => {
  if (value === "comments") return "comments";
  if (value === "questions") return "questions";
  return "posts";
};

function ProfileSection() {
  const isMounted = useIsMounted();
  const { user, userBasicInfo: currentUserBasicInfo } = useContext(UserContext);

  const navigate = useNavigate();
  const location = useLocation();
  let { search } = location;

  const [activitySection, setActivitySection] = useState("posts");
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
  const [starterModal, setStarterModal] = useState(false);
  const [userBasicInfo, setUserBasicInfo] = useState<{
    displayName?: string;
    id?: string;
    server_timestamp?: number;
  }>({});
  const [userInfo, setUserInfo] = useState<UserBasicInfo>({});

  const [vents, setVents] = useState<VentType[]>([]);
  const [comments, setComments] = useState<CommentType[]>([]);
  const [questions, setQuestions] = useState<QuestionType[]>([]);

  if (search) search = search.substring(1);
  if (!search && user) search = user.uid;

  const isActive = (page: boolean) => {
    if (page) return " active";
    else return "";
  };

  useEffect(() => {
    let isUserOnlineSubscribe: ReturnType<typeof getIsUserOnline> | undefined;
    setIsMobileOrTablet(getIsMobileOrTablet());

    setVents([]);
    setComments([]);
    setQuestions([]);
    setCanLoadMoreComments(false);
    setCanLoadMoreQuestions(false);
    setCanLoadMoreVents(false);
    setQuestionString("");
    setIsBlocked(false);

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
          setActivitySection(readProfileSection(userInfo.default_profile_section));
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
      [],
      Boolean(user && search === user.uid)
    );

    return () => {
      if (isUserOnlineSubscribe) off(isUserOnlineSubscribe);
    };
  }, [isMounted, navigate, search, user]);

  return (
    <Page
      className="p-4"
      id="scrollable-div"
      title={
        userBasicInfo && userBasicInfo.displayName
          ? capitolizeFirstChar(userBasicInfo.displayName) +
            "'s Profile and Recent Activity"
          : null
      }
    >
      <Container className="flex-1 w-full">
        <Container
          className="flex-col flex-1 gap-4"
          style={{
            maxWidth: isMobileOrTablet ? "" : "calc(100% - 316px)",
          }}
        >
          {search && (
            <Container className="flex-col w-full overflow-hidden bg-surface p-4 gap-2 rounded-lg">
              <Container className="w-full items-center justify-center">
                <MakeAvatar
                  displayName={userBasicInfo.displayName}
                  size="large"
                  userBasicInfo={userBasicInfo}
                />
              </Container>

              <Container className="flex shrink-0 flex-wrap gap-4">
                <Container className="flex-col">
                  <Container className="items-center gap-2">
                    {isUserOnline && isUserOnline.state === "online" && (
                      <div className="shrink-0 size-4 rounded-full bg-online" />
                    )}
                    <h1 className="truncate">
                      {capitolizeFirstChar(userBasicInfo.displayName)}
                    </h1>
                    <KarmaBadge userBasicInfo={userBasicInfo} />
                  </Container>
                  <p>{calculateKarma(userBasicInfo)} Karma Points</p>
                </Container>

                {(Boolean(
                  dayjs().year() - dayjs(userInfo.birth_date).year()
                ) ||
                  userInfo.gender ||
                  userInfo.pronouns) && (
                  <Container>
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
                      <Container className="flex-col ml-2">
                        <h6>Gender</h6>
                        <p>{userInfo.gender}</p>
                      </Container>
                    )}
                    {userInfo.pronouns && (
                      <Container className="flex-col ml-2">
                        <h6>Pronouns</h6>
                        <p>{userInfo.pronouns}</p>
                      </Container>
                    )}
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

              {userInfo.bio && (
                <Container className="flex-col">
                  <h6>Bio</h6>
                  <p className="break-all overflow-hidden text-secondary fill-secondary">{userInfo.bio}</p>
                </Container>
              )}

              {(userInfo.education !== undefined ||
                userInfo.kids !== undefined ||
                userInfo.partying !== undefined ||
                userInfo.politics !== undefined ||
                userInfo.religion !== undefined) && (
                <Container className="flex shrink-0 flex-wrap gap-2">
                  {userInfo.education !== undefined && (
                    <Container className="border border-line [&.active]:border-accent items-center px-2 py-1 rounded">
                      <FontAwesomeIcon className="mr-2" icon={faSchool} />
                      <p>
                        {typeof userInfo.education === "number"
                          ? educationList[userInfo.education]
                          : userInfo.education}
                      </p>
                    </Container>
                  )}
                  {userInfo.kids !== undefined && (
                    <Container className="border border-line [&.active]:border-accent items-center px-2 py-1 rounded">
                      <FontAwesomeIcon className="mr-2" icon={faBaby} />
                      <p>
                        {typeof userInfo.kids === "number"
                          ? kidsList[userInfo.kids]
                          : userInfo.kids}
                      </p>
                    </Container>
                  )}
                  {userInfo.partying !== undefined && (
                    <Container className="border border-line [&.active]:border-accent items-center px-2 py-1 rounded">
                      <FontAwesomeIcon className="mr-2" icon={faChampagneGlasses} />
                      <p>
                        {typeof userInfo.partying === "number"
                          ? partyingList[userInfo.partying]
                          : userInfo.partying}
                      </p>
                    </Container>
                  )}
                  {userInfo.politics !== undefined && (
                    <Container className="border border-line [&.active]:border-accent items-center px-2 py-1 rounded">
                      <FontAwesomeIcon className="mr-2" icon={faLandmark} />
                      <p>
                        {typeof userInfo.politics === "number"
                          ? politicalBeliefsList[userInfo.politics]
                          : userInfo.politics}
                      </p>
                    </Container>
                  )}
                  {userInfo.religion !== undefined && (
                    <Container className="border border-line [&.active]:border-accent items-center px-2 py-1 rounded">
                      <FontAwesomeIcon className="mr-2" icon={faPersonPraying} />
                      <p>{userInfo.religion}</p>
                    </Container>
                  )}
                </Container>
              )}
              {userBasicInfo.displayName &&
                search &&
                (user ? search !== user.uid : true) && (
                  <Container className="items-center justify-between">
                    <Container
                      className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent shrink-0 flex-wrap px-4 py-2 rounded-lg"
                      onClick={() => {
                        const userInteractionIssues = userSignUpProgress(user);

                        if (userInteractionIssues) {
                          if (userInteractionIssues === "NSI")
                            setStarterModal(true);
                          return;
                        }

                        startConversation(navigate, user, search);
                      }}
                    >
                      <FontAwesomeIcon className="mr-2" icon={faComments} />
                      <p className="!text-inherit truncate">
                        Message {capitolizeFirstChar(userBasicInfo.displayName)}
                      </p>
                    </Container>
                    <Container
                      className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent shrink-0 flex-wrap px-4 py-2 rounded-lg"
                      onClick={() => {
                        const userInteractionIssues = userSignUpProgress(user);

                        if (userInteractionIssues) {
                          if (userInteractionIssues === "NSI")
                            setStarterModal(true);
                          return;
                        }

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
                        size="2x"
                      />
                      <p className="!text-inherit truncate">
                        {isFollowing ? "Unfollow" : "Follow"}{" "}
                        {capitolizeFirstChar(userBasicInfo.displayName)}
                      </p>
                    </Container>
                  </Container>
                )}

              <Container className="w-full items-center justify-between">
                <Container>
                  {isUserOnline &&
                    (isUserOnline.index || isUserOnline.last_online) && (
                      <p>
                        Last Seen:{" "}
                        {dayjs(
                          isUserOnline.last_online
                            ? isUserOnline.last_online
                            : isUserOnline.index
                        ).fromNow()}
                      </p>
                    )}
                </Container>
                {userBasicInfo.displayName &&
                  search &&
                  user &&
                  search !== user.uid && (
                    <Dropdown
                      popupRender={() => (
                        <Container className="flex-col w-full bg-surface border border-line [&.active]:border-accent px-4 py-2 rounded-lg">
                          <Container
                            className="cursor-pointer text-secondary hover:text-accent items-center"
                            onClick={(e) => {
                              e.preventDefault();
                              Modal.confirm({
                                title: "Block User",
                                content:
                                  "Blocking this user will remove you from all conversations with this user and you will no longer see any of their vents or comments. Are you sure you would like to block this user?",
                                centered: true,
                                onOk: () => {
                                  blockUser(user.uid, search);
                                },
                              });
                            }}
                          >
                            <p className=" flex-1">Block Person</p>
                            <FontAwesomeIcon
                              className="ml-2"
                              icon={faUserLock}
                            />
                          </Container>
                        </Container>
                      )}
                      placement="bottomRight"
                      trigger={["click"]}
                    >
                      <FontAwesomeIcon
                        className="cursor-pointer text-muted"
                        icon={faEllipsisVertical}
                        size="2x"
                        style={{ width: "50px" }}
                      />
                    </Dropdown>
                  )}
              </Container>
              {userBasicInfo.displayName &&
                search &&
                (user ? search !== user.uid : true) &&
                !isBlocked && (
                  <Container className="flex-col w-full gap-2">
                    <h6>Ask a question</h6>
                    <TextArea
                      className="w-full py-2 px-4 rounded"
                      minRows={2}
                      onChange={(event) => {
                        const userInteractionIssues = userSignUpProgress(user);
                        if (userInteractionIssues) {
                          if (userInteractionIssues === "NSI")
                            setStarterModal(true);
                          return;
                        }
                        if (event.target.value.length > 500)
                          return message.error(
                            "Question has a maximum of 500 characters"
                          );
                        setQuestionString(event.target.value);
                      }}
                      placeholder="Ask something :)"
                      value={questionString}
                    />
                    <Button
                      onClick={async () => {
                        const userInteractionIssues = userSignUpProgress(user);
                        if (userInteractionIssues) {
                          if (userInteractionIssues === "NSI")
                            setStarterModal(true);
                          return;
                        }
                        if (!user) return;
                        if (!isUserKarmaSufficient(currentUserBasicInfo))
                          return message.error(
                            "Your karma is too low to interact with this"
                          );
                        if (!questionString.trim()) return;
                        await askQuestion(
                          search,
                          questionString.trim(),
                          user
                        );
                        if (isMounted()) setQuestionString("");
                      }}
                      size="large"
                      type="primary"
                    >
                      Ask
                    </Button>
                  </Container>
                )}
            </Container>
          )}

          <h2 className="!text-primary font-bold text-[26px]">Activity</h2>
          {user && search === user.uid && (
            <Container className="flex-col bg-surface rounded-lg p-4 gap-2">
              <h6>Default when people visit</h6>
              <Container className="gap-2 flex shrink-0 flex-wrap">
                <Button
                  className={
                    "text-secondary fill-secondary border border-line [&.active]:border-accent px-2 py-1 rounded " +
                    (readProfileSection(userInfo.default_profile_section) ===
                    "posts"
                      ? "!text-accent !fill-accent active"
                      : "")
                  }
                  onClick={async () => {
                    await updateDefaultProfileSection("posts", user.uid);
                    if (isMounted())
                      setUserInfo((oldInfo) => ({
                        ...oldInfo,
                        default_profile_section: "posts",
                      }));
                  }}
                >
                  Posts
                </Button>
                <Button
                  className={
                    "text-secondary fill-secondary border border-line [&.active]:border-accent px-2 py-1 rounded " +
                    (readProfileSection(userInfo.default_profile_section) ===
                    "comments"
                      ? "!text-accent !fill-accent active"
                      : "")
                  }
                  onClick={async () => {
                    await updateDefaultProfileSection("comments", user.uid);
                    if (isMounted())
                      setUserInfo((oldInfo) => ({
                        ...oldInfo,
                        default_profile_section: "comments",
                      }));
                  }}
                >
                  Comments
                </Button>
                <Button
                  className={
                    "text-secondary fill-secondary border border-line [&.active]:border-accent px-2 py-1 rounded " +
                    (readProfileSection(userInfo.default_profile_section) ===
                    "questions"
                      ? "!text-accent !fill-accent active"
                      : "")
                  }
                  onClick={async () => {
                    await updateDefaultProfileSection("questions", user.uid);
                    if (isMounted())
                      setUserInfo((oldInfo) => ({
                        ...oldInfo,
                        default_profile_section: "questions",
                      }));
                  }}
                >
                  Questions
                </Button>
              </Container>
            </Container>
          )}
          <Container className="overflow-hidden flex-col bg-surface rounded-lg">
            <Container>
              <Container
                className={
                  "w-1/3 cursor-pointer text-secondary border-b-2 border-line hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent items-center justify-center py-4" +
                  isActive(activitySection === "posts")
                }
                onClick={() => setActivitySection("posts")}
              >
                <h5 className="text-center !text-inherit">Posts</h5>
              </Container>
              <Container
                className={
                  "w-1/3 cursor-pointer text-secondary border-b-2 border-line hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent items-center justify-center py-4" +
                  isActive(activitySection === "comments")
                }
                onClick={() => {
                  setActivitySection("comments");
                }}
              >
                <h5 className="text-center !text-inherit">Comments</h5>
              </Container>
              <Container
                className={
                  "w-1/3 cursor-pointer text-secondary border-b-2 border-line hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent items-center justify-center py-4" +
                  isActive(activitySection === "questions")
                }
                onClick={() => {
                  setActivitySection("questions");
                }}
              >
                <h5 className="text-center !text-inherit">Questions</h5>
              </Container>
            </Container>
          </Container>
          {activitySection === "posts" && (
            <InfiniteScroll
              dataLength={vents.length}
              endMessage={
                vents.length !== 0 ? (
                  <p className="!text-primary text-center mt-4">
                    <b>Yay! You have seen it all</b>
                  </p>
                ) : (
                  <div />
                )
              }
              hasMore={canLoadMoreVents}
              loader={
                <Container className="w-full items-center justify-center">
                  <LoadingHeart />
                </Container>
              }
              next={() =>
                getUsersVents(
                  isMounted,
                  search,
                  setCanLoadMoreVents,
                  setVents,
                  vents
                )
              }
              scrollableTarget="scrollable-div"
            >
              <Space className="w-full" direction="vertical" size="middle">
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
                        <Link key={index} to={"/vent/" + comment.ventID + "/"}>
                          <Comment
                            arrayLength={comments.length}
                            commentID={comment.id}
                            commentIndex={index}
                            comment2={comment}
                            key={index}
                          />
                        </Link>
                      );
                    })}
                </Container>
              )}
              {comments && comments.length === 0 && (
                <EmptyState>No comments found.</EmptyState>
              )}
              {canLoadMoreComments && comments.length > 0 && (
                <Button
                  block
                  className="mt-4"
                  onClick={() =>
                    getUsersComments(
                      isMounted,
                      search,
                      setCanLoadMoreComments,
                      setComments,
                      comments
                    )
                  }
                  size="large"
                  type="primary"
                >
                  Load More Comments
                </Button>
              )}
            </Container>
          )}
          {activitySection === "questions" && (
            <Container className="w-full flex-col">
              {questions && questions.length > 0 && (
                <Space className="w-full" direction="vertical" size="middle">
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
              {canLoadMoreQuestions && questions.length > 0 && (
                <Button
                  block
                  className="mt-4"
                  onClick={() =>
                    getUsersQuestions(
                      isMounted,
                      search,
                      setCanLoadMoreQuestions,
                      setQuestions,
                      questions,
                      Boolean(user && search === user.uid)
                    )
                  }
                  size="large"
                  type="primary"
                >
                  Load More Questions
                </Button>
              )}
            </Container>
          )}
          {((!vents && activitySection === "posts") ||
            (!comments && activitySection === "comments")) && (
            <Container className="w-full items-center justify-center">
              <LoadingHeart />
            </Container>
          )}
        </Container>

        <SubscribeColumn slot="8314288538" />
      </Container>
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
