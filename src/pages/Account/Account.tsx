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
import { faTransgender } from "@fortawesome/free-solid-svg-icons";
import { faVenusMars } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../components/containers/Container";
import DeleteAccountModal from "../../components/modals/DeleteAccount";
import Page from "../../components/containers/Page";
import SubscribeColumn from "../../components/SubscribeColumn";

import { UserContext } from "../../context";
import type { UserBasicInfo } from "../../types";

import {
  educationList,
  kidsList,
  partyingList,
  politicalBeliefsList,
  religiousBeliefsList,
} from "../../PersonalOptions";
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

  const [education, setEducation] = useState<string | number>();
  const [kids, setKids] = useState<string | number>();
  const [partying, setPartying] = useState<string | number>();
  const [politics, setPolitics] = useState<string | number>();
  const [religion, setReligion] = useState<string | number>();

  const setAccountInfo = (userInfo: UserBasicInfo) => {
    if (userInfo.bio) setBio(userInfo.bio);
    if (userInfo.birth_date) setBirthDate(dayjs(userInfo.birth_date));
    if (userInfo.education !== undefined) setEducation(userInfo.education);
    if (userInfo.gender) setGender(userInfo.gender);
    if (userInfo.kids !== undefined) setKids(userInfo.kids);
    if (userInfo.partying !== undefined) setPartying(userInfo.partying);
    if (userInfo.politics !== undefined) setPolitics(userInfo.politics);
    if (userInfo.pronouns) setPronouns(userInfo.pronouns);
    if (userInfo.religion !== undefined) setReligion(userInfo.religion);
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
          <form className="flex-1 flex-col bg-surface p-4 rounded-lg">
            <h6 className="!text-accent !fill-accent font-bold mb-4">Personal Information</h6>
            <Container className="flex shrink-0 flex-wrap">
              <Container
                className={
                  "flex-col pr-2 mb-4 " + (isMobileOrTablet ? "w-full" : "w-1/2")
                }
              >
                <p className="mb-2">Display Name</p>
                <Container className="items-center justify-center bg-surface-muted py-1 px-2 rounded">
                  <FontAwesomeIcon className="text-muted mr-2" icon={faMonument} />
                  <input
                    className="w-full !border-none outline-none bg-surface-muted rounded"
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
                <p className="mb-2">Email</p>
                <Container className="items-center justify-center bg-surface-muted py-1 px-2 rounded">
                  <FontAwesomeIcon className="text-muted mr-2" icon={faPaperPlane} />
                  <input
                    className="w-full !border-none outline-none bg-surface-muted rounded"
                    onChange={(e) => setEmail(e.target.value)}
                    name="email"
                    placeholder="artvandalay@gmail.com"
                    type="text"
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
                <p className="mb-2">Gender</p>
                <Container className="items-center justify-center bg-surface-muted py-1 px-2 rounded">
                  <FontAwesomeIcon className="text-muted mr-2" icon={faVenusMars} />
                  <FontAwesomeIcon
                    className="text-muted mr-2"
                    icon={faTransgender}
                  />
                  <input
                    className="w-full !border-none outline-none bg-surface-muted rounded"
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
                <p className="mb-2">Pronouns</p>
                <Container className="items-center justify-center bg-surface-muted py-1 px-2 rounded">
                  <FontAwesomeIcon className="text-muted mr-2" icon={faVenusMars} />
                  <FontAwesomeIcon
                    className="text-muted mr-2"
                    icon={faTransgender}
                  />
                  <input
                    autoComplete="off"
                    className="w-full !border-none outline-none bg-surface-muted rounded"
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

            <p className="mb-2">Bio</p>
            <TextArea
              className="w-full py-2 px-4 rounded"
              onChange={(event) => {
                if (calculateKarma(userBasicInfo) < 20)
                  return message.error(
                    "You need 20 karma points to interact with this :)"
                  );

                setBio(event.target.value);
              }}
              placeholder="Let us know about you :)"
              minRows={3}
              value={bio}
            />

            <Container className="w-full flex shrink-0 flex-wrap">
              <Container className="flex-col pr-2 mb-4">
                <Container className="items-center justify-start py-2">
                  <p className="mr-2 mb-2">Birthday</p>
                  <FontAwesomeIcon className="text-muted" icon={faCakeCandles} />
                </Container>

                <Container className="items-center">
                  <DatePicker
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
                          "You are too young to use this application :'("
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
                <Container className="w-full flex-col items-start justify-center py-2 mt-4">
                  <p className="mr-2 mb-2">Partying</p>
                  <Container className="gap-2 flex shrink-0 flex-wrap">
                    {partyingList.map((str, index) => {
                      return (
                        <Button
                          className={
                            "text-secondary fill-secondary border border-line [&.active]:border-accent px-2 py-1 rounded " +
                            (partying === index ? "!text-accent !fill-accent active" : "")
                          }
                          key={index}
                          onClick={(e) => {
                            e.preventDefault();
                            if (partying !== index) setPartying(index);
                            else setPartying(undefined);
                          }}
                          size="large"
                        >
                          {str}
                        </Button>
                      );
                    })}
                  </Container>
                </Container>

                <Container className="w-full flex-col items-start justify-center py-2 mt-4">
                  <p className="mr-2 mb-2">Political Beliefs</p>
                  <Container className="gap-2 flex shrink-0 flex-wrap">
                    {politicalBeliefsList.map((str, index) => {
                      return (
                        <Button
                          className={
                            "text-secondary fill-secondary border border-line [&.active]:border-accent px-2 py-1 rounded " +
                            (politics === index ? "!text-accent !fill-accent active" : "")
                          }
                          key={index}
                          onClick={(e) => {
                            e.preventDefault();

                            if (politics !== index) setPolitics(index);
                            else setPolitics(undefined);
                          }}
                          size="large"
                        >
                          {str}
                        </Button>
                      );
                    })}
                  </Container>
                </Container>
                <Container className="w-full flex-col items-start justify-center py-2 mt-4">
                  <p className="mr-2 mb-2">Religious Beliefs</p>
                  <Container className="gap-2 flex shrink-0 flex-wrap">
                    {religiousBeliefsList.map((str, index) => {
                      return (
                        <Button
                          className={
                            "text-secondary fill-secondary border border-line [&.active]:border-accent px-2 py-1 rounded " +
                            (religion === str ? "!text-accent !fill-accent active" : "")
                          }
                          key={index}
                          onClick={(e) => {
                            e.preventDefault();

                            if (religion !== str) setReligion(str);
                            else setReligion(undefined);
                          }}
                          size="large"
                        >
                          {str}
                        </Button>
                      );
                    })}
                  </Container>
                </Container>
                <Container className="w-full flex-col items-start justify-center py-2 mt-4">
                  <p className="mr-2 mb-2">Education</p>
                  <Container className="gap-2 flex shrink-0 flex-wrap">
                    {educationList.map((str, index) => {
                      return (
                        <Button
                          className={
                            "text-secondary fill-secondary border border-line [&.active]:border-accent px-2 py-1 rounded " +
                            (education === index ? "!text-accent !fill-accent active" : "")
                          }
                          key={index}
                          onClick={(e) => {
                            e.preventDefault();

                            if (education !== index) setEducation(index);
                            else setEducation(undefined);
                          }}
                          size="large"
                        >
                          {str}
                        </Button>
                      );
                    })}
                  </Container>
                </Container>
                <Container className="w-full flex-col items-start justify-center py-2 mt-4">
                  <p className="mb-2 mr-2">Do you have kids?</p>
                  <Container className="gap-2 flex shrink-0 flex-wrap">
                    {kidsList.map((str, index) => {
                      return (
                        <Button
                          className={
                            "text-secondary fill-secondary border border-line [&.active]:border-accent px-2 py-1 rounded " +
                            (kids === index ? "!text-accent !fill-accent active" : "")
                          }
                          key={index}
                          onClick={(e) => {
                            e.preventDefault();

                            if (kids !== index) setKids(index);
                            else setKids(undefined);
                          }}
                          size="large"
                        >
                          {str}
                        </Button>
                      );
                    })}
                  </Container>
                </Container>
              </Container>
            </Container>

            <h6 className="!text-accent !fill-accent font-bold mb-4">Change your Password</h6>

            <Container className="flex shrink-0 flex-wrap">
              <Container
                className={
                  "flex-col pr-2 mb-4 " + (isMobileOrTablet ? "w-full" : "w-1/2")
                }
              >
                <p className="mb-2">New Password</p>
                <Container className="items-center justify-center bg-surface-muted py-1 px-2 rounded">
                  <FontAwesomeIcon className="text-muted mr-2" icon={faLock} />

                  <input
                    autoComplete="off"
                    className="w-full !border-none outline-none bg-surface-muted rounded"
                    name="password-change"
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="*******"
                    type={canSeePassword ? "" : "password"}
                    value={newPassword}
                  />
                </Container>
              </Container>
              <Container
                className={
                  "flex-col mb-4 " + (isMobileOrTablet ? "w-full" : "w-1/2")
                }
              >
                <p className="mb-2">Confirm Password</p>
                <Container className="items-center">
                  <Container className="flex-1 items-center justify-center bg-surface-muted py-1 px-2 rounded">
                    <FontAwesomeIcon className="text-muted mr-2" icon={faLock} />
                    <input
                      autoComplete="off"
                      className="w-full !border-none outline-none bg-surface-muted rounded"
                      name="confirm-password-change"
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="*******"
                      type={canSeePassword ? "" : "password"}
                      value={confirmPassword}
                    />
                  </Container>
                  <FontAwesomeIcon
                    className={
                      "cursor-pointer ml-2 " + (canSeePassword ? "!text-accent !fill-accent active" : "")
                    }
                    icon={faEye}
                    onClick={() => setCanSeePassword(!canSeePassword)}
                  />
                </Container>
              </Container>
            </Container>
          </form>
          <Container className="items-center justify-center bg-surface p-4 rounded-lg">
            <Button
              className="flex items-center justify-center text-secondary border border-secondary py-2 px-8 mx-1 rounded"
              onClick={() => {
                setDisplayName(user.displayName);
                setEmail(user.email);
                setNewPassword("");
                setConfirmPassword("");
                setAccountInfo(userInfo);
              }}
              size="large"
            >
              Cancel
            </Button>
            <Button
              className="flex items-center justify-center cursor-pointer text-accent border border-accent bg-surface hover:text-on-accent hover:bg-accent [&.active]:text-on-accent [&.active]:bg-accent py-2 px-8 mx-1 rounded"
              onClick={() =>
                updateUser(
                  bio,
                  birthDate,
                  confirmPassword,
                  displayName,
                  education,
                  email,
                  gender,
                  kids,
                  newPassword,
                  partying,
                  politics,
                  pronouns,
                  religion,
                  setUserBasicInfo,
                  user,
                  userInfo
                )
              }
              size="large"
            >
              Apply
            </Button>
          </Container>

          <Container className="mt-4">
            <button
              className="cursor-pointer hover:underline text-secondary fill-secondary"
              onClick={() => setDeleteAccountModal(true)}
              type="button"
            >
              Delete Account and All Data
            </button>
          </Container>
        </Container>
        <SubscribeColumn slot="1200594581" />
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
