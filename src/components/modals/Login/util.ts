import { message } from "../../../antdMessage";

import { getAuth, signInWithEmailAndPassword } from "../../../auth";
import { trackEvent } from "../../../analytics";
import { readErrorMessage } from "../../../util";

import type { Dispatch, SetStateAction } from "react";

export const login = (
  { email, password }: { email: string; password: string },
  setActiveModal: Dispatch<SetStateAction<boolean | string>>
) => {
  signInWithEmailAndPassword(getAuth(), email.replace(/ /g, ""), password)
    .then(() => {
      trackEvent("login");
      setActiveModal("");
    })
    .catch((error) => {
      message.error(readErrorMessage(error));
    });
};
