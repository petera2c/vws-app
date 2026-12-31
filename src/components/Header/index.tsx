import React, { useContext, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useState from "react-usestateref";
import { sendEmailVerification } from "../../auth";
import { Alert, Button, Dropdown, message } from "antd";

import { faBell } from "@fortawesome/free-solid-svg-icons";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { faComments } from "@fortawesome/free-solid-svg-icons";
import { faHouse } from "@fortawesome/free-solid-svg-icons";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { ThemeContext, UserContext } from "../../context";
import {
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
  getNotifications,
  getUnreadConversations,
  readNotifications,
  resetUnreadConversationCount,
} from "./util";

import AnonymousSwitch from "./AnonymousSwitch";
import Container from "../containers/Container";
import DisplayName from "../views/DisplayName";
import NotificationList from "../NotificationList";

function Header() {
  const isMounted = useIsMounted();
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname, search } = location;

  const { authLoading, user, userBasicInfo } = useContext(UserContext);
  const { colorScheme } = useContext(ThemeContext);

  const [notificationCounter, setNotificationCounter] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showFeedbackContainer, setShowFeedbackContainer] = useState(false);
  const [unreadConversationsCount, setUnreadConversationsCount] = useState<number>();

  const [ventSearchString, setVentSearchString] = useState(
    pathname.substring(0, 7) === "/search" ? readSearchParam(search, "q") : ""
  );

  useEffect(() => {
    let conversationsUnsubscribe: (() => void) | undefined;
    let newConversationsListenerUnsubscribe: (() => void) | undefined;
    let newNotificationsListenerUnsubscribe: (() => void) | undefined;

    if (user) {
      if (pathname === "/chat")
        resetUnreadConversationCount(
          isMounted,
          setUnreadConversationsCount,
          user.uid
        );

      getNotifications(
        isMounted,
        [],
        undefined,
        setNotificationCounter,
        setNotifications,
        user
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
      if (newNotificationsListenerUnsubscribe)
        newNotificationsListenerUnsubscribe();
      if (conversationsUnsubscribe) conversationsUnsubscribe();

      window.removeEventListener("beforeunload", cleanup);
    };

    window.addEventListener("beforeunload", cleanup);

    return () => {
      cleanup();
      if (newConversationsListenerUnsubscribe)
        newConversationsListenerUnsubscribe();
      if (newNotificationsListenerUnsubscribe)
        newNotificationsListenerUnsubscribe();
    };
  }, [isMounted, navigate, pathname, user]);

  return (
    <header className="flex flex-col w-full">
      <Container className="flex-col w-full justify-center bg-surface border-t border-line [&.active]:border-accent border-t-2 active">
        <Container className="grid grid-cols-[auto_minmax(0,1fr)_auto] w-full items-center gap-4 px-6 py-2">
          <Container className="items-center justify-center">
            <Link to="/">
              <img
                alt="Go Home"
                className="cursor-pointer size-9"
                src={colorScheme === "dark" ? "/svgs/icon-dark.svg" : "/svgs/icon.svg"}
              />
            </Link>
          </Container>

          <Container className="flex-1 items-center justify-center flex min-w-0 gap-4">
            <nav className="flex shrink-0 gap-4">
              <Link
                className={
                  "items-center justify-center flex cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent gap-2 py-1 " +
                  isPageActive("/", pathname) +
                  isPageActive("/my-feed", pathname.substring(0, 8)) +
                  isPageActive("/recent", pathname.substring(0, 7)) +
                  isPageActive("/trending", pathname.substring(0, 9))
                }
                to="/"
              >
                <FontAwesomeIcon icon={faHouse} />
                <span>Home</span>
              </Link>

              <Link
                className={
                  "items-center justify-center flex cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent gap-2 py-1 " +
                  isPageActive("/chat", pathname.substring(0, 14))
                }
                to="/chat"
              >
                <FontAwesomeIcon icon={faComments} />
                <span>Inbox</span>

                {Boolean(unreadConversationsCount) && (
                  <p className="text-xs bg-danger text-on-accent fill-on-accent ml-1 min-w-5 h-5 px-1 rounded-full items-center justify-center flex">
                    {unreadConversationsCount}
                  </p>
                )}
              </Link>
            </nav>
            <form
              className="flex items-center min-w-0 bg-surface-muted py-1 px-2 rounded gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (ventSearchString) navigate(searchHref(ventSearchString));
              }}
            >
              <label className="sr-only" htmlFor="header-search">
                Search
              </label>
              <FontAwesomeIcon className="text-muted" icon={faMagnifyingGlass} />
              <input
                autoFocus={pathname.substring(0, 7) === "/search"}
                className="w-full min-w-0 bg-surface-muted rounded"
                id="header-search"
                onChange={(event) => setVentSearchString(event.target.value)}
                placeholder="Search"
                type="search"
                value={ventSearchString}
              />
              <Button htmlType="submit">Search</Button>
            </form>
            <Link to="/vent-to-strangers">
              <Button type="primary">
                Post a Vent
              </Button>
            </Link>
          </Container>
          <Container className="items-center justify-end flex shrink-0">
            {!authLoading && !user && (
              <Link className="mx-4" to="/login">
                <Button>Login</Button>
              </Link>
            )}
            {!authLoading && !user && (
              <Link to="/signup">
                <Button type="primary">Sign Up</Button>
              </Link>
            )}
            {!authLoading && user && (
              <Container className="items-center gap-4">
                <AnonymousSwitch />
                <Dropdown
                  menu={{
                    items: [
                      {
                        key: "profile",
                        label: <Link to="/profile">My Public Profile</Link>,
                      },
                      {
                        key: "account",
                        label: <Link to="/account">Account</Link>,
                      },
                      {
                        key: "avatar",
                        label: <Link to="/avatar">Avatar</Link>,
                      },
                      {
                        key: "settings",
                        label: <Link to="/settings">Notification Settings</Link>,
                      },
                      { type: "divider" },
                      {
                        key: "signout",
                        label: "Sign Out",
                        onClick: () => {
                          signOut2(user.uid);
                        },
                      },
                    ],
                  }}
                  placement="bottomRight"
                  trigger={["click"]}
                >
                  <Button aria-label="Account menu" type="text">
                    <Container className="items-center gap-2">
                      <DisplayName
                        displayName={
                          userBasicInfo.displayName ||
                          user.displayName ||
                          undefined
                        }
                        isLink={false}
                        noBadgeOnClick
                        noShrink
                        noTooltip
                        size="small"
                        userBasicInfo={userBasicInfo}
                      />
                      <FontAwesomeIcon icon={faChevronDown} />
                    </Container>
                  </Button>
                </Dropdown>

                <Dropdown
                  popupRender={() => (
                    <Container
                      className="flex-col relative min-w-[320px] w-[320px] max-w-[500px] bg-surface shadow-[var(--shadow)] overflow-auto rounded-lg"
                      style={{
                        maxHeight: "300px",
                      }}
                    >
                      <NotificationList notifications={notifications} />
                      <Container className="p-4">
                        <Link className="w-full" to="/notifications">
                          <Button
                            className="w-full"
                            size="large"
                            type="primary"
                          >
                            View All
                          </Button>
                        </Link>
                      </Container>
                    </Container>
                  )}
                  onOpenChange={() => {
                    readNotifications(notifications, setNotificationCounter);
                  }}
                  trigger={["click"]}
                >
                  <Button aria-label="Notifications" className="relative" type="text">
                    <FontAwesomeIcon className="!text-accent !fill-accent text-xl" icon={faBell} />
                    {notificationCounter > 0 && (
                      <p
                        className="text-xs bg-danger text-on-accent fill-on-accent min-w-4 h-4 px-1 rounded-full"
                        style={{
                          position: "absolute",
                          top: "-6px",
                          right: "-8px",
                          pointerEvents: "none",
                        }}
                      >
                        {notificationCounter}
                      </p>
                    )}
                  </Button>
                </Dropdown>
              </Container>
            )}
          </Container>
        </Container>
        {showFeedbackContainer && (
          <Container className="items-center justify-center border-t border-line [&.active]:border-accent gap-2 p-2">
            <a
              className="text-[22px] cursor-pointer text-secondary border-b-2 border-line hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent text-center"
              href="https://forms.gle/fQ5xyZL52HZTEp2C7"
              rel="noreferrer"
              target="_blank"
            >
              Please give us feedback on our site!
            </a>
            <Button
              aria-label="Dismiss feedback"
              onClick={() => setShowFeedbackContainer(false)}
              type="text"
            >
              <FontAwesomeIcon icon={faXmark} />
            </Button>
          </Container>
        )}
      </Container>
      {user && !user.emailVerified && (
        <Alert
          action={
            <Button
              size="small"
              onClick={() => {
                user.reload();
                sendEmailVerification(user)
                  .then(() => {
                    message.success("Verification email sent");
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
    </header>
  );
}

export default Header;

