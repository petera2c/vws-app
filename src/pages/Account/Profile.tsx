import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { off } from "../../db/database";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import InfiniteScroll from "react-infinite-scroll-component";
import loadable from "@loadable/component";
import { Button, Dropdown, Space } from "antd";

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
import ConfirmAlertModal from "../../components/modals/ConfirmAlert";
import Container from "../../components/containers/Container";
import KarmaBadge from "../../components/views/KarmaBadge";
import LoadingHeart from "../../components/views/loaders/Heart";
import Page from "../../components/containers/Page";
import StarterModal from "../../components/modals/Starter";
import SubscribeColumn from "../../components/SubscribeColumn";
import Vent from "../../components/Vent";

import { UserContext } from "../../context";
import type {
  Comment as CommentType,
  UserBasicInfo,
  Vent as VentType,
} from "../../types";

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
  useIsMounted,
  userSignUpProgress,
} from "../../util";
import {
  followOrUnfollowUser,
  getIsFollowing,
  getUser,
  getUsersComments,
  getUsersVents,
} from "./util";

const MakeAvatar = loadable(() => import("../../components/views/MakeAvatar"));

dayjs.extend(relativeTime);

function ProfileSection() {
  const isMounted = useIsMounted();
  const { user } = useContext(UserContext);

  const navigate = useNavigate();
  const location = useLocation();
  let { search } = location;

  const [blockModal, setBlockModal] = useState(false);
  const [canLoadMoreComments, setCanLoadMoreComments] = useState(false);
  const [canLoadMoreVents, setCanLoadMoreVents] = useState(false);
  const [isFollowing, setIsFollowing] = useState<boolean>();
  const [isMobileOrTablet, setIsMobileOrTablet] = useState<boolean>();
  const [isUserOnline, setIsUserOnline] = useState<
    false | { index?: number; last_online?: number; state?: string }
  >(false);
  const [postsSection, setPostsSection] = useState(true);
  const [starterModal, setStarterModal] = useState(false);
  const [userBasicInfo, setUserBasicInfo] = useState<{
    displayName?: string;
    id?: string;
    server_timestamp?: number;
  }>({});
  const [userInfo, setUserInfo] = useState<UserBasicInfo>({});

  const [vents, setVents] = useState<VentType[]>([]);
  const [comments, setComments] = useState<CommentType[]>([]);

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
    setCanLoadMoreComments(false);
    setCanLoadMoreVents(false);

    if (search) {
      isUserOnlineSubscribe = getIsUserOnline((isUserOnline) => {
        if (isMounted()) setIsUserOnline(isUserOnline);
      }, search);
      getUserBasicInfo((userBasicInfo) => {
        if (isMounted()) setUserBasicInfo(userBasicInfo);
      }, search);
      getUser((userInfo) => {
        if (isMounted()) setUserInfo(userInfo);

        if (user) getIsFollowing(isMounted, setIsFollowing, user.uid, search);
      }, search);
    } else navigate("/");

    getUsersVents(isMounted, search, setCanLoadMoreVents, setVents, []);
    getUsersComments(
      isMounted,
      search,
      setCanLoadMoreComments,
      setComments,
      []
    );

    return () => {
      if (isUserOnlineSubscribe) off(isUserOnlineSubscribe);
    };
  }, [isMounted, navigate, search, user]);

  return (
    <Page
      className="pa16"
      id="scrollable-div"
      title={
        userBasicInfo && userBasicInfo.displayName
          ? capitolizeFirstChar(userBasicInfo.displayName) +
            "'s Profile and Recent Activity"
          : null
      }
    >
      <Container className="flex-fill x-fill">
        <Container
          className="column flex-fill gap16"
          style={{
            maxWidth: isMobileOrTablet ? "" : "calc(100% - 316px)",
          }}
        >
          {search && (
            <Container className="column x-fill ov-hidden bg-surface pa16 gap8 br8">
              <Container className="x-fill full-center">
                <MakeAvatar
                  displayName={userBasicInfo.displayName}
                  size="large"
                  userBasicInfo={userBasicInfo}
                />
              </Container>

              <Container className="wrap gap16">
                <Container className="column">
                  <Container className="align-center gap8">
                    {isUserOnline && isUserOnline.state === "online" && (
                      <div className="online-dot" />
                    )}
                    <h1 className="ellipsis">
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
                      <Container className="column">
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
                      <Container className="column ml8">
                        <h6>Gender</h6>
                        <p>{userInfo.gender}</p>
                      </Container>
                    )}
                    {userInfo.pronouns && (
                      <Container className="column ml8">
                        <h6>Pronouns</h6>
                        <p>{userInfo.pronouns}</p>
                      </Container>
                    )}
                  </Container>
                )}
                {userBasicInfo.server_timestamp && (
                  <Container className="column">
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
                <Container className="column">
                  <h6>Bio</h6>
                  <p className="break-word grey-1">{userInfo.bio}</p>
                </Container>
              )}

              {(userInfo.education !== undefined ||
                userInfo.kids !== undefined ||
                userInfo.partying !== undefined ||
                userInfo.politics !== undefined ||
                userInfo.religion !== undefined) && (
                <Container className="wrap gap8">
                  {userInfo.education !== undefined && (
                    <Container className="border-all align-center px8 py4 br4">
                      <FontAwesomeIcon className="mr8" icon={faSchool} />
                      <p>
                        {typeof userInfo.education === "number"
                          ? educationList[userInfo.education]
                          : userInfo.education}
                      </p>
                    </Container>
                  )}
                  {userInfo.kids !== undefined && (
                    <Container className="border-all align-center px8 py4 br4">
                      <FontAwesomeIcon className="mr8" icon={faBaby} />
                      <p>
                        {typeof userInfo.kids === "number"
                          ? kidsList[userInfo.kids]
                          : userInfo.kids}
                      </p>
                    </Container>
                  )}
                  {userInfo.partying !== undefined && (
                    <Container className="border-all align-center px8 py4 br4">
                      <FontAwesomeIcon className="mr8" icon={faChampagneGlasses} />
                      <p>
                        {typeof userInfo.partying === "number"
                          ? partyingList[userInfo.partying]
                          : userInfo.partying}
                      </p>
                    </Container>
                  )}
                  {userInfo.politics !== undefined && (
                    <Container className="border-all align-center px8 py4 br4">
                      <FontAwesomeIcon className="mr8" icon={faLandmark} />
                      <p>
                        {typeof userInfo.politics === "number"
                          ? politicalBeliefsList[userInfo.politics]
                          : userInfo.politics}
                      </p>
                    </Container>
                  )}
                  {userInfo.religion !== undefined && (
                    <Container className="border-all align-center px8 py4 br4">
                      <FontAwesomeIcon className="mr8" icon={faPersonPraying} />
                      <p>{userInfo.religion}</p>
                    </Container>
                  )}
                </Container>
              )}
              {userBasicInfo.displayName &&
                search &&
                (user ? search !== user.uid : true) && (
                  <Container className="align-center justify-between">
                    <Container
                      className="button-2 wrap px16 py8 br8"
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
                      <FontAwesomeIcon className="mr8" icon={faComments} />
                      <p className="ic ellipsis">
                        Message {capitolizeFirstChar(userBasicInfo.displayName)}
                      </p>
                    </Container>
                    <Container
                      className="button-2 wrap px16 py8 br8"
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
                        className="mr8"
                        icon={faMeteor}
                        size="2x"
                      />
                      <p className="ic ellipsis">
                        {isFollowing ? "Unfollow" : "Follow"}{" "}
                        {capitolizeFirstChar(userBasicInfo.displayName)}
                      </p>
                    </Container>
                  </Container>
                )}

              <Container className="x-fill align-center justify-between">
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
                        <Container className="column x-fill bg-surface border-all px16 py8 br8">
                          <Container
                            className="button-8 clickable align-center"
                            onClick={(e) => {
                              e.preventDefault();
                              setBlockModal(!blockModal);
                            }}
                          >
                            <p className=" flex-fill">Block Person</p>
                            <FontAwesomeIcon
                              className="ml8"
                              icon={faUserLock}
                            />
                          </Container>
                        </Container>
                      )}
                      placement="bottomRight"
                      trigger={["click"]}
                    >
                      <FontAwesomeIcon
                        className="clickable grey-9"
                        icon={faEllipsisVertical}
                        size="2x"
                        style={{ width: "50px" }}
                      />
                    </Dropdown>
                  )}
              </Container>
            </Container>
          )}

          <h2 className="primary bold fs-26">Activity</h2>
          <Container className="ov-hidden column bg-surface br8">
            <Container>
              <Container
                className={
                  "x-50 button-4 clickable full-center py16" +
                  isActive(postsSection)
                }
                onClick={() => setPostsSection(true)}
              >
                <h5 className="tac ic">Posts</h5>
              </Container>
              <Container
                className={
                  "x-50 button-4 clickable full-center py16" +
                  isActive(!postsSection)
                }
                onClick={() => {
                  setPostsSection(false);
                }}
              >
                <h5 className="tac ic">Comments</h5>
              </Container>
            </Container>
          </Container>
          {postsSection && (
            <InfiniteScroll
              dataLength={vents.length}
              endMessage={
                vents.length !== 0 ? (
                  <p className="primary tac mt16">
                    <b>Yay! You have seen it all</b>
                  </p>
                ) : (
                  <div />
                )
              }
              hasMore={canLoadMoreVents}
              loader={
                <Container className="x-fill full-center">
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
              <Space className="x-fill" direction="vertical" size="middle">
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
                {vents && vents.length === 0 && <h4>No vents found.</h4>}
              </Space>
            </InfiniteScroll>
          )}
          {!postsSection && (
            <Container className="x-fill column">
              {comments && comments.length > 0 && (
                <Container className="column bg-surface br8 pa16">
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
              {comments && comments.length === 0 && <h4>No comments found.</h4>}
              {canLoadMoreComments && comments.length > 0 && (
                <Button
                  block
                  className="mt16"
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
          {((!vents && postsSection) || (!comments && !postsSection)) && (
            <Container className="x-fill full-center">
              <LoadingHeart />
            </Container>
          )}
        </Container>

        <SubscribeColumn slot="8314288538" />
      </Container>
      {blockModal && (
        <ConfirmAlertModal
          close={() => setBlockModal(false)}
          message="Blocking this user will remove you from all conversations with this user and you will no longer see any of their vents or comments. Are you sure you would like to block this user?"
          submit={() => {
            blockUser(user.uid, search);
          }}
          title="Block User"
        />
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
