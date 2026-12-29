import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Space } from "antd";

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

  return (
    <Page className="flex-col bg-page p-4" description="" title="Email Verified">
      <Space align="center" className="py-8" direction="vertical">
        <Space
          align="center"
          className="relative min-w-[280px] w-[50vw] max-w-[1000px] bg-surface p-8 rounded-lg"
          direction="vertical"
          size="small"
        >
          <Space direction="vertical">
            <h1 className="text-center">
              {!errorMessage
                ? verifiedSuccessfully
                  ? "Email Verified successfully :)"
                  : "Loading"
                : "Please try again :'("}
            </h1>

            <p className="text-center mb-4">
              {!errorMessage
                ? verifiedSuccessfully
                  ? "Click continue' to go home!"
                  : "Loading"
                : errorMessage}
            </p>
          </Space>
          {verifiedSuccessfully && (
            <Button href="/" size="large" type="primary">
              Continue
            </Button>
          )}
        </Space>
      </Space>
    </Page>
  );
}

export default VerifiedEmail;
