import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Space, message } from "antd";

import Page from "../../../components/containers/Page";

import { resetPassword } from "../../../auth";

function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const oobMatch = /oobCode=([^&]+)/.exec(location.search);
  const oobCode = oobMatch?.[1] || "";

  return (
    <Page className="column bg-page pa16" description="" title="Reset Password">
      <Space align="center" className="py32" direction="vertical">
        <Space
          align="center"
          className="container large bg-surface pa32 br8"
          direction="vertical"
          size="small"
        >
          <h1 className="tac">Reset Password</h1>
          <input
            className="py8 px16 mb8 br4"
            type="password"
            placeholder="New password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <input
            className="py8 px16 mb8 br4"
            type="password"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
          <Button
            size="large"
            type="primary"
            onClick={async () => {
              if (!oobCode) return message.error("Invalid reset link");
              if (password !== confirmPassword)
                return message.error("Passwords do not match.");
              try {
                await resetPassword(oobCode, password);
                message.success("Password updated");
                navigate("/");
              } catch (error) {
                if (error instanceof Error) message.error(error.message);
              }
            }}
          >
            Save Password
          </Button>
        </Space>
      </Space>
    </Page>
  );
}

export default ResetPassword;
