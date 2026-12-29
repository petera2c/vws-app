import React from "react";
import { Button, Form, Input, Modal, Typography } from "antd";

import { login } from "./util";

type LoginModalProps = {
  setActiveModal: (value?: string) => void;
};

function LoginModal({ setActiveModal }: LoginModalProps) {
  const [form] = Form.useForm<{
    email: string;
    password: string;
  }>();

  return (
    <Modal
      footer={null}
      onCancel={() => setActiveModal("")}
      open
      title="Sign In"
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={(formData) => {
          login(formData, setActiveModal);
        }}
      >
        <Form.Item
          name="email"
          rules={[{ required: true, message: "Required" }]}
        >
          <Input placeholder="Email Address" />
        </Form.Item>
        <Form.Item
          name="password"
          rules={[{ required: true, message: "Required" }]}
        >
          <Input.Password placeholder="Password" />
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
      </Form>
    </Modal>
  );
}

export default LoginModal;
