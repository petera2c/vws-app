import React, { useContext, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useState from "react-usestateref";
import { sendEmailVerification } from "../../auth";
import { Button, Dropdown, message } from "antd";

import { faBell } from "@fortawesome/free-solid-svg-icons";
import { faCircleNodes } from "@fortawesome/free-solid-svg-icons";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { faGear } from "@fortawesome/free-solid-svg-icons";
import { faComments } from "@fortawesome/free-solid-svg-icons";
import { faHouse } from "@fortawesome/free-solid-svg-icons";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { faUser } from "@fortawesome/free-solid-svg-icons";
import { faUserAstronaut } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { ThemeContext, UserContext } from "../../context";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { isPageActive, useIsMounted, signOut2 } from "../../util";
import {
  conversationsListener,
  newNotificationsListener,
  getNotifications,
  getUnreadConversations,
  isUserInQueueListener,
  leaveQueue,
  readNotifications,
  resetUnreadConversationCount,
} from "./util";

import Container from "../containers/Container";
import DisplayName from "../views/DisplayName";
import NotificationList from "../NotificationList";
import StarterModal from "../modals/Starter";

function Header() {
  const isMounted = useIsMounted();
  const navigate = useNavigate();
  const location = useLocation();
  const { pathname, search } = location;

  const { user, userBasicInfo } = useContext(UserContext);
  const { colorScheme } = useContext(ThemeContext);

  const [activeModal, setActiveModal] = useState("");
  const [isUserInQueue, setIsUserInQueue, isUserInQueueRef] = useState<boolean>();
  const [notificationCounter, setNotificationCounter] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showFeedbackContainer, setShowFeedbackContainer] = useState(false);
  const [unreadConversationsCount, setUnreadConversationsCount] = useState<number>();

  const [ventSearchString, setVentSearchString] = useState(
    pathname.substring(0, 7) === "/search"
      ? search.substring(1, search.length)
      : ""
  );

  useEffect(() => {
    let conversationsUnsubscribe: (() => void) | undefined;
    let isUserInQueueUnsubscribe: (() => void) | undefined;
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
      if (newNotificationsListenerUnsubscribe)
        newNotificationsListenerUnsubscribe();
      if (conversationsUnsubscribe) conversationsUnsubscribe();
      if (user && isUserInQueueRef.current) leaveQueue(user.uid);

      window.removeEventListener("beforeunload", cleanup);
    };

    window.addEventListener("beforeunload", cleanup);

    return () => {
      cleanup();
      if (isUserInQueueUnsubscribe) isUserInQueueUnsubscribe();
      if (newConversationsListenerUnsubscribe)
        newConversationsListenerUnsubscribe();
      if (newNotificationsListenerUnsubscribe)
        newNotificationsListenerUnsubscribe();
    };
  }, [isMounted, isUserInQueueRef, navigate, pathname, setIsUserInQueue, user]);

  return (
    <Container className="flex-col w-full">
      <Container className="flex-col w-full justify-center bg-surface border-t border-line [&.active]:border-accent border-t-2 active">
        <Container className="grid grid-cols-[250px_1fr_250px] w-full items-center px-8 py-2">
          <Container className="items-center justify-center">
            <Link to="/">
              <img
                alt="Go Home"
                className="cursor-pointer"
                src={colorScheme === "dark" ? "/svgs/icon-dark.svg" : "/svgs/icon.svg"}
                style={{ height: "50px", width: "50px" }}
              />
            </Link>
          </Container>

          <Container className="flex-1 items-center justify-center flex shrink-0 flex-wrap gap-8">
            <Container className="flex shrink-0 flex-wrap gap-8">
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
                <p className="!text-inherit">Home</p>
              </Link>

              <Link
                className={
                  "items-center justify-center flex cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent gap-2 py-1 " +
                  isPageActive("/chat", pathname.substring(0, 14))
                }
                to="/chat"
              >
                <FontAwesomeIcon icon={faComments} />
                <p className="!text-inherit">Inbox</p>

                {Boolean(unreadConversationsCount) && (
                  <p className="text-sm bg-danger text-on-accent fill-on-accent ml-1 p-1 rounded">
                    {unreadConversationsCount}
                  </p>
                )}
              </Link>
            </Container>
            <Container className="items-center justify-center bg-surface-muted py-1 px-2 rounded">
              <FontAwesomeIcon className="text-muted mr-2" icon={faMagnifyingGlass} />
              <input
                autoFocus={
                  pathname.substring(0, 7) === "/search" ? true : false
                }
                className="!border-none outline-none bg-surface-muted rounded"
                onChange={(e) => {
                  setVentSearchString(e.target.value);

                  if (
                    e.target.value ||
                    (!e.target.value && pathname === "/search")
                  )
                    navigate("/search?" + e.target.value);
                }}
                placeholder="Search"
                type="text"
                value={ventSearchString}
              />
            </Container>
            <Link to="/vent-to-strangers">
              <Button size="large" type="primary">
                Post a Vent
              </Button>
            </Link>
          </Container>
          <Container className="items-center justify-center flex shrink-0 flex-wrap">
            {!user && (
              <button
                className="!text-accent !fill-accent font-light mx-8"
                onClick={() => setActiveModal("login")}
              >
                Login
              </button>
            )}
            {!user && (
              <Button
                onClick={() => setActiveModal("signUp")}
                size="large"
                type="primary"
              >
                Sign Up
              </Button>
            )}
            {user && (
              <Container className="items-center gap-4">
                <Dropdown
                  popupRender={() => (
                    <div className="bg-surface shadow-[var(--shadow)] p-2 rounded-lg">
                      <AccountLink
                        icon={faCircleNodes}
                        link="/profile"
                        pathname={pathname}
                        text="My Public Profile"
                      />
                      <AccountLink
                        icon={faUser}
                        link="/account"
                        pathname={pathname}
                        text="Account"
                      />
                      <AccountLink
                        icon={faUserAstronaut}
                        link="/avatar"
                        pathname={pathname}
                        text="Avatar"
                      />
                      <AccountLink
                        icon={faGear}
                        link="/settings"
                        pathname={pathname}
                        text="Notification Settings"
                      />
                      <AccountLink
                        icon={faRightFromBracket}
                        onClick={() => {
                          signOut2(user.uid);
                        }}
                        pathname={pathname}
                        text="Sign Out"
                      />
                    </div>
                  )}
                  placement="bottomRight"
                  trigger={["click"]}
                >
                  <Container className="flex-1 items-center overflow-hidden cursor-pointer gap-2">
                    <DisplayName
                      displayName={userBasicInfo.displayName}
                      isLink={false}
                      noBadgeOnClick
                      noTooltip
                      userBasicInfo={userBasicInfo}
                    />
                    <FontAwesomeIcon icon={faChevronDown} />
                  </Container>
                </Dropdown>

                <Dropdown
                  popupRender={() => (
                    <Container
                      className="flex-col relative min-w-[320px] w-[20vw] max-w-[500px] bg-surface shadow-[var(--shadow)] overflow-auto rounded-lg"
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
                  <Container className="cursor-pointer relative">
                    <FontAwesomeIcon className="!text-accent !fill-accent" icon={faBell} size="2x" />
                    {notificationCounter > 0 && (
                      <p
                        className="text-sm bg-danger text-on-accent fill-on-accent p-1 rounded-lg"
                        style={{
                          position: "absolute",
                          top: "-12px",
                          right: "-12px",
                          pointerEvents: "none",
                        }}
                      >
                        {notificationCounter}
                      </p>
                    )}
                  </Container>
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
            <FontAwesomeIcon
              className="cursor-pointer text-secondary hover:border-danger hover:text-danger"
              icon={faXmark}
              onClick={() => setShowFeedbackContainer(false)}
            />
          </Container>
        )}
        <StarterModal
          activeModal={activeModal}
          setActiveModal={setActiveModal}
        />
      </Container>
      {user && isUserInQueue && (
        <Container className="w-full items-center justify-center bg-surface border-t border-line [&.active]:border-accent gap-2 py-2">
          <p>You are in queue to chat with a stranger</p>
          <Button onClick={() => leaveQueue(user.uid)} size="large" type="link">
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
    </Container>
  );
}

type AccountLinkProps = {
  icon: IconDefinition;
  link?: string;
  onClick?: () => void;
  pathname: string;
  text: string;
};

function AccountLink({ icon, link, onClick, pathname, text }: AccountLinkProps) {
  if (link)
    return (
      <Link
        className={
          "w-full items-center grid grid-cols-[48px_5fr] cursor-pointer text-secondary border-b-2 border-line hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent py-2 " +
          isPageActive(link, pathname)
        }
        to={link}
      >
        <Container className="flex !text-accent !fill-accent w-full items-center justify-center">
          <FontAwesomeIcon icon={icon} style={{ fontSize: "1.25rem" }} />
        </Container>
        <h5 className="text-secondary fill-secondary !text-inherit">{text}</h5>
      </Link>
    );

  if (onClick)
    return (
      <div
        className="w-full items-center grid grid-cols-[48px_5fr] cursor-pointer text-secondary border-b-2 border-line hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent py-2"
        onClick={onClick}
      >
        <Container className="items-center justify-center">
          <FontAwesomeIcon icon={icon} style={{ fontSize: "1.25rem" }} />
        </Container>
        <h5 className="text-secondary fill-secondary !text-inherit">{text}</h5>
      </div>
    );
}

export default Header;
