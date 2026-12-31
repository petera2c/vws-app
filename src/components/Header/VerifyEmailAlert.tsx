import React from "react";
import { Alert, Button } from "antd";
import { message } from "../../antdMessage";

import { sendEmailVerification } from "../../auth";
import type { User } from "../../auth";
import { trackEvent } from "../../analytics";
import { readErrorMessage } from "../../util";

function VerifyEmailAlert({ user }: { user: User }) {
  return (
    <Alert
      action={
        <Button
          size="small"
          onClick={() => {
            user.reload();
            sendEmailVerification(user)
              .then(() => {
                trackEvent("resend_verification");
                message.success("Verification email sent");
              })
              .catch((error) => {
                message.error(readErrorMessage(error));
              });
          }}
        >
          Re-send verification link
        </Button>
      }
      title="Please verify your email address!"
      showIcon
      type="warning"
    />
  );
}

export default VerifyEmailAlert;
