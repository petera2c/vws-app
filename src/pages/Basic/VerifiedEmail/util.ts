import { applyActionCode, getAuth } from "../../../auth";
import { readErrorMessage } from "../../../util";

import type { NavigateFunction } from "react-router-dom";
import type { Dispatch, SetStateAction } from "react";

export const handleVerifyEmail = (
  navigate: NavigateFunction,
  oobCode: string,
  setErrorMessage: Dispatch<SetStateAction<string>>,
  setVerifiedSuccess: Dispatch<SetStateAction<boolean>>
) => {
  applyActionCode(getAuth(), oobCode)
    .then(() => {
      setVerifiedSuccess(true);
      setTimeout(() => {
        navigate("/");
      }, 2000);
    })
    .catch((error) => {
      setErrorMessage(readErrorMessage(error));
    });
};
