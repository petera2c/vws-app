import { getAuth, sendPasswordResetEmail } from "../../../auth";

import { message } from "../../../antdMessage";

import { trackEvent } from "../../../analytics";
import { readErrorMessage } from "../../../util";

export const sendPasswordReset = ({ email }: { email: string }) => {
  sendPasswordResetEmail(getAuth(), email)
    .then(() => {
      trackEvent("forgot_password");
      message.success("Email password reset link sent!");
    })
    .catch((error) => {
      message.error(readErrorMessage(error));
    });
};
