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
    <Page className="flex-col bg-page p-4" description="" title="Reset Password">
      <Space align="center" className="py-8" direction="vertical">
        <Space
          align="center"
          className="relative min-w-[280px] w-[50vw] max-w-[1000px] bg-surface p-8 rounded-lg"
          direction="vertical"
          size="small"
        >
          <h1 className="text-center">Reset Password</h1>
          <input
            className="py-2 px-4 mb-2 rounded"
            type="password"
            placeholder="New password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <input
            className="py-2 px-4 mb-2 rounded"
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
