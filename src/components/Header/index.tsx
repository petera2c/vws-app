import React, { useContext, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useState from "react-usestateref";
import { hasAuthToken } from "../../auth";
import { Button, Dropdown } from "antd";

import { faBell } from "@fortawesome/free-solid-svg-icons";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { ThemeContext, UserContext } from "../../context";
import {
  readSearchParam,
  signOut2,
  useIsMounted,
} from "../../util";
import {
  conversationsListener,
  newNotificationsListener,
  getNotifications,
  readNotifications,
} from "./util";

import AnonymousSwitch from "./AnonymousSwitch";
import Container from "../containers/Container";
import DisplayName from "../views/DisplayName";
import NotificationBadge from "./NotificationBadge";
import NotificationList from "../NotificationList";
import SearchForm from "./SearchForm";
import VerifyEmailAlert from "./VerifyEmailAlert";

function Header() {
  const isMounted = useIsMounted();
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname, search } = location;

  const { authLoading, user, userBasicInfo } = useContext(UserContext);
  const showAccount = Boolean(user) || (authLoading && hasAuthToken());
  const { colorScheme } = useContext(ThemeContext);

  const [notificationCounter, setNotificationCounter] = useState(0);
  const [notifications, setNotifications] = useState<
    {
      link?: string;
      message?: string;
      server_timestamp?: number;
    }[]
  >();
  const [showFeedbackContainer, setShowFeedbackContainer] = useState(false);

  const [ventSearchString, setVentSearchString] = useState(
    pathname.substring(0, 7) === "/search" ? readSearchParam(search, "q") : ""
  );

  useEffect(() => {
    let conversationsUnsubscribe: (() => void) | undefined;
    let newNotificationsListenerUnsubscribe: (() => void) | undefined;

    if (user) {
      getNotifications(
        isMounted,
        [],
        undefined,
        setNotificationCounter,
        setNotifications,
        user
      );

      conversationsUnsubscribe = conversationsListener(navigate, user.uid);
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
      if (newNotificationsListenerUnsubscribe)
        newNotificationsListenerUnsubscribe();
    };
  }, [isMounted, navigate, user]);

  return (
    <header className="flex flex-col w-full">
      <Container className="flex-col w-full justify-center bg-surface">
        <Container className="w-full items-center gap-4 pr-6 py-2">
          <Container className="w-[280px] min-w-[280px] shrink-0 items-center justify-center">
            <Link to="/">
              <img
                alt="Go Home"
                className="cursor-pointer size-9"
                height={36}
                src={colorScheme === "dark" ? "/svgs/icon-dark.svg" : "/svgs/icon.svg"}
                width={36}
              />
            </Link>
          </Container>

          <SearchForm
            autoFocus={pathname.substring(0, 7) === "/search"}
            className="flex flex-1 items-center min-w-0 max-w-[500px] ml-auto bg-surface-muted py-1 px-2 rounded gap-2"
            id="header-search"
            setVentSearchString={setVentSearchString}
            ventSearchString={ventSearchString}
          />
          <Link to="/vent-to-strangers">
            <Button type="primary">
              Post a Vent
            </Button>
          </Link>
          <Container className="items-center justify-end flex shrink-0">
            {!user && !authLoading && (
              <Link className="mx-4" to="/login">
                <Button>Login</Button>
              </Link>
            )}
            {!user && !authLoading && (
              <Link to="/signup">
                <Button type="primary">Sign Up</Button>
              </Link>
            )}
            {showAccount && (
              <Container className="items-center gap-4">
                <AnonymousSwitch />
                <Dropdown
                  menu={{
                    items: [
                      {
                        key: "profile",
                        label: (
                          <Link className="!no-underline" to="/profile">
                            My Public Profile
                          </Link>
                        ),
                      },
                      {
                        key: "account",
                        label: (
                          <Link className="!no-underline" to="/account">
                            Account
                          </Link>
                        ),
                      },
                      {
                        key: "avatar",
                        label: (
                          <Link className="!no-underline" to="/avatar">
                            Avatar
                          </Link>
                        ),
                      },
                      {
                        key: "settings",
                        label: (
                          <Link className="!no-underline" to="/settings">
                            Notification Settings
                          </Link>
                        ),
                      },
                      { type: "divider" },
                      {
                        key: "signout",
                        label: "Sign Out",
                        onClick: () => {
                          if (user) signOut2(user.uid);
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
                          user?.displayName ||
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
                      className="flex-col relative min-w-[320px] w-[320px] max-w-[500px] min-h-[120px] bg-surface shadow-[var(--shadow)] overflow-auto rounded-lg"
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
                  <Button aria-label="Notifications" type="text">
                    <Container className="relative">
                      <FontAwesomeIcon className="!text-accent !fill-accent text-xl" icon={faBell} />
                      <NotificationBadge count={notificationCounter} />
                    </Container>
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
      {user && !user.emailVerified && <VerifyEmailAlert user={user} />}
    </header>
  );
}

export default Header;

