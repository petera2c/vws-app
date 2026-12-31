import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Form, Input, Space } from "antd";
import { message } from "../../../antdMessage";

import Page from "../../../components/containers/Page";

import { resetPassword } from "../../../auth";
import { trackEvent } from "../../../analytics";
import { readErrorMessage } from "../../../util";

function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const [form] = Form.useForm<{
    password: string;
    confirmPassword: string;
  }>();

  const oobMatch = /oobCode=([^&]+)/.exec(location.search);
  const oobCode = oobMatch?.[1] || "";

  return (
    <Page className="flex-col bg-page p-4" description="" title="Reset Password">
      <Space align="center" className="py-8" orientation="vertical">
        <Space
          align="center"
          className="relative w-full min-w-0 max-w-[1000px] bg-surface p-4 min-[940px]:p-8 min-[940px]:min-w-[280px] rounded-lg"
          orientation="vertical"
          size="small"
        >
          <h1 className="text-center">Reset Password</h1>
          <Form
            form={form}
            onFinish={async ({ password, confirmPassword }) => {
              if (!oobCode) return message.error("Invalid reset link");
              if (password !== confirmPassword)
                return message.error("Passwords do not match.");
              try {
                await resetPassword(oobCode, password);
                trackEvent("reset_password");
                message.success("Password updated");
                navigate("/");
              } catch (error) {
                message.error(readErrorMessage(error));
              }
            }}
          >
            <Form.Item
              label="New password"
              name="password"
              rules={[{ required: true, message: "Required" }]}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Form.Item
              label="Confirm password"
              name="confirmPassword"
              rules={[{ required: true, message: "Required" }]}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Button htmlType="submit" size="large" type="primary">
              Save Password
            </Button>
          </Form>
        </Space>
      </Space>
    </Page>
  );
}

export default ResetPassword;
