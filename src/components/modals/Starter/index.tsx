import React, { useEffect, useState } from "react";

import LoginModal from "../Login";
import SignUpModal from "../SignUp";
import ForgotPasswordModal from "../ForgotPassword";

import type { Dispatch, SetStateAction } from "react";
import type { StarterModalState } from "../../../types";

type StarterModalProps = {
  activeModal?: StarterModalState;
  setActiveModal?: Dispatch<SetStateAction<StarterModalState>>;
};

function StarterModal({
  activeModal = "",
  setActiveModal,
}: StarterModalProps) {
  const [localActiveModal, setLocalActiveModal] = useState(activeModal);

  useEffect(() => {
    if (activeModal !== localActiveModal) setLocalActiveModal(activeModal);
  }, [activeModal, localActiveModal]);

  return (
    <div style={{ zIndex: 10 }}>
      {(localActiveModal === "login" || localActiveModal === true) && (
        <LoginModal
          setActiveModal={setActiveModal ? setActiveModal : setLocalActiveModal}
        />
      )}
      {localActiveModal === "signUp" && (
        <SignUpModal
          setActiveModal={setActiveModal ? setActiveModal : setLocalActiveModal}
        />
      )}
      {localActiveModal === "forgotPassword" && (
        <ForgotPasswordModal
          setActiveModal={setActiveModal ? setActiveModal : setLocalActiveModal}
        />
      )}
    </div>
  );
}

export default StarterModal;
