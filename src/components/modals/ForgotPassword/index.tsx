import React from "react";
import { Button, Form, Input, Modal, Typography } from "antd";

import { sendPasswordReset } from "./util";

type ForgotPasswordModalProps = {
  setActiveModal: (value?: string) => void;
};

function ForgotPasswordModal({ setActiveModal }: ForgotPasswordModalProps) {
  const [form] = Form.useForm<{ email: string }>();

  return (
    <Modal
      footer={null}
      onCancel={() => setActiveModal("")}
      open
      title="Password Reset"
    >
      <Typography.Paragraph>
        Already have an account?{" "}
        <Typography.Link onClick={() => setActiveModal("login")}>
          Login
        </Typography.Link>
      </Typography.Paragraph>
      <Form
        form={form}
        layout="vertical"
        onFinish={(data) => {
          sendPasswordReset(data);
        }}
      >
        <Form.Item
          name="email"
          rules={[{ required: true, message: "Required" }]}
        >
          <Input placeholder="Email Address" />
        </Form.Item>
        <Button block htmlType="submit" type="primary">
          Send Email Password Reset Link
        </Button>
      </Form>
    </Modal>
  );
}

export default ForgotPasswordModal;
