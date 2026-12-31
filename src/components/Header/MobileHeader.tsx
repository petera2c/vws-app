import React, { useContext, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useState from "react-usestateref";
import { sendEmailVerification } from "../../auth";
import { Alert, Button, Drawer, message, Space } from "antd";

import { faChartLine } from "@fortawesome/free-solid-svg-icons";
import { faBars } from "@fortawesome/free-solid-svg-icons";
import { faBell } from "@fortawesome/free-solid-svg-icons";
import { faCircleNodes } from "@fortawesome/free-solid-svg-icons";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { faClock } from "@fortawesome/free-solid-svg-icons";
import { faGear } from "@fortawesome/free-solid-svg-icons";
import { faComments } from "@fortawesome/free-solid-svg-icons";
import { faHandsPraying } from "@fortawesome/free-solid-svg-icons";
import { faHouse } from "@fortawesome/free-solid-svg-icons";
import { faBookOpen } from "@fortawesome/free-solid-svg-icons";
import { faInfo } from "@fortawesome/free-solid-svg-icons";
import { faPenToSquare } from "@fortawesome/free-solid-svg-icons";
import { faQuoteLeft } from "@fortawesome/free-solid-svg-icons";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import { faFaceSmile } from "@fortawesome/free-solid-svg-icons";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import { faUserAstronaut } from "@fortawesome/free-solid-svg-icons";
import { faUserGroup } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import AnonymousSwitch from "./AnonymousSwitch";
import Container from "../containers/Container";
import HandleOutsideClick from "../containers/HandleOutsideClick";
import DisplayName from "../views/DisplayName";

import { ThemeContext, UserContext, OnlineUsersContext } from "../../context";

import { videoWaitingListener } from "../../pages/ChatWithStrangers/util";
import {
  getTotalOnlineUsers,
  getUserAvatars,
  isPageActive,
  readErrorMessage,
  readSearchParam,
  searchHref,
  signOut2,
  useIsMounted,
} from "../../util";
import {
  conversationsListener,
  newNotificationsListener,
  getUnreadConversations,
  readNotifications,
  resetUnreadConversationCount,
} from "./util";

const mobileLinkClassName =
  "flex w-full min-w-0 box-border items-center gap-3 cursor-pointer !font-normal !text-primary hover:!bg-surface-muted [&.active]:bg-accent-soft [&.active]:!text-accent rounded-md px-3 py-2";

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
  const { authLoading, user, userBasicInfo } = useContext(UserContext);
  const { colorScheme } = useContext(ThemeContext);

  const [accountSectionActive, setAccountSectionActive] = useState(false);
  const [mobileHeaderActive, setMobileHeaderActive] = useState(false);
  const [notificationCounter, setNotificationCounter] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [waitingCount, setWaitingCount] = useState(0);
  const [showNotificationDropdown, setShowNotificationDropdown] = useState(
    false
  );
  const [unreadConversationsCount, setUnreadConversationsCount] = useState<number>();

  const [ventSearchString, setVentSearchString] = useState(
    pathname.substring(0, 7) === "/search" ? readSearchParam(search, "q") : ""
  );

  useEffect(() => {
    let conversationsUnsubscribe: (() => void) | undefined;
    let newConversationsListenerUnsubscribe: (() => void) | undefined;
    let newNotificationsListenerUnsubscribe: (() => void) | undefined;

    const unsubscribeWaiting = videoWaitingListener((count) => {
      if (isMounted()) setWaitingCount(count);
    });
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

      window.removeEventListener("beforeunload", cleanup);
    };

    window.addEventListener("beforeunload", cleanup);

    return () => {
      cleanup();
      unsubscribeWaiting();
      if (newNotificationsListenerUnsubscribe)
        newNotificationsListenerUnsubscribe();
      if (newConversationsListenerUnsubscribe)
        newConversationsListenerUnsubscribe();
    };
  }, [
    isMounted,
    navigate,
    pathname,
    setFirstOnlineUsers,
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
      <Container className="w-full items-center gap-3 border-b border-line [&.active]:border-accent py-2 px-4">
        <Link to="/">
          <img
            alt="Go Home"
            className="cursor-pointer size-9"
            onClick={() => setMobileHeaderActive(false)}
            src={colorScheme === "dark" ? "/svgs/icon-dark.svg" : "/svgs/icon.svg"}
          />
        </Link>
        <form
          className="flex flex-1 items-center min-w-0 bg-surface-muted py-1 px-2 rounded gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (ventSearchString) navigate(searchHref(ventSearchString));
            setMobileHeaderActive(false);
          }}
        >
          <label className="sr-only" htmlFor="mobile-search">
            Search
          </label>
          <FontAwesomeIcon className="text-muted" icon={faMagnifyingGlass} />
          <input
            autoFocus={pathname.substring(0, 7) === "/search"}
            className="w-full min-w-0 !border-none outline-none bg-surface-muted rounded"
            id="mobile-search"
            onChange={(event) => setVentSearchString(event.target.value)}
            placeholder="Search"
            type="search"
            value={ventSearchString}
          />
        </form>
        <Container className="items-center shrink-0 gap-4">
          {!authLoading && user && (
            <Link
              aria-label="Notifications"
              className="relative"
              onClick={() => {
                readNotifications(notifications);
              }}
              to="/notifications"
            >
              <FontAwesomeIcon
                className="!text-accent !fill-accent text-xl"
                icon={faBell}
              />
              {notificationCounter > 0 && !showNotificationDropdown && (
                <p
                  className="text-xs bg-danger text-on-accent fill-on-accent min-w-4 h-4 px-1 rounded-full"
                  style={{
                    position: "absolute",
                    top: "-6px",
                    right: "-8px",
                    pointerEvents: "none",
                    zIndex: 1,
                  }}
                >
                  {notificationCounter}
                </p>
              )}
            </Link>
          )}

          <Button
            aria-label="Menu"
            onClick={() => {
              setMobileHeaderActive(!mobileHeaderActive);
              setAccountSectionActive(false);
            }}
            type="text"
          >
            <FontAwesomeIcon className="!text-accent !fill-accent text-xl" icon={faBars} />
          </Button>
        </Container>
      </Container>
      <Drawer
        onClose={() => {
          setAccountSectionActive(false);
          setMobileHeaderActive(false);
        }}
        open={mobileHeaderActive}
        placement="right"
        title="Menu"
      >
        <nav
          className="flex flex-col gap-1"
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest("a")) {
              setAccountSectionActive(false);
              setMobileHeaderActive(false);
            }
          }}
        >
          {!authLoading && user && (
            <Container className="w-full flex-col">
              <Button
                className="w-full"
                onClick={() => setAccountSectionActive(!accountSectionActive)}
                type="text"
              >
                <DisplayName
                  displayName={user.displayName}
                  isLink={false}
                  noBadgeOnClick
                  noTooltip
                  userBasicInfo={userBasicInfo}
                />
                <FontAwesomeIcon icon={faChevronDown} />
              </Button>
              <Container
                className="w-full items-center px-3 py-2"
                onClick={(e) => {
                  e.stopPropagation();
                }}
              >
                <AnonymousSwitch />
              </Container>
              {accountSectionActive && (
                <Space className="w-full pt-1" direction="vertical" size={2}>
                  <Link
                    className={
                      mobileLinkClassName + isPageActive("/profile", pathname)
                    }
                    to="/profile"
                  >
                    <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faCircleNodes} />
                    <span className="!text-inherit !text-[15px] font-normal">Profile</span>
                  </Link>

                  <Link
                    className={
                      mobileLinkClassName + isPageActive("/account", pathname)
                    }
                    to="/account"
                  >
                    <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faUser} />
                    <span className="!text-inherit !text-[15px] font-normal">Account</span>
                  </Link>
                  <Link
                    className={
                      mobileLinkClassName + isPageActive("/avatar", pathname)
                    }
                    to="/avatar"
                  >
                    <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faUserAstronaut} />
                    <span className="!text-inherit !text-[15px] font-normal">Avatar</span>
                  </Link>

                  <Link
                    className={
                      mobileLinkClassName + isPageActive("/settings", pathname)
                    }
                    to="/settings"
                  >
                    <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faGear} />
                    <span className="!text-inherit !text-[15px] font-normal">Settings</span>
                  </Link>
                  <Button
                    className="w-full justify-start"
                    onClick={() => {
                      signOut2(user.uid);
                    }}
                    type="text"
                  >
                    <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faRightFromBracket} />
                    Sign Out
                  </Button>
                </Space>
              )}
            </Container>
          )}

          <Space className="w-full" direction="vertical" size={2}>
            <Link
              className={
                mobileLinkClassName +
                isPageActive("/", pathname) +
                isPageActive("/my-feed", pathname.substring(0, 8))
              }
              to="/"
            >
              <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faHouse} />
              <span className="!text-inherit !text-[15px] font-normal">Home</span>
            </Link>
            <Link
              className={
                mobileLinkClassName + isPageActive("/people-online", pathname)
              }
              to="/people-online"
            >
              <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faUserGroup} />
              <span className="!text-inherit !text-[15px] font-normal">
                {totalOnlineUsers}{" "}
                {totalOnlineUsers === 1 ? "Person" : "People"} Online
              </span>
            </Link>
            <Link
              className={
                mobileLinkClassName + isPageActive("/vent-to-strangers", pathname)
              }
              to="/vent-to-strangers"
            >
              <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faPenToSquare} />
              <span className="!text-inherit !text-[15px] font-normal">Post a Vent</span>
            </Link>
            <Link
              className={
                mobileLinkClassName + isPageActive("/trending", pathname)
              }
              to="/trending"
            >
              <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faChartLine} />
              <span className="!text-inherit !text-[15px] font-normal">Trending</span>
            </Link>
            <Link
              className={
                mobileLinkClassName + isPageActive("/recent", pathname)
              }
              to="/recent"
            >
              <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faClock} />
              <span className="!text-inherit !text-[15px] font-normal">Recent</span>
            </Link>
            <Link
              className={
                mobileLinkClassName + isPageActive("/chat", pathname)
              }
              to="/chat"
            >
              <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faComments} />
              <span className="!text-inherit !text-[15px] font-normal flex-1">Inbox</span>

              {Boolean(unreadConversationsCount) && (
                <p className="text-xs bg-danger text-on-accent fill-on-accent min-w-5 h-5 px-1 rounded-full items-center justify-center flex">
                  {unreadConversationsCount}
                </p>
              )}
            </Link>

            <Link
              className={
                mobileLinkClassName + isPageActive("/chat-with-strangers", pathname)
              }
              to="/chat-with-strangers"
            >
              <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faComments} />
              <span className="!text-inherit !text-[15px] font-normal">
                {"Talk on Video" + (waitingCount > 0 ? ` (${waitingCount})` : "")}
              </span>
            </Link>
            <Link
              className={
                mobileLinkClassName + isPageActive("/rewards", pathname)
              }
              to="/rewards"
            >
              <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faStar} />
              <span className="!text-inherit !text-[15px] font-normal">Rewards</span>
            </Link>
            <Link
              className={
                mobileLinkClassName + isPageActive("/quote-contest", pathname)
              }
              to="/quote-contest"
            >
              <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faQuoteLeft} />
              <span className="!text-inherit !text-[15px] font-normal">Feel Good Quote Contest</span>
            </Link>
            <Link
              className={
                mobileLinkClassName + isPageActive("/feel-good-quotes-month", pathname)
              }
              to="/feel-good-quotes-month"
            >
              <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faFaceSmile} />
              <span className="!text-inherit !text-[15px] font-normal">Feel Good Quotes</span>
            </Link>
            <Link
              className={
                mobileLinkClassName + isPageActive("/rules", pathname)
              }
              to="/rules"
            >
              <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faHandsPraying} />
              <span className="!text-inherit !text-[15px] font-normal">Rules</span>
            </Link>
            <Link
              className={
                mobileLinkClassName + isPageActive("/site-info", pathname)
              }
              to="/site-info"
            >
              <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faInfo} />
              <span className="!text-inherit !text-[15px] font-normal">About</span>
            </Link>
            <Link
              className={
                mobileLinkClassName + isPageActive("/venting-websites", pathname)
              }
              to="/venting-websites"
            >
              <FontAwesomeIcon className="w-4 text-[14px] !text-inherit" icon={faBookOpen} />
              <span className="!text-inherit !text-[15px] font-normal">Venting websites</span>
            </Link>
          </Space>
          {!authLoading && !user && (
            <Space className="px-3 py-2">
              <Link to="/login">
                <Button>Login</Button>
              </Link>
              <Link to="/signup">
                <Button type="primary">Sign Up</Button>
              </Link>
            </Space>
          )}
        </nav>
      </Drawer>
      {user && !user.emailVerified && (
        <Alert
          action={
            <Button
              size="small"
              onClick={() => {
                user.reload();
                sendEmailVerification(user)
                  .then(() => {
                    message.success("Verification email sent!");
                  })
                  .catch((error) => {
                    message.error(readErrorMessage(error));
                  });
              }}
            >
              Re-send verification link
            </Button>
          }
          title="Please verify your email address!"
          showIcon
          type="warning"
        />
      )}
    </HandleOutsideClick>
  );
}

export default Header;
