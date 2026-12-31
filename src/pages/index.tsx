import React, { Suspense, useEffect, useRef, useState } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import loadable from "@loadable/component";
import { useIdleTimer } from "react-idle-timer";

import { getAuth, onAuthStateChanged, type User } from "../auth";
import { OnlineUsersContext, UserContext } from "../context";
import { doc, onSnapshot } from "../db/firestore";
import { db } from "../config/db_init";
import type { UserBasicInfo } from "../types";

import Container from "../components/containers/Container";
import Header from "../components/Header";
import LoadingHeart from "../components/views/loaders/Heart";
import MobileHeader from "../components/Header/MobileHeader";
import Sidebar from "../components/Sidebar";
import ThemeProvider from "../components/ThemeProvider";
import { getIsMobileOrTablet } from "../util";

const BirthdayModal = loadable(() => import("../components/modals/Birthday"));
const NewRewardModal = loadable(() => import("../components/modals/NewReward"));

const CoFounderPage = React.lazy(() => import("./co-founder"));
const NotFoundPage = React.lazy(() => import("./Basic/NotFound"));
const PrivacyPolicyPage = React.lazy(() => import("./Basic/PrivacyPolicy"));
const RulesPage = React.lazy(() => import("./Basic/Rules"));
const SiteInfoPage = React.lazy(() => import("./Basic/SiteInfo"));
const VerifiedEmailPage = React.lazy(() => import("./Basic/VerifiedEmail"));
const ResetPasswordPage = React.lazy(() => import("./Basic/ResetPassword"));
const UnbanRequestPage = React.lazy(() => import("./Basic/UnbanRequest"));
const BannedPage = React.lazy(() => import("./Basic/Banned"));

const AccountPage = React.lazy(() => import("./Account/Account"));
const AvatarPage = React.lazy(() => import("./Account/Avatar"));
const NotificationsPage = React.lazy(() => import("./Account/Notifications"));
const ProfilePage = React.lazy(() => import("./Account/Profile"));
const SettingsPage = React.lazy(() => import("./Account/Settings"));

const BirthdayPostPage = React.lazy(() => import("./NewVent/BirthdayPost"));
const NewVentPage = React.lazy(() => import("./NewVent"));

const ChatWithStrangersPage = React.lazy(() => import("./ChatWithStrangers"));
const OmegleAlternativePage = React.lazy(() => import("./OmegleAlternative"));
const VentChatPage = React.lazy(() => import("./VentChat"));
const VentAnonymouslyPage = React.lazy(() => import("./VentAnonymously"));
const VentingWebsitesPage = React.lazy(() => import("./VentingWebsites"));
const ConversationsPage = React.lazy(() => import("./Conversations"));
const MakeFriendsPage = React.lazy(() => import("./MakeFriends"));
const OnlineUsersPage = React.lazy(() => import("./OnlineUsers"));
const RewardsPage = React.lazy(() => import("./Rewards"));

const QuoteContestPage = React.lazy(() => import("./QuoteContest"));
const TopQuotesMonthPage = React.lazy(() =>
  import("./QuoteContest/TopQuotesMonth")
);

const TagsIndividualPage = React.lazy(() => import("./tags/Individual"));
const TagsPage = React.lazy(() => import("./tags/All"));

const SearchPage = React.lazy(() => import("./Search"));
const LoginPage = React.lazy(() => import("./Login"));
const SignUpPage = React.lazy(() => import("./SignUp"));
const SubscribePage = React.lazy(() => import("./Subscribe"));
const SubSuccessPage = React.lazy(() => import("./Subscribe/Success"));

const IndividualVentPage = React.lazy(() => import("./Vents/Individual"));
const VentsPage = React.lazy(() => import("./Vents"));

function BannedShell() {
  const location = useLocation();
  if (location.pathname === "/unban-request") return <UnbanRequestPage />;
  return <BannedPage />;
}

function RoutesComp() {
  const isMounted = useRef(false);

  const [firstOnlineUsers, setFirstOnlineUsers] = useState<UserBasicInfo[]>([]);
  const [isUsersBirthday, setIsUsersBirthday] = useState(false);
  const [newReward, setNewReward] = useState<
    false | { karma_gained?: number; title?: string }
  >();
  const [totalOnlineUsers, setTotalOnlineUsers] = useState<number>();
  const [anonymous, setAnonymous] = useState(false);
  const [userBasicInfo, setUserBasicInfo] = useState<UserBasicInfo>({});
  const [userSubscription, setUserSubscription] = useState<boolean>();
  const [user, setUser] = useState<User>();
  const [loading, setLoading] = useState(true);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );

  useEffect(() => {
    const handleResize = () => setIsMobileOrTablet(getIsMobileOrTablet());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    isMounted.current = true;
    const unsubscribe = onAuthStateChanged(getAuth(), (nextUser) => {
      if (!isMounted.current) return;
      setLoading(false);

      if (nextUser) setUser(nextUser);
      else {
        setUser(undefined);
        setUserSubscription(undefined);
        setUserBasicInfo({});
        setAnonymous(false);
      }
    });

    return () => {
      isMounted.current = false;
      unsubscribe();
    };
  }, []);

  const handleOnIdle = () => {
    if (user && user.uid) {
      import("./util").then((functions) => {
        functions.setUserOnlineStatus("offline", user.uid);
      });
    }
  };

  const handleOnActive = () => {
    if (user && user.uid) {
      import("./util").then((functions) => {
        functions.setUserOnlineStatus("online", user.uid);
      });
    }
  };

  const handleOnAction = () => {
    if (user && user.uid) {
      import("./util").then(async (functions) => {
        await functions.setUserOnlineStatus("online", user.uid);
        import("../util").then(async (functions) => {
          functions.getTotalOnlineUsers((totalOnlineUsers) => {
            if (isMounted.current) {
              setTotalOnlineUsers(totalOnlineUsers);
              functions.getUserAvatars(
                () => isMounted.current,
                (firstOnlineUsers) => {
                  if (isMounted.current) setFirstOnlineUsers(firstOnlineUsers);
                }
              );
            }
          });
        });
      });
    }
  };

  useIdleTimer({
    onAction: handleOnAction,
    onActive: handleOnActive,
    onIdle: handleOnIdle,
    throttle: 10000,
    timeout: 1000 * 60 * 480,
  });

  useEffect(() => {
    let newRewardListenerUnsubscribe: (() => void) | undefined;
    let anonymousUnsubscribe: (() => void) | undefined;
    if (user) {
      import("./util").then((functions) => {
        newRewardListenerUnsubscribe = functions.newRewardListener(
          isMounted,
          setNewReward,
          user.uid
        );
        functions.getIsUsersBirthday(isMounted, setIsUsersBirthday, user.uid);
        functions.getIsUserSubscribed(isMounted, setUserSubscription, user.uid);
        functions.setIsUserOnlineToDatabase(user.uid);
      });

      import("../util").then((functions) => {
        functions.getUserBasicInfo((newBasicUserInfo) => {
          if (isMounted.current) setUserBasicInfo(newBasicUserInfo);
        }, user.uid);
      });

      anonymousUnsubscribe = onSnapshot(
        doc(db, "users_settings", user.uid),
        (snapshot) => {
          if (isMounted.current)
            setAnonymous(Boolean(snapshot.data()?.anonymous));
        }
      );
    }

    return () => {
      if (newRewardListenerUnsubscribe) newRewardListenerUnsubscribe();
      if (anonymousUnsubscribe) anonymousUnsubscribe();
    };
  }, [isMounted, user]);

  return (
    <ThemeProvider>
    <UserContext.Provider
      value={{
        anonymous,
        authLoading: loading,
        user,
        userBasicInfo,
        userSubscription,
        setAnonymous,
        setUserBasicInfo,
        setUserSubscription,
      }}
    >
      <OnlineUsersContext.Provider
        value={{
          firstOnlineUsers,
          setFirstOnlineUsers,
          setTotalOnlineUsers,
          totalOnlineUsers,
        }}
      >
        <Router>
          {user?.banned ? (
            <Suspense
              fallback={
                <Container className="flex-1 items-center justify-center bg-page">
                  <LoadingHeart />
                </Container>
              }
            >
              <BannedShell />
            </Suspense>
          ) : (
          <Container className="relative h-screen max-h-screen min-h-screen w-full flex-col">
            {!isMobileOrTablet && <Header />}
            {isMobileOrTablet && <MobileHeader />}

            <Container className="flex-1 overflow-hidden">
              {!isMobileOrTablet && <Sidebar />}

              {loading && (
                <Container className="flex-1 items-center justify-center bg-page">
                  <LoadingHeart />
                </Container>
              )}
              {!loading && (
                <Suspense
                  fallback={
                    <Container className="flex-1 items-center justify-center bg-page">
                      <LoadingHeart />
                    </Container>
                  }
                >
                  <Routes>
                    <Route path="co-founder" element={<CoFounderPage />} />
                    {!user && <Route path="account" element={<SignUpPage />} />}
                    {user && <Route path="account" element={<AccountPage />} />}
                    {!user && <Route path="avatar" element={<SignUpPage />} />}
                    {user && <Route path="avatar" element={<AvatarPage />} />}
                    {!user && (
                      <Route path="settings" element={<SignUpPage />} />
                    )}
                    {user && (
                      <Route path="settings" element={<SettingsPage />} />
                    )}
                    <Route path="/" element={<VentsPage />} />
                    <Route
                      path="birthday-post"
                      element={<BirthdayPostPage />}
                    />
                    <Route
                      path="chat-with-strangers"
                      element={<ChatWithStrangersPage />}
                    />
                    <Route
                      path="omegle-alternative"
                      element={<OmegleAlternativePage />}
                    />
                    <Route path="chat" element={<ConversationsPage />} />
                    <Route
                      path="feel-good-quotes-month"
                      element={<TopQuotesMonthPage />}
                    />
                    <Route path="make-friends" element={<MakeFriendsPage />} />
                    <Route path="my-feed" element={<VentsPage />} />
                    <Route
                      path="notifications"
                      element={<NotificationsPage />}
                    />
                    <Route path="people-online" element={<OnlineUsersPage />} />
                    <Route
                      path="privacy-policy"
                      element={<PrivacyPolicyPage />}
                    />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route
                      path="quote-contest"
                      element={<QuoteContestPage />}
                    />
                    <Route path="recent" element={<VentsPage />} />
                    <Route path="rewards" element={<RewardsPage />} />
                    <Route path="rules" element={<RulesPage />} />
                    <Route path="search" element={<SearchPage />} />
                    <Route path="login" element={<LoginPage mode="login" />} />
                    <Route path="signup" element={<LoginPage mode="signUp" />} />
                    <Route
                      path="forgot-password"
                      element={<LoginPage mode="forgotPassword" />}
                    />
                    <Route path="site-info" element={<SiteInfoPage />} />
                    <Route path="subscribe" element={<SubscribePage />} />
                    <Route
                      path="subscription-successful"
                      element={<SubSuccessPage />}
                    />
                    <Route path="tags" element={<TagsPage />} />
                    <Route
                      path="tags/:tagID"
                      element={<TagsIndividualPage />}
                    />
                    <Route path="vent-to-strangers" element={<NewVentPage />} />
                    <Route
                      path="vent-to-strangers/:id"
                      element={<NewVentPage />}
                    />
                    <Route path="vent-chat" element={<VentChatPage />} />
                    <Route
                      path="vent-anonymously"
                      element={<VentAnonymouslyPage />}
                    />
                    <Route
                      path="venting-websites"
                      element={<VentingWebsitesPage />}
                    />
                    <Route path="vent/:id" element={<IndividualVentPage />} />
                    <Route
                      path="vent/:id/:title"
                      element={<IndividualVentPage />}
                    />
                    <Route
                      path="verified-email"
                      element={<VerifiedEmailPage />}
                    />
                    <Route
                      path="reset-password"
                      element={<ResetPasswordPage />}
                    />
                    <Route
                      path="unban-request"
                      element={<UnbanRequestPage />}
                    />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Suspense>
              )}
            </Container>
            {newReward && (
              <NewRewardModal
                close={() => setNewReward(false)}
                newReward={newReward}
              />
            )}
            {isUsersBirthday && (
              <BirthdayModal close={() => setIsUsersBirthday(false)} />
            )}
          </Container>
          )}
        </Router>
      </OnlineUsersContext.Provider>
    </UserContext.Provider>
    </ThemeProvider>
  );
}

export default RoutesComp;
