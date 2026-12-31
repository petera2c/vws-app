import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Form, Input, Modal, Typography } from "antd";

import { UserContext } from "../../../context";
import { signUp } from "./util";

type SignUpModalProps = {
  asPage?: boolean;
  setActiveModal: (value?: string) => void;
};

function SignUpForm({ setActiveModal }: SignUpModalProps) {
  const navigate = useNavigate();
  const [form] = Form.useForm<{
    displayName: string;
    email: string;
    password: string;
    passwordConfirm: string;
  }>();

  const { setUserBasicInfo } = useContext(UserContext);

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={(data) => {
        signUp(data, navigate, setActiveModal, setUserBasicInfo);
      }}
    >
      <Form.Item
        label="Display Name"
        name="displayName"
        rules={[{ required: true, message: "Required" }]}
      >
        <Input autoComplete="nickname" />
      </Form.Item>
      <Form.Item
        extra="Your email address will never be shown to anyone."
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
        <Input.Password autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        label="Confirm Password"
        name="passwordConfirm"
        rules={[{ required: true, message: "Required" }]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
      <Button block htmlType="submit" type="primary">
        Create Account
      </Button>
      <Typography.Paragraph>
        Already have an account?{" "}
        <Typography.Link onClick={() => setActiveModal("login")}>
          Login
        </Typography.Link>
      </Typography.Paragraph>
    </Form>
  );
}

function SignUpModal({ asPage, setActiveModal }: SignUpModalProps) {
  if (asPage) return <SignUpForm setActiveModal={setActiveModal} />;

  return (
    <Modal
      footer={null}
      onCancel={() => setActiveModal("")}
      open
      title="Create an Account"
    >
      <SignUpForm setActiveModal={setActiveModal} />
    </Modal>
  );
}

export default SignUpModal;
