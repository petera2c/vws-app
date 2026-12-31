import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Button, Form, Input, Typography } from "antd";
import { message } from "../../../antdMessage";

import Container from "../../../components/containers/Container";
import Page from "../../../components/containers/Page";

import { requestUnban } from "../../../auth";
import { trackEvent } from "../../../analytics";
import { readErrorMessage } from "../../../util";

function UnbanRequestPage() {
  const [form] = Form.useForm<{
    email: string;
    password: string;
    message: string;
  }>();
  const [sent, setSent] = useState(false);

  return (
    <Page className="p-4" noindex title="Request an Unban">
      <Container className="flex-1 justify-center">
        <Container className="flex-col w-full max-w-[420px] bg-surface p-4 min-[940px]:p-8 rounded-lg gap-4">
          <h1 className="text-center">Request an Unban</h1>
          {sent ? (
            <Typography.Paragraph>
              We received your request. If we unban the account, you will be
              able to sign in again.
            </Typography.Paragraph>
          ) : (
            <Form
              form={form}
              layout="vertical"
              onFinish={async ({ email, password, message: caseMessage }) => {
                try {
                  await requestUnban(
                    email.replace(/ /g, ""),
                    password,
                    caseMessage
                  );
                  trackEvent("unban_request");
                  setSent(true);
                } catch (error) {
                  message.error(readErrorMessage(error));
                }
              }}
            >
              <Typography.Paragraph>
                If your account was banned, sign in here with your email and
                password and tell us why we should unban you.
              </Typography.Paragraph>
              <Form.Item
                label="Email"
                name="email"
                rules={[{ required: true, message: "Required" }]}
              >
                <Input autoComplete="email" type="email" />
              </Form.Item>
              <Form.Item
                label="Password"
                name="password"
                rules={[{ required: true, message: "Required" }]}
              >
                <Input.Password autoComplete="current-password" />
              </Form.Item>
              <Form.Item
                label="Your case"
                name="message"
                rules={[{ required: true, message: "Required" }]}
              >
                <Input.TextArea
                  autoSize={{ minRows: 4, maxRows: 10 }}
                  maxLength={2000}
                />
              </Form.Item>
              <Button block htmlType="submit" type="primary">
                Send Request
              </Button>
            </Form>
          )}
          <Typography.Paragraph>
            <Link to="/login">Back to sign in</Link>
          </Typography.Paragraph>
        </Container>
      </Container>
    </Page>
  );
}

export default UnbanRequestPage;
