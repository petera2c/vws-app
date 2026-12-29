import React, { useEffect, useState } from "react";
import { Form } from "antd";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye } from "@fortawesome/free-solid-svg-icons";

import Container from "../../containers/Container";

import { getIsMobileOrTablet } from "../../../util";
import { login } from "./util";

type LoginModalProps = {
  setActiveModal: (value?: string) => void;
};

function LoginModal({ setActiveModal }: LoginModalProps) {
  const [form] = Form.useForm<{
    email: string;
    password: string;
  }>();

  const [canSeePassword, setCanSeePassword] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );

  useEffect(() => {
    setIsMobileOrTablet(getIsMobileOrTablet());
  }, [setIsMobileOrTablet]);

  return (
    <Container className="fixed top-0 right-0 w-full h-full justify-center items-center z-10 animate-[fadein_0.5s]">
      <Container
        className={
          "fixed z-[1] max-h-[80vh] overflow-hidden flex-col items-center overflow-auto bg-surface rounded " +
          (isMobileOrTablet ? "mx-2" : "relative min-w-[280px] w-[35vw] basis-auto")
        }
      >
        <Container className="w-full justify-center bg-accent py-4">
          <h4 className="text-center text-on-accent fill-on-accent">Sign In</h4>
        </Container>
        <Container className="w-full flex-col">
          <Form
            className="w-full flex-col"
            form={form}
            onFinish={(formData) => {
              login(formData, setActiveModal);
            }}
          >
            <Container className="w-full flex-col px-8 py-4">
              <Form.Item
                name="email"
                rules={[{ required: true, message: "Required" }]}
              >
                <input
                  className="w-full py-2 px-4 mb-2 rounded"
                  type="text"
                  placeholder="Email Address"
                />
              </Form.Item>
              <Container className="w-full items-center justify-center">
                <Form.Item
                  className="flex-1"
                  name="password"
                  rules={[{ required: true, message: "Required" }]}
                >
                  <input
                    className="w-full flex-1 py-2 px-4 mb-2 rounded"
                    type={canSeePassword ? "" : "password"}
                    placeholder="Password"
                  />
                </Form.Item>
                <FontAwesomeIcon
                  className={"cursor-pointer ml-2 " + (canSeePassword ? "!text-accent !fill-accent" : "")}
                  icon={faEye}
                  onClick={() => setCanSeePassword(!canSeePassword)}
                />
              </Container>
              <p
                className="text-center cursor-pointer mb-2"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveModal("forgotPassword");
                }}
              >
                Have you forgotten your password?{" "}
                <span className="underline !text-accent !fill-accent">Password reset</span>
              </p>
            </Container>

            <Container className="flex-col w-full items-center justify-center border-t border-line [&.active]:border-accent px-8 py-4">
              <button className="w-full bg-accent text-on-accent fill-on-accent py-2 rounded" type="submit">
                Sign In
              </button>

              <p className="w-full text-center mt-2">
                Don't have an account?&nbsp;{" "}
                <span
                  className="cursor-pointer !text-accent !fill-accent"
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveModal("signUp");
                  }}
                >
                  Create Account
                </span>
              </p>
            </Container>
          </Form>
        </Container>
      </Container>
      <Container
        className="w-full h-full bg-overlay opacity-[var(--overlay-opacity)] fixed"
        onClick={(e) => {
          e.preventDefault();
          setActiveModal("");
        }}
      />
    </Container>
  );
}

export default LoginModal;
