import React, { useContext, useEffect, useState } from "react";
import { doc, updateDoc } from "../../db/firestore";
import { db } from "../../config/db_init";
import { useDocument } from "../../db/useDocument";
import { Button, message } from "antd";

import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../components/containers/Container";
import LoadingHeart from "../../components/views/loaders/Heart";
import Page from "../../components/containers/Page";
import SubscribeColumn from "../../components/SubscribeColumn";

import { ThemeContext, UserContext } from "../../context";
import { themePreferences } from "../../theme";
import type { Dispatch, SetStateAction } from "react";
import {
  getIsMobileOrTablet,
  getUserBasicInfo,
  useIsMounted,
} from "../../util";
import { getBlockedUsers, unblockUser } from "./util";

function SettingsSection() {
  const { user } = useContext(UserContext);
  const { preference, setPreference } = useContext(ThemeContext);
  const isMounted = useIsMounted();

  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [canLoadMore, setCanLoadMore] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );

  const settingsRef = user?.uid ? doc(db, "users_settings", user.uid) : null;
  const [settingsSnapshot] = useDocument(settingsRef);

  const handleChange = async (
    name: string,
    checked: boolean,
    notify = true
  ) => {
    await updateDoc(settingsRef, { [name]: checked });
    if (notify) message.success("Setting updated!");
  };

  useEffect(() => {
    if (isMounted()) setIsMobileOrTablet(getIsMobileOrTablet());
  }, [isMounted]);

  if (!user?.uid)
    return (
      <Container
        className={
          "items-center relative flex-col px-4 " +
          (isMobileOrTablet ? "min-w-[280px] w-screen max-w-[800px]" : "min-w-[280px] w-[50vw] max-w-[1000px]")
        }
      >
        <LoadingHeart />
      </Container>
    );

  return (
    <Page className="p-4">
      <Container>
        <Container className="flex-col flex-1 bg-surface rounded-lg gap-4 p-4">
          <Container className="flex-col">
            <h6 className="!text-accent !fill-accent font-bold">Appearance</h6>
            <Container className="gap-2 flex shrink-0 flex-wrap mt-2">
              {themePreferences.map((themePreference) => {
                let className = "text-secondary fill-secondary border border-line [&.active]:border-accent px-2 py-1 rounded";
                if (preference === themePreference.id)
                  className = "!text-accent !fill-accent active border border-line [&.active]:border-accent px-2 py-1 rounded";

                return (
                  <Button
                    className={className}
                    key={themePreference.id}
                    onClick={() => setPreference(themePreference.id)}
                  >
                    {themePreference.label}
                  </Button>
                );
              })}
            </Container>
          </Container>

          {!settingsSnapshot && <LoadingHeart />}

          {settingsSnapshot && (
          <>
          <Container className="flex-col">
            <h6 className="!text-accent !fill-accent font-bold">Master Notifications</h6>
            <Setting
              description="Recieve a notification I post a new vent"
              handleChange={handleChange}
              setAll
              setting="vent_new"
              settingsSnapshot={settingsSnapshot}
            />
            <Setting
              description="Recieve a notification when my vent recieves a new comment"
              handleChange={handleChange}
              setAll
              setting="vent_commented"
              settingsSnapshot={settingsSnapshot}
            />
            <Setting
              description="Recieve a notification when my vent recieves a new like"
              handleChange={handleChange}
              setAll
              setting="vent_like"
              settingsSnapshot={settingsSnapshot}
            />
            <Setting
              description="Recieve a notification when someone tags me in a vent or comment"
              handleChange={handleChange}
              setAll
              setting="comment_tagged"
              settingsSnapshot={settingsSnapshot}
            />
            <Setting
              description="Recieve a notification when my comment recieves a new like"
              handleChange={handleChange}
              setAll
              setting="comment_like"
              settingsSnapshot={settingsSnapshot}
            />
            <Setting
              description="Recieve a notification when my quote recieves a new like"
              handleChange={handleChange}
              setAll
              setting="quote_like"
              settingsSnapshot={settingsSnapshot}
            />
            <Setting
              description="Recieve a notification when a user signs up using my unique link"
              handleChange={handleChange}
              setAll
              setting="link_sign_up"
              settingsSnapshot={settingsSnapshot}
            />
          </Container>

          <Container className="flex-col pl-8">
            <h6 className="!text-accent !fill-accent font-bold">Email Notifications</h6>
            <Setting
              description="Email me when I post a new vent"
              handleChange={handleChange}
              setting="email_vent_new"
              settingsSnapshot={settingsSnapshot}
            />
            <Setting
              description="Email me when my vent recieves a new comment"
              handleChange={handleChange}
              setting="email_vent_commented"
              settingsSnapshot={settingsSnapshot}
            />
            <Setting
              description="Email me when my vent recieves a new like"
              handleChange={handleChange}
              setting="email_vent_like"
              settingsSnapshot={settingsSnapshot}
            />
            <Setting
              description="Email me when someone tags me in a vent or comment"
              handleChange={handleChange}
              setting="email_comment_tagged"
              settingsSnapshot={settingsSnapshot}
            />
            <Setting
              description="Email me when my comment recieves a new like"
              handleChange={handleChange}
              setting="email_comment_like"
              settingsSnapshot={settingsSnapshot}
            />
            <Setting
              description="Email me when my quote recieves a new like"
              handleChange={handleChange}
              setting="email_quote_like"
              settingsSnapshot={settingsSnapshot}
            />
            <Setting
              description="Email me when a user signs up using my link"
              handleChange={handleChange}
              setting="email_link_sign_up"
              settingsSnapshot={settingsSnapshot}
            />
            <Setting
              description="Receive periodic emails on important issues"
              handleChange={handleChange}
              setting="email_promotions"
              settingsSnapshot={settingsSnapshot}
            />
          </Container>

          <h6 className="!text-accent !fill-accent font-bold">Privacy and Content Preferences</h6>

          <Container className="flex-col items-start gap-4">
            <button
              className="cursor-pointer text-secondary border-b-2 border-line hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent"
              onClick={() => {
                if (blockedUsers && blockedUsers.length > 0) {
                  setBlockedUsers([]);
                  setCanLoadMore(false);
                } else
                  getBlockedUsers(
                    [],
                    isMounted,
                    setBlockedUsers,
                    setCanLoadMore,
                    user.uid
                  );
              }}
            >
              Blocked Users
            </button>

            {blockedUsers.map((blockedUserID) => (
              <UserDisplay
                blockedUserID={blockedUserID}
                key={blockedUserID}
                setBlockedUsers={setBlockedUsers}
                userID={user.uid}
              />
            ))}
            {canLoadMore && blockedUsers.length > 0 && (
              <Button
                onClick={() => {
                  getBlockedUsers(
                    blockedUsers,
                    isMounted,
                    setBlockedUsers,
                    setCanLoadMore,
                    user.uid
                  );
                }}
                size="large"
                type="primary"
              >
                Load More
              </Button>
            )}
          </Container>

          <p className="">
            Your private information will never be shared with anyone. Ever.
          </p>
          </>
          )}
        </Container>
        <SubscribeColumn slot="1120703532" />
      </Container>
    </Page>
  );
}

function UserDisplay({
  blockedUserID,
  setBlockedUsers,
  userID,
}: {
  blockedUserID: string;
  setBlockedUsers: Dispatch<SetStateAction<string[]>>;
  userID: string;
}) {
  const isMounted = useIsMounted();
  const [userBasicInfo, setUserBasicInfo] = useState<{ displayName?: string }>(
    {}
  );

  useEffect(() => {
    getUserBasicInfo((userBasicInfo) => {
      if (isMounted()) setUserBasicInfo(userBasicInfo);
    }, blockedUserID);
  }, [blockedUserID, isMounted]);

  return (
    <button
      className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent text-lg rounded gap-2 p-2"
      onClick={() => unblockUser(blockedUserID, setBlockedUsers, userID)}
    >
      {userBasicInfo.displayName}
      <FontAwesomeIcon icon={faXmark} />
    </button>
  );
}

function Setting({
  description,
  handleChange,
  setAll,
  settingsSnapshot,
  setting,
}: {
  description: string;
  handleChange: (name: string, checked: boolean, notify?: boolean) => Promise<void>;
  setAll?: boolean;
  settingsSnapshot: { data: () => Record<string, boolean> | undefined };
  setting: string;
}) {
  const master = "master_" + setting;
  const email = "email_" + setting;

  let main = master;
  if (!setAll) main = setting;

  return (
    <Container
      className="cursor-pointer items-center py-2"
      onClick={() => {
        if (setAll) {
          handleChange(master, !settingsSnapshot.data()?.[master]);
          handleChange(email, !settingsSnapshot.data()?.[master], false);
        } else handleChange(main, !settingsSnapshot.data()?.[main]);
      }}
    >
      <input
        className="mr-2"
        checked={!!settingsSnapshot.data()?.[main]}
        style={{ minWidth: "13px" }}
        type="checkbox"
      />

      <p className="">{description}</p>
    </Container>
  );
}

export default SettingsSection;
