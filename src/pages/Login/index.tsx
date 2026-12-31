import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Container from "../../components/containers/Container";
import ForgotPasswordModal from "../../components/modals/ForgotPassword";
import LoginModal from "../../components/modals/Login";
import Page from "../../components/containers/Page";
import SignUpModal from "../../components/modals/SignUp";

import { UserContext } from "../../context";

function LoginPage({ mode }: { mode: "login" | "signUp" | "forgotPassword" }) {
  const navigate = useNavigate();
  const { user } = useContext(UserContext);
  const [activeModal, setActiveModal] = useState<
    "login" | "signUp" | "forgotPassword"
  >(mode);

  useEffect(() => {
    setActiveModal(mode);
  }, [mode]);

  useEffect(() => {
    if (user) navigate("/");
  }, [navigate, user]);

  const handleActiveModal = (value?: string) => {
    if (value === "signUp") {
      setActiveModal("signUp");
      navigate("/signup");
      return;
    }
    if (value === "forgotPassword") {
      setActiveModal("forgotPassword");
      navigate("/forgot-password");
      return;
    }
    if (value === "login") {
      setActiveModal("login");
      navigate("/login");
      return;
    }
    navigate("/");
  };

  let title = "Sign In";
  if (activeModal === "signUp") title = "Create an Account";
  if (activeModal === "forgotPassword") title = "Password Reset";

  return (
    <Page className="p-4" title={title}>
      <Container className="flex-1 justify-center">
        <Container className="flex-col w-full max-w-[420px] bg-surface p-4 min-[940px]:p-8 rounded-lg gap-4">
          <h1 className="text-center">{title}</h1>
          {activeModal === "login" && (
            <LoginModal asPage setActiveModal={handleActiveModal} />
          )}
          {activeModal === "signUp" && (
            <SignUpModal asPage setActiveModal={handleActiveModal} />
          )}
          {activeModal === "forgotPassword" && (
            <ForgotPasswordModal asPage setActiveModal={handleActiveModal} />
          )}
        </Container>
      </Container>
    </Page>
  );
}

export default LoginPage;
