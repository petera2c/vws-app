import React, { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Form, Input, Modal, Typography } from "antd";

import { UserContext } from "../../../context";
import { signUp } from "./util";

type SignUpModalProps = {
  setActiveModal: (value?: string) => void;
};

function SignUpModal({ setActiveModal }: SignUpModalProps) {
  const navigate = useNavigate();
  const [form] = Form.useForm<{
    displayName: string;
    email: string;
    password: string;
    passwordConfirm: string;
  }>();

  const { setUserBasicInfo } = useContext(UserContext);

  return (
    <Modal
      footer={null}
      onCancel={() => setActiveModal("")}
      open
      title="Create an Account"
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={(data) => {
          signUp(data, navigate, setActiveModal, setUserBasicInfo);
        }}
      >
        <Form.Item
          name="displayName"
          rules={[{ required: true, message: "Required" }]}
        >
          <Input placeholder="Display Name" />
        </Form.Item>
        <Form.Item
          extra="(Your email address will never be shown to anyone.)"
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
        <Form.Item
          name="passwordConfirm"
          rules={[{ required: true, message: "Required" }]}
        >
          <Input.Password placeholder="Confirm Password" />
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
    </Modal>
  );
}

export default SignUpModal;
