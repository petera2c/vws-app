import React, { useContext, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useState from "react-usestateref";
import { sendEmailVerification } from "../../auth";
import { Button, message, Space } from "antd";

import { faChartLine } from "@fortawesome/free-solid-svg-icons";
import { faBars } from "@fortawesome/free-solid-svg-icons";
import { faBell } from "@fortawesome/free-solid-svg-icons";
import { faCircleNodes } from "@fortawesome/free-solid-svg-icons";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { faGear } from "@fortawesome/free-solid-svg-icons";
import { faComments } from "@fortawesome/free-solid-svg-icons";
import { faBellConcierge } from "@fortawesome/free-solid-svg-icons";
import { faInfo } from "@fortawesome/free-solid-svg-icons";
import { faQuoteLeft } from "@fortawesome/free-solid-svg-icons";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import { faFaceSmile } from "@fortawesome/free-solid-svg-icons";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import { faUserAstronaut } from "@fortawesome/free-solid-svg-icons";
import { faUserGroup } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../containers/Container";
import HandleOutsideClick from "../containers/HandleOutsideClick";
import DisplayName from "../views/DisplayName";
import StarterModal from "../modals/Starter";

import { ThemeContext, UserContext, OnlineUsersContext } from "../../context";

import {
  chatQueueEmptyListener,
  getTotalOnlineUsers,
  getUserAvatars,
  isPageActive,
  signOut2,
  useIsMounted,
} from "../../util";
import {
  conversationsListener,
  newNotificationsListener,
  getUnreadConversations,
  isUserInQueueListener,
  leaveQueue,
  readNotifications,
  resetUnreadConversationCount,
} from "./util";

function Header() {
  const isMounted = useIsMounted();
  const location = useLocation();
  const navigate = useNavigate();
  const { pathname, search } = location;

  const {
    setFirstOnlineUsers,
    setTotalOnlineUsers,
    totalOnlineUsers,
  } = useContext(OnlineUsersContext);
  const { user, userBasicInfo } = useContext(UserContext);
  const { colorScheme } = useContext(ThemeContext);

  const [accountSectionActive, setAccountSectionActive] = useState(false);
  const [isUserInQueue, setIsUserInQueue, isUserInQueueRef] = useState<boolean>();
  const [mobileHeaderActive, setMobileHeaderActive] = useState(false);
  const [notificationCounter, setNotificationCounter] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [queueLength, setQueueLength] = useState(-1);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(
    false
  );
  const [starterModal, setStarterModal] = useState<boolean | string>(false);
  const [unreadConversationsCount, setUnreadConversationsCount] = useState<number>();

  const [ventSearchString, setVentSearchString] = useState(
    pathname.substring(0, 7) === "/search"
      ? search.substring(1, search.length)
      : ""
  );

  useEffect(() => {
    let chatQueueListenerUnsubscribe: (() => void) | undefined;
    let conversationsUnsubscribe: (() => void) | undefined;
    let isUserInQueueUnsubscribe: (() => void) | undefined;
    let newConversationsListenerUnsubscribe: (() => void) | undefined;
    let newNotificationsListenerUnsubscribe: (() => void) | undefined;

    chatQueueListenerUnsubscribe = chatQueueEmptyListener(
      isMounted,
      setQueueLength
    );
    getTotalOnlineUsers((totalOnlineUsers) => {
      if (isMounted()) {
        setTotalOnlineUsers(totalOnlineUsers);
        getUserAvatars(isMounted, setFirstOnlineUsers);
      }
    });

    if (user) {
      if (pathname === "/chat")
        resetUnreadConversationCount(
          isMounted,
          setUnreadConversationsCount,
          user.uid
        );

      conversationsUnsubscribe = conversationsListener(navigate, user.uid);
      isUserInQueueUnsubscribe = isUserInQueueListener(
        isMounted,
        setIsUserInQueue,
        user.uid
      );

      newConversationsListenerUnsubscribe = getUnreadConversations(
        isMounted,
        pathname.substring(0, 7) === "/search",
        pathname,
        setUnreadConversationsCount,
        user.uid
      );
      newNotificationsListenerUnsubscribe = newNotificationsListener(
        isMounted,
        setNotificationCounter,
        setNotifications,
        user
      );
    }

    const cleanup = () => {
      if (conversationsUnsubscribe) conversationsUnsubscribe();
      if (user && isUserInQueueRef.current) leaveQueue(user.uid);

      window.removeEventListener("beforeunload", cleanup);
    };

    window.addEventListener("beforeunload", cleanup);

    return () => {
      cleanup();
      if (chatQueueListenerUnsubscribe) chatQueueListenerUnsubscribe();
      if (isUserInQueueUnsubscribe) isUserInQueueUnsubscribe();
      if (newNotificationsListenerUnsubscribe)
        newNotificationsListenerUnsubscribe();
      if (newConversationsListenerUnsubscribe)
        newConversationsListenerUnsubscribe();
    };
  }, [
    isMounted,
    isUserInQueueRef,
    navigate,
    pathname,
    setFirstOnlineUsers,
    setIsUserInQueue,
    setTotalOnlineUsers,
    unreadConversationsCount,
    user,
  ]);

  return (
    <HandleOutsideClick
      className="sticky top-0 relative column x-fill full-center bg-surface border-top large active shadow-2"
      close={() => {
        setAccountSectionActive(false);
        setMobileHeaderActive(false);
      }}
      style={{ zIndex: 10 }}
    >
      <Container className="x-fill align-center justify-between border-bottom py8 px16">
        <Link to="/">
          <img
            alt="Go Home"
            className="clickable"
            onClick={() => setMobileHeaderActive(false)}
            src={colorScheme === "dark" ? "/svgs/icon-dark.svg" : "/svgs/icon.svg"}
            style={{ height: "50px", width: "50px" }}
          />
        </Link>
        <Container>
          {user && (
            <Link className="relative mr16" to="/notifications">
              <FontAwesomeIcon
                className="clickable blue"
                icon={faBell}
                onClick={() => {
                  setShowNotificationDropdown(!showNotificationDropdown);

                  readNotifications(notifications);
                }}
                size="2x"
              />
              {notificationCounter > 0 && !showNotificationDropdown && (
                <p
                  className="fs-14 bg-red white pa4 br8"
                  style={{
                    position: "absolute",
                    top: "-12px",
                    right: "-12px",
                    pointerEvents: "none",
                    zIndex: 1,
                  }}
                >
                  {notificationCounter}
                </p>
              )}
            </Link>
          )}

          <Container className="full-center border-all active pa8 br4">
            <FontAwesomeIcon
              className="blue"
              icon={faBars}
              onClick={() => {
                setMobileHeaderActive(!mobileHeaderActive);
                setAccountSectionActive(false);
              }}
            />
          </Container>
        </Container>
      </Container>
      {(mobileHeaderActive || pathname.substring(0, 7) === "/search") && (
        <Space align="center" className="bg-surface-muted py4 px8 my8 br4">
          <FontAwesomeIcon
            className="grey-5 mr8"
            icon={faMagnifyingGlass}
            onClick={() => setMobileHeaderActive(false)}
          />
          <input
            autoFocus={pathname.substring(0, 7) === "/search" ? true : false}
            className="no-border bg-surface-muted br4"
            onChange={(e) => {
              setVentSearchString(e.target.value);
              navigate("/search?" + e.target.value);
              setMobileHeaderActive(false);
            }}
            placeholder="Search"
            type="text"
            value={ventSearchString}
          />
        </Space>
      )}
      {mobileHeaderActive && (
        <Space
          align="center"
          className="mobile-header ov-auto shadow-2 pa16"
          direction="vertical"
          onClick={() => setMobileHeaderActive(false)}
          size="large"
          style={{ maxHeight: "70vh" }}
        >
          {user && (
            <Container className="align-center column">
              <Space
                align="center"
                onClick={(e) => {
                  e.stopPropagation();
                  setAccountSectionActive(!accountSectionActive);
                }}
              >
                <DisplayName
                  displayName={user.displayName}
                  isLink={false}
                  noBadgeOnClick
                  noTooltip
                  userBasicInfo={userBasicInfo}
                />
                <FontAwesomeIcon icon={faChevronDown} />
              </Space>
              {accountSectionActive && (
                <Space
                  align="center"
                  className="pt16"
                  direction="vertical"
                  size="middle"
                >
                  <Link
                    className={
                      "flex full-center button-3 " +
                      isPageActive("/profile", pathname)
                    }
                    to="/profile"
                  >
                    <FontAwesomeIcon className="mx8" icon={faCircleNodes} />
                    <p className="ic">Profile</p>
                  </Link>

                  <Link
                    className={
                      "flex full-center button-3 " +
                      isPageActive("/account", pathname)
                    }
                    to="/account"
                  >
                    <FontAwesomeIcon className="mx8" icon={faUser} />
                    <p className="ic">Account</p>
                  </Link>
                  <Link
                    className={
                      "flex full-center button-3 " +
                      isPageActive("/avatar", pathname)
                    }
                    to="/avatar"
                  >
                    <FontAwesomeIcon className="mx8" icon={faUserAstronaut} />
                    <p className="ic">Avatar</p>
                  </Link>

                  <Link
                    className={
                      "flex full-center button-3 " +
                      isPageActive("/settings", pathname)
                    }
                    to="/settings"
                  >
                    <FontAwesomeIcon className="mx8" icon={faGear} />
                    <p className="ic">Settings</p>
                  </Link>
                  <p
                    className="tac fs-14"
                    onClick={() => {
                      signOut2(user.uid);
                    }}
                    role="button"
                  >
                    <FontAwesomeIcon className="mx8" icon={faRightFromBracket} />
                    Sign Out
                  </p>
                </Space>
              )}
            </Container>
          )}

          <Space align="center" direction="vertical" size="middle">
            <Link
              className={
                "flex full-center button-3 " +
                isPageActive("/people-online", pathname)
              }
              to="/people-online"
            >
              <FontAwesomeIcon className="mr8" icon={faUserGroup} />
              <p className="ic">
                {totalOnlineUsers}{" "}
                {totalOnlineUsers === 1 ? "Person" : "People"} Online
              </p>
            </Link>
            <Link
              className={
                "flex full-center button-3 " +
                isPageActive("/vent-to-strangers", pathname)
              }
              to="/vent-to-strangers"
            >
              <FontAwesomeIcon className="mr8" icon={faBellConcierge} />
              <p className="ic">Post a Vent</p>
            </Link>
            <Link
              className={
                "flex full-center button-3 " +
                isPageActive("/trending", pathname) +
                isPageActive("/", pathname)
              }
              to="/trending"
            >
              <FontAwesomeIcon className="mr8" icon={faChartLine} />
              <p className="ic">Trending</p>
            </Link>
            <Link
              className={
                "flex full-center button-3 " + isPageActive("/recent", pathname)
              }
              to="/recent"
            >
              <FontAwesomeIcon className="mr8" icon={faBellConcierge} />
              <p className="ic">Recent</p>
            </Link>
            <Link
              className={
                "button-3 flex full-center relative " +
                isPageActive("/chat", pathname)
              }
              to="/chat"
            >
              <FontAwesomeIcon className="mr8" icon={faComments} />
              <p className="ic">Inbox</p>

              {Boolean(unreadConversationsCount) && (
                <p className="fs-14 bg-red white round ml4 pa4 br4">
                  {unreadConversationsCount}
                </p>
              )}
            </Link>

            <Link
              className={
                "button-3 flex full-center relative " +
                isPageActive("/chat-with-strangers", pathname)
              }
              to="/chat-with-strangers"
            >
              <FontAwesomeIcon className="mr8" icon={faComments} />
              <p className="ic">
                {"Chat With Strangers" +
                  (queueLength === -1 ? "" : ` (${queueLength})`)}
              </p>
            </Link>
            <Link
              className={
                "flex full-center button-3 " +
                isPageActive("/rewards", pathname)
              }
              to="/rewards"
            >
              <FontAwesomeIcon className="mr8" icon={faStar} />
              <p className="ic">Rewards</p>
            </Link>
            <Link
              className={
                "button-3 flex full-center relative " +
                isPageActive("/quote-contest", pathname)
              }
              to="/quote-contest"
            >
              <FontAwesomeIcon className="mr8" icon={faQuoteLeft} />
              <p className="ic">Monthly Quote Contest</p>
            </Link>
            <Link
              className={
                "button-3 flex full-center relative " +
                isPageActive("/feel-good-quotes-month", pathname)
              }
              to="/feel-good-quotes-month"
            >
              <FontAwesomeIcon className="mr8" icon={faFaceSmile} />
              <p className="ic">Feel Good Quotes</p>
            </Link>

            <Link
              className={
                "flex full-center button-3 " +
                isPageActive("/site-info", pathname)
              }
              to="/site-info"
            >
              <FontAwesomeIcon className="mr8" icon={faInfo} />
              <p className="ic">Site Info</p>
            </Link>
          </Space>
          {!user && (
            <Space>
              <Button onClick={() => setStarterModal("login")}>Login</Button>

              <Button onClick={() => setStarterModal("signUp")} type="primary">
                Sign Up
              </Button>
            </Space>
          )}
        </Space>
      )}
      {user && isUserInQueue && (
        <Container className="x-fill full-center bg-surface border-top gap8 py8 px16">
          <p>You are in queue to chat with a stranger</p>
          <Button
            onClick={() => leaveQueue(user.uid)}
            size="large"
            type="primary"
          >
            Leave Queue
          </Button>
        </Container>
      )}
      {user && !user.emailVerified && (
        <Container className="x-fill full-center bg-page px16">
          <h4 className="tac mr16">Please verify your email address!</h4>
          <button
            className="button-2 no-bold py8 px16 my16 br8"
            onClick={() => {
              user.reload();
              sendEmailVerification(user)
                .then(() => {
                  message.success("Verification email sent! :)");
                })
                .catch((error) => {
                  message.error(error);
                });
            }}
          >
            Re-send verification link
          </button>
        </Container>
      )}
      {starterModal && (
        <StarterModal
          activeModal={starterModal}
          setActiveModal={setStarterModal}
        />
      )}
    </HandleOutsideClick>
  );
}

export default Header;
