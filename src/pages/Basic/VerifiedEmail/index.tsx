import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Result, Space } from "antd";

import Page from "../../../components/containers/Page";

import { handleVerifyEmail } from "./util";

function VerifiedEmail() {
  const [verifiedSuccessfully, setVerifiedSuccessly] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const location = useLocation();
  let { search } = location;
  const navigate = useNavigate();

  useEffect(() => {
    if (!search) {
      setErrorMessage("This verification link is missing a code.");
      return;
    }
    const oobMatch = /oobCode=([^&]+)/.exec(search);
    if (!oobMatch?.[1]) {
      setErrorMessage("This verification link is missing a code.");
      return;
    }
    const oobCode = oobMatch[1];

    handleVerifyEmail(navigate, oobCode, setErrorMessage, setVerifiedSuccessly);
  }, [navigate, search]);

  let resultStatus: "success" | "error" | "info" = "info";
  let resultTitle = "Loading";
  let resultSubTitle = "Loading";
  if (errorMessage) {
    resultStatus = "error";
    resultTitle = "Please try again";
    resultSubTitle = errorMessage;
  } else if (verifiedSuccessfully) {
    resultStatus = "success";
    resultTitle = "Email Verified successfully";
    resultSubTitle = "Click continue' to go home!";
  }

  return (
    <Page className="flex-col bg-page p-4" description="" title="Email Verified">
      <Space align="center" className="py-8" orientation="vertical">
        <Space
          align="center"
          className="relative w-full min-w-0 max-w-[1000px] bg-surface p-4 min-[940px]:p-8 min-[940px]:min-w-[280px] rounded-lg"
          orientation="vertical"
          size="small"
        >
          <Result
            extra={
              verifiedSuccessfully ? (
                <Button href="/" size="large" type="primary">
                  Continue
                </Button>
              ) : undefined
            }
            status={resultStatus}
            subTitle={resultSubTitle}
            title={resultTitle}
          />
        </Space>
      </Space>
    </Page>
  );
}

export default VerifiedEmail;
