import {
  createUserWithEmailAndPassword,
  getAuth,
  sendEmailVerification,
} from "../../../auth";
import { doc, setDoc } from "../../../db/firestore";
import { apiPost } from "../../../config/api";
import { db } from "../../../config/db_init";
import dayjs from "dayjs";
import { message } from "../../../antdMessage";
import Cookies from "universal-cookie";

import { trackEvent } from "../../../analytics";
import { displayNameErrors, readErrorMessage } from "../../../util";
import type { NavigateFunction } from "react-router-dom";
import type { Dispatch, SetStateAction } from "react";
import type { UserBasicInfo } from "../../../types";

const cookies = new Cookies();

export const signUp = (
  {
    email,
    displayName,
    password,
    passwordConfirm,
  }: {
    displayName: string;
    email: string;
    password: string;
    passwordConfirm: string;
  },
  navigate: NavigateFunction,
  setActiveModal: Dispatch<SetStateAction<boolean | string>>,
  setUserBasicInfo: Dispatch<SetStateAction<UserBasicInfo>>
) => {
  if (displayNameErrors(displayName)) return;

  if (password !== passwordConfirm)
    return message.error("Passwords do not match.");

  const referral = cookies.get("referral");

  createUserWithEmailAndPassword(getAuth(), email.replace(/ /g, ""), password)
    .then(async (res) => {
      if (res.user) {
        await apiPost("/api/setupUser", {});
        await setDoc(doc(db, "users_display_name", res.user.uid), {
          server_timestamp: dayjs(res.user.metadata.creationTime).valueOf(),
          displayName,
        });

        if (referral)
          await setDoc(doc(db, "invited_users", res.user.uid), {
            referral_secondary_uid: referral,
          });

        await setDoc(doc(db, "users_settings", res.user.uid), {
          email_comment_like: true,
          email_comment_tagged: true,
          email_link_sign_up: true,
          email_promotions: true,
          email_quote_like: true,
          email_vent_commented: true,
          email_vent_like: true,
          email_vent_new: true,
          master_comment_like: true,
          master_comment_tagged: true,
          master_link_sign_up: true,
          master_quote_like: true,
          master_vent_commented: true,
          master_vent_like: true,
          master_vent_new: true,
          offensive_content: true,
        });

        sendEmailVerification(res.user);

        setUserBasicInfo({
          server_timestamp: dayjs(res.user.metadata.creationTime).valueOf(),
          displayName,
        });

        trackEvent("sign_up");
        setActiveModal(false);
        navigate("/rules");
      }
    })
    .catch((e) => {
      message.error(readErrorMessage(e));
    });
};
