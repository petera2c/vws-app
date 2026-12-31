import React, { useContext, useEffect, useState } from "react";
import dayjs, { type Dayjs } from "dayjs";
import TextArea from "react-textarea-autosize";
import { Button, message } from "antd";
import DatePicker from "./DatePicker";

import { faCakeCandles } from "@fortawesome/free-solid-svg-icons";
import { faEye } from "@fortawesome/free-solid-svg-icons";
import { faLock } from "@fortawesome/free-solid-svg-icons";
import { faMonument } from "@fortawesome/free-solid-svg-icons";
import { faPaperPlane } from "@fortawesome/free-solid-svg-icons";
import { faVenusMars } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../components/containers/Container";
import DeleteAccountModal from "../../components/modals/DeleteAccount";
import Page from "../../components/containers/Page";
import SubscribeColumn from "../../components/SubscribeColumn";

import { UserContext } from "../../context";
import type { UserBasicInfo } from "../../types";

import { calculateKarma, getIsMobileOrTablet, useIsMounted } from "../../util";
import { deleteAccountAndAllData, getUser, updateUser } from "./util";

function AccountSection() {
  const isMounted = useIsMounted();
  const { user, userBasicInfo, setUserBasicInfo } = useContext(UserContext);

  const [bio, setBio] = useState("");
  const [birthDate, setBirthDate] = useState<Dayjs | null>();
  const [canSeePassword, setCanSeePassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deleteAccountModal, setDeleteAccountModal] = useState(false);
  const [displayName, setDisplayName] = useState(
    userBasicInfo.displayName ? userBasicInfo.displayName : ""
  );
  const [email, setEmail] = useState(user?.email || "");
  const [gender, setGender] = useState("");
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );
  const [newPassword, setNewPassword] = useState("");
  const [pronouns, setPronouns] = useState("");
  const [userInfo, setUserInfo] = useState<UserBasicInfo>({});

  const setAccountInfo = (userInfo: UserBasicInfo) => {
    if (userInfo.bio) setBio(userInfo.bio);
    if (userInfo.birth_date) setBirthDate(dayjs(userInfo.birth_date));
    if (userInfo.gender) setGender(userInfo.gender);
    if (userInfo.pronouns) setPronouns(userInfo.pronouns);
  };

  useEffect(() => {
    setIsMobileOrTablet(getIsMobileOrTablet());

    getUser((userInfo) => {
      if (isMounted()) setAccountInfo(userInfo);
      if (userInfo && isMounted()) setUserInfo(userInfo);
    }, user?.uid);
  }, [isMounted, user]);

  return (
    <Page className="p-4">
      <Container>
        <Container className="flex-1 flex-col gap-4">
          <form
            className="flex-1 flex-col bg-surface p-4 rounded-lg"
            onSubmit={(event) => {
              event.preventDefault();
              updateUser(
                bio,
                birthDate,
                confirmPassword,
                displayName,
                email,
                gender,
                newPassword,
                pronouns,
                setUserBasicInfo,
                user,
                userInfo
              );
            }}
          >
            <h2 className="font-bold mb-4">Personal Information</h2>
            <Container className="flex shrink-0 flex-wrap">
              <Container
                className={
                  "flex-col pr-2 mb-4 " + (isMobileOrTablet ? "w-full" : "w-1/2")
                }
              >
                <label className="mb-2" htmlFor="account-display-name">Display Name</label>
                <Container className="items-center">
                  <FontAwesomeIcon className="text-muted mr-2" icon={faMonument} />
                  <input
                    className="w-full rounded"
                    id="account-display-name"
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Art Vandalay"
                    type="text"
                    value={displayName}
                  />
                </Container>
              </Container>
              <Container
                className={
                  "flex-col pr-2 mb-4 " + (isMobileOrTablet ? "w-full" : "w-1/2")
                }
              >
                <label className="mb-2" htmlFor="account-email">Email</label>
                <Container className="items-center">
                  <FontAwesomeIcon className="text-muted mr-2" icon={faPaperPlane} />
                  <input
                    className="w-full rounded"
                    id="account-email"
                    onChange={(e) => setEmail(e.target.value)}
                    name="email"
                    placeholder="artvandalay@gmail.com"
                    type="email"
                    value={email}
                  />
                </Container>
              </Container>
            </Container>

            <Container className="flex shrink-0 flex-wrap">
              <Container
                className={
                  "flex-col pr-2 mb-4 " + (isMobileOrTablet ? "w-full" : "w-1/2")
                }
              >
                <label className="mb-2" htmlFor="account-gender">Gender</label>
                <Container className="items-center">
                  <FontAwesomeIcon className="text-muted mr-2" icon={faVenusMars} />
                  <input
                    className="w-full rounded"
                    id="account-gender"
                    onChange={(e) => {
                      if (e.target.value.length > 50)
                        return message.error(
                          "You can not write more than 50 characters for your gender"
                        );

                      setGender(e.target.value);
                    }}
                    placeholder="Any"
                    type="text"
                    value={gender}
                  />
                </Container>
              </Container>
              <Container
                className={
                  "flex-col pr-2 mb-4 " + (isMobileOrTablet ? "w-full" : "w-1/2")
                }
              >
                <label className="mb-2" htmlFor="account-pronouns">Pronouns</label>
                <Container className="items-center">
                  <FontAwesomeIcon className="text-muted mr-2" icon={faVenusMars} />
                  <input
                    autoComplete="off"
                    className="w-full rounded"
                    id="account-pronouns"
                    onChange={(e) => {
                      if (e.target.value.length > 50)
                        return message.error(
                          "You can not write more than 50 characters for your pronoun"
                        );

                      setPronouns(e.target.value);
                    }}
                    name="pronouns"
                    placeholder="she/her he/him its/them"
                    type="text"
                    value={pronouns}
                  />
                </Container>
              </Container>
            </Container>

            <label className="mb-2" htmlFor="account-bio">Bio</label>
            <TextArea
              className="w-full py-2 px-4 rounded"
              id="account-bio"
              onChange={(event) => {
                if (calculateKarma(userBasicInfo) < 20)
                  return message.error(
                    "You need 20 karma points to interact with this"
                  );

                setBio(event.target.value);
              }}
              placeholder="Let us know about you"
              minRows={3}
              value={bio}
            />

            <Container className="w-full flex shrink-0 flex-wrap">
              <Container className="flex-col pr-2 mb-4">
                <Container className="items-center justify-start py-2">
                  <label className="mr-2 mb-2" htmlFor="account-birthday">Birthday</label>
                  <FontAwesomeIcon className="text-muted" icon={faCakeCandles} />
                </Container>

                <Container className="items-center">
                  <DatePicker
                    id="account-birthday"
                    value={
                      birthDate
                        ? dayjs(birthDate.format("YYYY/MM/DD"), "YYYY/MM/DD")
                        : null
                    }
                    format="YYYY/MM/DD"
                    onChange={(date) => {
                      if (!date) return setBirthDate(null);

                      const diffInYears = dayjs().diff(date) / 31536000000;
                      if (diffInYears > 11) setBirthDate(date);
                      else
                        message.error(
                          "You are too young to use this application"
                        );
                    }}
                    size="large"
                  />
                </Container>

                <p className="mt-8">
                  This information will be used to connect you with other users
                  with common interests. This information will not be sold or
                  shared with any 3rd party.
                </p>
              </Container>
            </Container>

            <h2 className="font-bold mb-4">Change your Password</h2>

            <Container className="flex shrink-0 flex-wrap">
              <Container
                className={
                  "flex-col pr-2 mb-4 " + (isMobileOrTablet ? "w-full" : "w-1/2")
                }
              >
                <label className="mb-2" htmlFor="account-new-password">New Password</label>
                <Container className="items-center">
                  <FontAwesomeIcon className="text-muted mr-2" icon={faLock} />

                  <input
                    autoComplete="new-password"
                    className="w-full rounded"
                    id="account-new-password"
                    name="password-change"
                    onChange={(e) => setNewPassword(e.target.value)}
                    type={canSeePassword ? "text" : "password"}
                    value={newPassword}
                  />
                </Container>
              </Container>
              <Container
                className={
                  "flex-col mb-4 " + (isMobileOrTablet ? "w-full" : "w-1/2")
                }
              >
                <label className="mb-2" htmlFor="account-confirm-password">Confirm Password</label>
                <Container className="items-center">
                  <Container className="flex-1 items-center">
                    <FontAwesomeIcon className="text-muted mr-2" icon={faLock} />
                    <input
                      autoComplete="new-password"
                      className="w-full rounded"
                      id="account-confirm-password"
                      name="confirm-password-change"
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      type={canSeePassword ? "text" : "password"}
                      value={confirmPassword}
                    />
                  </Container>
                  <Button
                    aria-label={canSeePassword ? "Hide password" : "Show password"}
                    onClick={() => setCanSeePassword(!canSeePassword)}
                    type="text"
                  >
                    <FontAwesomeIcon icon={faEye} />
                  </Button>
                </Container>
              </Container>
            </Container>
            <Container className="items-center justify-center p-4">
              <Button
                className="mx-1"
                htmlType="button"
                onClick={() => {
                  setDisplayName(user.displayName);
                  setEmail(user.email);
                  setNewPassword("");
                  setConfirmPassword("");
                  setAccountInfo(userInfo);
                }}
              >
                Cancel
              </Button>
              <Button className="mx-1" htmlType="submit" type="primary">
                Apply
              </Button>
            </Container>
          </form>

          <Container className="mt-4">
            <Button danger onClick={() => setDeleteAccountModal(true)}>
              Delete Account and All Data
            </Button>
          </Container>
        </Container>
        <SubscribeColumn />
      </Container>
      {deleteAccountModal && (
        <DeleteAccountModal
          close={() => setDeleteAccountModal(false)}
          submit={() => {
            deleteAccountAndAllData();
          }}
        />
      )}
    </Page>
  );
}

export default AccountSection;
