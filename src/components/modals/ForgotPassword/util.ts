import { getAuth, sendPasswordResetEmail } from "../../../auth";

import { message } from "../../../antdMessage";

import { readErrorMessage } from "../../../util";

export const sendPasswordReset = ({ email }: { email: string }) => {
  sendPasswordResetEmail(getAuth(), email)
    .then(() => {
      message.success("Email password reset link sent!");
    })
    .catch((error) => {
      message.error(readErrorMessage(error));
    });
};
