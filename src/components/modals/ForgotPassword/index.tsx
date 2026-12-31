import React from "react";
import { Button, Form, Input, Modal, Typography } from "antd";

import { sendPasswordReset } from "./util";

type ForgotPasswordModalProps = {
  asPage?: boolean;
  setActiveModal: (value?: string) => void;
};

function ForgotPasswordForm({ setActiveModal }: ForgotPasswordModalProps) {
  const [form] = Form.useForm<{ email: string }>();

  return (
    <>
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
          label="Email"
          name="email"
          rules={[{ required: true, message: "Required" }]}
        >
          <Input autoComplete="email" type="email" />
        </Form.Item>
        <Button block htmlType="submit" type="primary">
          Send Email Password Reset Link
        </Button>
      </Form>
    </>
  );
}

function ForgotPasswordModal({
  asPage,
  setActiveModal,
}: ForgotPasswordModalProps) {
  if (asPage) return <ForgotPasswordForm setActiveModal={setActiveModal} />;

  return (
    <Modal
      footer={null}
      onCancel={() => setActiveModal("")}
      open
      title="Password Reset"
    >
      <ForgotPasswordForm setActiveModal={setActiveModal} />
    </Modal>
  );
}

export default ForgotPasswordModal;
