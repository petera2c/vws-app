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
      className="sticky z-[1] top-0 relative flex-col w-full items-center justify-center bg-surface border-t border-line [&.active]:border-accent border-t-2 active shadow-[var(--shadow)]"
      close={() => {
        setAccountSectionActive(false);
        setMobileHeaderActive(false);
      }}
      style={{ zIndex: 10 }}
    >
      <Container className="w-full items-center justify-between border-b border-line [&.active]:border-accent py-2 px-4">
        <Link to="/">
          <img
            alt="Go Home"
            className="cursor-pointer"
            onClick={() => setMobileHeaderActive(false)}
            src={colorScheme === "dark" ? "/svgs/icon-dark.svg" : "/svgs/icon.svg"}
            style={{ height: "50px", width: "50px" }}
          />
        </Link>
        <Container>
          {user && (
            <Link className="relative mr-4" to="/notifications">
              <FontAwesomeIcon
                className="cursor-pointer !text-accent !fill-accent"
                icon={faBell}
                onClick={() => {
                  setShowNotificationDropdown(!showNotificationDropdown);

                  readNotifications(notifications);
                }}
                size="2x"
              />
              {notificationCounter > 0 && !showNotificationDropdown && (
                <p
                  className="text-sm bg-danger text-on-accent fill-on-accent p-1 rounded-lg"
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

          <Container className="items-center justify-center border border-line [&.active]:border-accent active p-2 rounded">
            <FontAwesomeIcon
              className="!text-accent !fill-accent"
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
        <Space align="center" className="bg-surface-muted py-1 px-2 my-2 rounded">
          <FontAwesomeIcon
            className="text-muted mr-2"
            icon={faMagnifyingGlass}
            onClick={() => setMobileHeaderActive(false)}
          />
          <input
            autoFocus={pathname.substring(0, 7) === "/search" ? true : false}
            className="!border-none outline-none bg-surface-muted rounded"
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
          className="absolute top-full bg-surface left-0 right-0 overflow-auto shadow-[var(--shadow)] p-4"
          direction="vertical"
          onClick={() => setMobileHeaderActive(false)}
          size="large"
          style={{ maxHeight: "70vh" }}
        >
          {user && (
            <Container className="items-center flex-col">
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
                  className="pt-4"
                  direction="vertical"
                  size="middle"
                >
                  <Link
                    className={
                      "flex items-center justify-center cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent " +
                      isPageActive("/profile", pathname)
                    }
                    to="/profile"
                  >
                    <FontAwesomeIcon className="mx-2" icon={faCircleNodes} />
                    <p className="!text-inherit">Profile</p>
                  </Link>

                  <Link
                    className={
                      "flex items-center justify-center cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent " +
                      isPageActive("/account", pathname)
                    }
                    to="/account"
                  >
                    <FontAwesomeIcon className="mx-2" icon={faUser} />
                    <p className="!text-inherit">Account</p>
                  </Link>
                  <Link
                    className={
                      "flex items-center justify-center cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent " +
                      isPageActive("/avatar", pathname)
                    }
                    to="/avatar"
                  >
                    <FontAwesomeIcon className="mx-2" icon={faUserAstronaut} />
                    <p className="!text-inherit">Avatar</p>
                  </Link>

                  <Link
                    className={
                      "flex items-center justify-center cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent " +
                      isPageActive("/settings", pathname)
                    }
                    to="/settings"
                  >
                    <FontAwesomeIcon className="mx-2" icon={faGear} />
                    <p className="!text-inherit">Settings</p>
                  </Link>
                  <p
                    className="text-center text-sm"
                    onClick={() => {
                      signOut2(user.uid);
                    }}
                    role="button"
                  >
                    <FontAwesomeIcon className="mx-2" icon={faRightFromBracket} />
                    Sign Out
                  </p>
                </Space>
              )}
            </Container>
          )}

          <Space align="center" direction="vertical" size="middle">
            <Link
              className={
                "flex items-center justify-center cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent " +
                isPageActive("/people-online", pathname)
              }
              to="/people-online"
            >
              <FontAwesomeIcon className="mr-2" icon={faUserGroup} />
              <p className="!text-inherit">
                {totalOnlineUsers}{" "}
                {totalOnlineUsers === 1 ? "Person" : "People"} Online
              </p>
            </Link>
            <Link
              className={
                "flex items-center justify-center cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent " +
                isPageActive("/vent-to-strangers", pathname)
              }
              to="/vent-to-strangers"
            >
              <FontAwesomeIcon className="mr-2" icon={faBellConcierge} />
              <p className="!text-inherit">Post a Vent</p>
            </Link>
            <Link
              className={
                "flex items-center justify-center cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent " +
                isPageActive("/trending", pathname) +
                isPageActive("/", pathname)
              }
              to="/trending"
            >
              <FontAwesomeIcon className="mr-2" icon={faChartLine} />
              <p className="!text-inherit">Trending</p>
            </Link>
            <Link
              className={
                "flex items-center justify-center cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent " + isPageActive("/recent", pathname)
              }
              to="/recent"
            >
              <FontAwesomeIcon className="mr-2" icon={faBellConcierge} />
              <p className="!text-inherit">Recent</p>
            </Link>
            <Link
              className={
                "cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent flex items-center justify-center relative " +
                isPageActive("/chat", pathname)
              }
              to="/chat"
            >
              <FontAwesomeIcon className="mr-2" icon={faComments} />
              <p className="!text-inherit">Inbox</p>

              {Boolean(unreadConversationsCount) && (
                <p className="text-sm bg-danger text-on-accent fill-on-accent ml-1 p-1 rounded">
                  {unreadConversationsCount}
                </p>
              )}
            </Link>

            <Link
              className={
                "cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent flex items-center justify-center relative " +
                isPageActive("/chat-with-strangers", pathname)
              }
              to="/chat-with-strangers"
            >
              <FontAwesomeIcon className="mr-2" icon={faComments} />
              <p className="!text-inherit">
                {"Chat With Strangers" +
                  (queueLength === -1 ? "" : ` (${queueLength})`)}
              </p>
            </Link>
            <Link
              className={
                "flex items-center justify-center cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent " +
                isPageActive("/rewards", pathname)
              }
              to="/rewards"
            >
              <FontAwesomeIcon className="mr-2" icon={faStar} />
              <p className="!text-inherit">Rewards</p>
            </Link>
            <Link
              className={
                "cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent flex items-center justify-center relative " +
                isPageActive("/quote-contest", pathname)
              }
              to="/quote-contest"
            >
              <FontAwesomeIcon className="mr-2" icon={faQuoteLeft} />
              <p className="!text-inherit">Monthly Quote Contest</p>
            </Link>
            <Link
              className={
                "cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent flex items-center justify-center relative " +
                isPageActive("/feel-good-quotes-month", pathname)
              }
              to="/feel-good-quotes-month"
            >
              <FontAwesomeIcon className="mr-2" icon={faFaceSmile} />
              <p className="!text-inherit">Feel Good Quotes</p>
            </Link>

            <Link
              className={
                "flex items-center justify-center cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent " +
                isPageActive("/site-info", pathname)
              }
              to="/site-info"
            >
              <FontAwesomeIcon className="mr-2" icon={faInfo} />
              <p className="!text-inherit">Site Info</p>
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
        <Container className="w-full items-center justify-center bg-surface border-t border-line [&.active]:border-accent gap-2 py-2 px-4">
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
        <Container className="w-full items-center justify-center bg-page px-4">
          <h4 className="text-center mr-4">Please verify your email address!</h4>
          <button
            className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent !font-normal py-2 px-4 my-4 rounded-lg"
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
