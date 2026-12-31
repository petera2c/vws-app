import React from "react";
import { Button, Form, Input, Modal, Typography } from "antd";

import { login } from "./util";

type LoginModalProps = {
  asPage?: boolean;
  setActiveModal: (value?: string) => void;
};

function LoginForm({ setActiveModal }: LoginModalProps) {
  const [form] = Form.useForm<{
    email: string;
    password: string;
  }>();

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={(formData) => {
        login(formData, setActiveModal);
      }}
    >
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
      <Typography.Paragraph>
        Have you forgotten your password?{" "}
        <Typography.Link onClick={() => setActiveModal("forgotPassword")}>
          Password reset
        </Typography.Link>
      </Typography.Paragraph>
      <Button block htmlType="submit" type="primary">
        Sign In
      </Button>
      <Typography.Paragraph>
        Don't have an account?{" "}
        <Typography.Link onClick={() => setActiveModal("signUp")}>
          Create Account
        </Typography.Link>
      </Typography.Paragraph>
      <Typography.Paragraph>
        Banned?{" "}
        <Typography.Link href="/unban-request">Request an unban</Typography.Link>
      </Typography.Paragraph>
    </Form>
  );
}

function LoginModal({ asPage, setActiveModal }: LoginModalProps) {
  if (asPage) return <LoginForm setActiveModal={setActiveModal} />;

  return (
    <Modal
      footer={null}
      onCancel={() => setActiveModal("")}
      open
      title="Sign In"
    >
      <LoginForm setActiveModal={setActiveModal} />
    </Modal>
  );
}

export default LoginModal;
