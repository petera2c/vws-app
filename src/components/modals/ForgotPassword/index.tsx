import React, { useEffect, useState } from "react";
import { Form } from "antd";

import Container from "../../containers/Container";

import { getIsMobileOrTablet } from "../../../util";

import { sendPasswordReset } from "./util";

type ForgotPasswordModalProps = {
  setActiveModal: (value?: string) => void;
};

function ForgotPasswordModal({ setActiveModal }: ForgotPasswordModalProps) {
  const [form] = Form.useForm<{ email: string }>();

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
          <h4 className="text-center text-on-accent fill-on-accent">Password Reset</h4>
        </Container>

        <Container className="w-full flex-col">
          <Container className="w-full items-center justify-center px-8">
            <p className="w-full text-center border-b border-line [&.active]:border-accent py-4">
              Already have an account?&nbsp;
              <span
                className="cursor-pointer !text-accent !fill-accent"
                onClick={() => setActiveModal("login")}
              >
                Login
              </span>
            </p>
          </Container>

          <Form
            className="w-full flex-col"
            form={form}
            onFinish={(data) => {
              sendPasswordReset(data);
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
            </Container>
            <Container className="w-full items-center justify-center border-t border-line [&.active]:border-accent px-8 py-4">
              <button className="w-full bg-accent text-on-accent fill-on-accent py-2 rounded" type="submit">
                Send Email Password Reset Link
              </button>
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

export default ForgotPasswordModal;
