import {
  collection,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  startAfter,
  updateDoc,
  where,
} from "../../db/firestore";
import {
  get,
  limitToFirst,
  orderByKey,
  ref,
  query as query2,
  set,
  startAfter as startAfter2,
} from "../../db/database";
import {
  getAuth,
  sendEmailVerification,
  updateEmail,
  updatePassword,
  updateProfile,
} from "../../auth";

import { db, db2 } from "../../config/db_init";

import { message } from "antd";
import { trackEvent } from "../../analytics";

import {
  displayNameErrors,
  getAgeFromBirthDate,
  getEndAtValueTimestamp,
  readErrorMessage,
} from "../../util";
import type { User } from "../../auth";
import type { Dayjs } from "dayjs";
import type { Dispatch, SetStateAction } from "react";
import type { Comment, IsMounted, Question, UserBasicInfo, Vent } from "../../types";

const deleteAccountField = async (field: string, userID: string) => {
  await updateDoc(doc(db, "users_info", userID), {
    [field]: deleteField(),
  });
};

export const deleteAccountAndAllData = async () => {
  const currentUser = getAuth().currentUser;
  if (!currentUser) return;
  await currentUser.delete();

  message.success("Your account is deleted");
};

export const followOrUnfollowUser = async (
  isMounted: IsMounted,
  option: boolean,
  setIsFollowing: Dispatch<SetStateAction<boolean | undefined>>,
  userID: string,
  userIDToFollow: string
) => {
  await set(
    ref(db2, "following/" + userID + "/" + userIDToFollow),
    option ? option : null
  );

  if (isMounted()) setIsFollowing(option);
  if (option) trackEvent("follow_user");
  else trackEvent("unfollow_user");
  message.success(
    option ? "Followed Successfully :)" : "Unfollowed Successfully :)"
  );
};

export const getBlockedUsers = async (
  blockedUsers: string[] | undefined,
  isMounted: IsMounted,
  setBlockedUsers: Dispatch<SetStateAction<string[]>>,
  setCanLoadMore: Dispatch<SetStateAction<boolean>>,
  userID: string
) => {
  const snapshot = await get(
    query2(
      ref(db2, "block_check_new/" + userID),
      orderByKey(),
      startAfter2(
        blockedUsers && blockedUsers.length > 0
          ? blockedUsers[blockedUsers.length - 1]
          : ""
      ),
      limitToFirst(10)
    )
  );

  if (!isMounted()) return;

  let newBlockedUsers: string[] = [];
  const blocked = snapshot.val();
  if (!blocked || typeof blocked !== "object") {
    setCanLoadMore(false);
    return;
  }

  for (let index in blocked) {
    if (index === "0" && blockedUsers && blockedUsers.length > 0) continue;
    newBlockedUsers.push(index);
  }

  if (newBlockedUsers.length > 0) {
    if (newBlockedUsers.length < 10) setCanLoadMore(false);
    else setCanLoadMore(true);

    if (blockedUsers && blockedUsers.length > 0) {
      return setBlockedUsers((oldBlockedUsers) => {
        if (oldBlockedUsers) return [...oldBlockedUsers, ...newBlockedUsers];
        else return newBlockedUsers;
      });
    } else {
      return setBlockedUsers(newBlockedUsers);
    }
  } else setCanLoadMore(false);
};

export const getIsFollowing = async (
  isMounted: IsMounted,
  setIsFollowing: Dispatch<SetStateAction<boolean | undefined>>,
  userID: string,
  userIDToFollow: string
) => {
  const isFollowingDoc = await get(
    ref(db2, "following/" + userID + "/" + userIDToFollow)
  );

  if (isMounted()) setIsFollowing(Boolean(isFollowingDoc.val()));
};

export const getUser = async (
  callback: (userInfo: UserBasicInfo) => void,
  userID?: string
) => {
  if (!userID) {
    message.error("Reload the page please. An unexpected error has occurred.");
    return {};
  }

  const authorDoc = await getDoc(doc(db, "users_info", userID));

  callback(authorDoc.exists() ? { ...authorDoc.data(), id: authorDoc.id } : {});
};

export const getUsersComments = async (
  isMounted: IsMounted,
  search: string,
  setCanLoadMoreComments: Dispatch<SetStateAction<boolean>>,
  setComments: Dispatch<SetStateAction<Comment[]>>,
  comments?: Comment[]
) => {
  let startAt = getEndAtValueTimestamp(comments);

  const snapshot = await getDocs(
    query(
      collection(db, "comments"),
      where("userID", "==", search),
      orderBy("server_timestamp", "desc"),
      startAfter(startAt),
      limit(10)
    )
  );

  if (!isMounted()) return;

  if (snapshot.docs && snapshot.docs.length > 0) {
    let newComments = snapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
      doc,
    }));

    if (newComments.length < 10) setCanLoadMoreComments(false);
    else setCanLoadMoreComments(true);
    if (comments) {
      return setComments((oldComments) => {
        if (oldComments) return [...oldComments, ...newComments];
        else return newComments;
      });
    } else {
      return setComments(newComments);
    }
  } else return setCanLoadMoreComments(false);
};

export const getUsersQuestions = async (
  isMounted: IsMounted,
  search: string,
  setCanLoadMoreQuestions: Dispatch<SetStateAction<boolean>>,
  setQuestions: Dispatch<SetStateAction<Question[]>>,
  questions?: Question[],
  includeUnanswered?: boolean
) => {
  let startAt = getEndAtValueTimestamp(questions);

  const loadQuestions = () => {
    if (includeUnanswered)
      return getDocs(
        query(
          collection(db, "questions"),
          where("profileUserID", "==", search),
          orderBy("server_timestamp", "desc"),
          startAfter(startAt),
          limit(10)
        )
      );
    return getDocs(
      query(
        collection(db, "questions"),
        where("profileUserID", "==", search),
        where("answered", "==", true),
        orderBy("answered_timestamp", "desc"),
        startAfter(startAt),
        limit(10)
      )
    );
  };

  const snapshot = await loadQuestions();

  if (!isMounted()) return;

  if (snapshot.docs && snapshot.docs.length > 0) {
    let newQuestions = snapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
      doc,
    }));

    if (newQuestions.length < 10) setCanLoadMoreQuestions(false);
    else setCanLoadMoreQuestions(true);
    if (questions) {
      return setQuestions((oldQuestions) => {
        if (oldQuestions) return [...oldQuestions, ...newQuestions];
        else return newQuestions;
      });
    } else {
      return setQuestions(newQuestions);
    }
  } else return setCanLoadMoreQuestions(false);
};

export const getUsersVents = async (
  isMounted: IsMounted,
  search: string,
  setCanLoadMoreVents: Dispatch<SetStateAction<boolean>>,
  setVents: Dispatch<SetStateAction<Vent[]>>,
  vents?: Vent[]
) => {
  let startAt = getEndAtValueTimestamp(vents);

  const snapshot = await getDocs(
    query(
      collection(db, "vents"),
      where("userID", "==", search),
      orderBy("server_timestamp", "desc"),
      startAfter(startAt),
      limit(10)
    )
  );

  if (!isMounted()) return;

  if (snapshot.docs && snapshot.docs.length > 0) {
    let newVents = snapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
      doc,
    }));

    if (newVents.length < 10) setCanLoadMoreVents(false);
    else setCanLoadMoreVents(true);
    if (vents) {
      return setVents((oldVents) => {
        if (oldVents) return [...oldVents, ...newVents];
        else return newVents;
      });
    } else {
      return setVents(newVents);
    }
  } else return setCanLoadMoreVents(false);
};

export const updateDefaultProfileSection = async (
  defaultProfileSection: string,
  userID: string
) => {
  await setDoc(
    doc(db, "users_info", userID),
    { default_profile_section: defaultProfileSection },
    { merge: true }
  );
  message.success("Default profile section updated!");
};

export const unblockUser = async (
  blockedUserID: string,
  setBlockedUsers: Dispatch<SetStateAction<string[]>>,
  userID: string
) => {
  await set(ref(db2, "block_check_new/" + userID + "/" + blockedUserID), null);

  setBlockedUsers((blockedUsers) => {
    blockedUsers.splice(
      blockedUsers.findIndex(
        (blockedUserID2) => blockedUserID2 === blockedUserID
      ),
      1
    );
    return [...blockedUsers];
  });
  message.success("User has been unblocked :)");
};

export const updateUser = async (
  bio: string | undefined,
  birthDate: Dayjs | null | undefined,
  confirmPassword: string | undefined,
  displayName: string | undefined,
  education: string | number | undefined,
  email: string | undefined,
  gender: string | undefined,
  kids: string | number | undefined,
  newPassword: string | undefined,
  partying: string | number | undefined,
  politics: string | number | undefined,
  pronouns: string | undefined,
  religion: string | number | undefined,
  setUserBasicInfo: Dispatch<SetStateAction<UserBasicInfo>>,
  user: User,
  userInfo: UserBasicInfo
) => {
  let changesFound = false;
  let birthdayChanged = false;

  if (userInfo.birth_date && !birthDate) birthdayChanged = true;
  if (birthDate)
    if (userInfo.birth_date !== birthDate.valueOf()) birthdayChanged = true;

  if (
    birthdayChanged &&
    typeof userInfo.birth_date === "number" &&
    getAgeFromBirthDate(userInfo.birth_date) < 18 &&
    (!birthDate || getAgeFromBirthDate(birthDate.valueOf()) >= 18)
  )
    return message.error("Birthday cannot be changed to 18 or older");

  if (
    birthdayChanged ||
    (userInfo.bio || "") !== (bio || "") ||
    userInfo.education !== education ||
    (userInfo.gender || "") !== (gender || "") ||
    userInfo.kids !== kids ||
    userInfo.partying !== partying ||
    userInfo.politics !== politics ||
    (userInfo.pronouns || "") !== (pronouns || "") ||
    userInfo.religion !== religion
  ) {
    if (gender && gender.length > 15)
      return message.error("Gender can only be a maximum of 15 characters.");
    if (pronouns && pronouns.length > 15)
      return message.error("Pronouns can only be a maximum of 15 characters.");
    if (bio && bio.length > 500)
      return message.error("Bio has a maximum of 500 characters");

    changesFound = true;

    if (education === undefined && userInfo.education !== undefined)
      deleteAccountField("education", user.uid);
    if (kids === undefined && userInfo.kids !== undefined)
      deleteAccountField("kids", user.uid);
    if (partying === undefined && userInfo.partying !== undefined)
      deleteAccountField("partying", user.uid);
    if (politics === undefined && userInfo.politics !== undefined)
      deleteAccountField("politics", user.uid);
    if (religion === undefined && userInfo.religion !== undefined)
      deleteAccountField("religion", user.uid);

    setDoc(
      doc(db, "users_info", user.uid),
      {
        bio,
        birth_date: birthDate ? birthDate.valueOf() : null,
        gender,
        pronouns,
        ...whatInformationHasChanged(
          education,
          kids,
          partying,
          politics,
          religion,
          userInfo
        ),
      },
      { merge: true }
    );

    message.success("Your account information has been changed");
  }

  if (displayName && displayName !== user.displayName) {
    if (displayNameErrors(displayName)) return;

    changesFound = true;

    updateProfile(user, {
      displayName,
    })
      .then(async () => {
        await updateDoc(doc(db, "users_display_name", user.uid), {
          displayName,
        });

        setUserBasicInfo((oldInfo) => {
          let temp = { ...oldInfo };
          temp.displayName = displayName;
          return temp;
        });

        message.success("Display name updated!");
      })
      .catch((error) => {
        message.error(error.message);
      });
  }

  if (email && email !== user.email) {
    changesFound = true;
    updateEmail(user, email)
      .then(() => {
        user.reload();
        sendEmailVerification(user)
          .then(() => {
            message.success("Verification email sent! :)");
          })
          .catch((error) => {
            message.error(readErrorMessage(error));
          });
      })
      .catch((error) => {
        message.error(error.message);
      });
  }
  if (newPassword && confirmPassword)
    if (newPassword === confirmPassword) {
      changesFound = true;

      updatePassword(user, newPassword)
        .then(() => {
          message.success("Changed password successfully!");
        })
        .catch((error: { message?: string }) => {
          message.error(error.message);
        });
    } else message.error("Passwords are not the same!");

  if (!changesFound) message.info("No changes!");
};

const whatInformationHasChanged = (
  education: string | number | undefined,
  kids: string | number | undefined,
  partying: string | number | undefined,
  politics: string | number | undefined,
  religion: string | number | undefined,
  userInfo: UserBasicInfo
) => {
  let temp: {
    education?: string | number;
    kids?: string | number;
    partying?: string | number;
    politics?: string | number;
    religion?: string | number;
  } = {};

  if (userInfo.education !== education && education !== undefined)
    temp.education = education;
  if (userInfo.kids !== kids && kids !== undefined) temp.kids = kids;
  if (userInfo.partying !== partying && partying !== undefined)
    temp.partying = partying;
  if (userInfo.politics !== politics && politics !== undefined)
    temp.politics = politics;
  if (userInfo.religion !== religion && religion !== undefined)
    temp.religion = religion;
  return temp;
};
