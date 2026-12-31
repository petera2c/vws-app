import React, { useContext, useEffect, useState } from "react";
import { doc, updateDoc } from "../../db/firestore";
import { db } from "../../config/db_init";
import { useDocument } from "../../db/useDocument";
import { Button, Checkbox, Radio } from "antd";

import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../components/containers/Container";
import SaveStatus, { useSaveStatus } from "../../components/SaveStatus";
import LoadMoreButton from "../../components/LoadMoreButton";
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
  const { finishSave, startSave, status } = useSaveStatus();

  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);
  const [canLoadMore, setCanLoadMore] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );
  const settingsRef = user?.uid ? doc(db, "users_settings", user.uid) : null;
  const [settingsSnapshot] = useDocument(settingsRef);

  const handleChange = async (name: string, checked: boolean) => {
    startSave();
    await updateDoc(settingsRef, { [name]: checked });
    if (isMounted()) finishSave();
  };

  useEffect(() => {
    if (isMounted()) setIsMobileOrTablet(getIsMobileOrTablet());
  }, [isMounted]);

  if (!user?.uid)
    return (
      <Container
        className={
          "items-center relative flex-col px-4 " +
          (isMobileOrTablet ? "min-w-[280px] w-full max-w-[800px]" : "min-w-[280px] w-full max-w-[1000px]")
        }
      >
        <LoadingHeart />
      </Container>
    );

  return (
    <Page className="p-4">
      <Container className="flex-1 w-full">
        <Container className="flex-col flex-1 w-full bg-surface rounded-lg gap-4 p-4">
          <Container className="flex-col">
            <Container className="items-center">
              <h2 className="font-bold">Appearance</h2>
              <SaveStatus status={status} />
            </Container>
            <Radio.Group
              className="mt-2"
              onChange={(event) => {
                const nextPreference = event.target.value;
                if (
                  nextPreference === "system" ||
                  nextPreference === "light" ||
                  nextPreference === "dark"
                ) {
                  setPreference(nextPreference);
                  startSave();
                  finishSave();
                }
              }}
              value={preference}
            >
              {themePreferences.map((themePreference) => (
                <Radio key={themePreference.id} value={themePreference.id}>
                  {themePreference.label}
                </Radio>
              ))}
            </Radio.Group>
          </Container>

          {!settingsSnapshot && (
            <Container className="flex-1 w-full items-center justify-center">
              <LoadingHeart />
            </Container>
          )}

          {settingsSnapshot && (
          <>
          <Container className="flex-col">
            <h2 className="font-bold">Master Notifications</h2>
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

          <Container className="flex-col pl-4 min-[940px]:pl-8">
            <h2 className="font-bold">Email Notifications</h2>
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

          <h2 className="font-bold">Privacy and Content Preferences</h2>

          <Container className="flex-col items-start gap-4">
            <Button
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
            </Button>

            {blockedUsers.map((blockedUserID) => (
              <UserDisplay
                blockedUserID={blockedUserID}
                key={blockedUserID}
                setBlockedUsers={setBlockedUsers}
                userID={user.uid}
              />
            ))}
            {canLoadMore && blockedUsers.length > 0 && (
              <LoadMoreButton
                onClick={() => {
                  getBlockedUsers(
                    blockedUsers,
                    isMounted,
                    setBlockedUsers,
                    setCanLoadMore,
                    user.uid
                  );
                }}
              >
                Load More
              </LoadMoreButton>
            )}
          </Container>

          <p className="">
            Your private information will never be shared with anyone. Ever.
          </p>
          </>
          )}
        </Container>
        <SubscribeColumn />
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
    <Button onClick={() => unblockUser(blockedUserID, setBlockedUsers, userID)}>
      {userBasicInfo.displayName}
      <FontAwesomeIcon icon={faXmark} />
    </Button>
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
  handleChange: (name: string, checked: boolean) => Promise<void>;
  setAll?: boolean;
  settingsSnapshot: { data: () => Record<string, boolean> | undefined };
  setting: string;
}) {
  const master = "master_" + setting;
  const email = "email_" + setting;

  let main = master;
  if (!setAll) main = setting;

  return (
    <label className="flex items-center py-2 cursor-pointer">
      <Checkbox
        checked={!!settingsSnapshot.data()?.[main]}
        className="mr-2"
        onChange={() => {
          if (setAll) {
            handleChange(master, !settingsSnapshot.data()?.[master]);
            handleChange(email, !settingsSnapshot.data()?.[master]);
          } else handleChange(main, !settingsSnapshot.data()?.[main]);
        }}
      >
        {description}
      </Checkbox>
    </label>
  );
}

export default SettingsSection;
