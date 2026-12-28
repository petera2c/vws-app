import { getAuth, signInWithEmailAndPassword } from "firebase/auth";

import type { Dispatch, SetStateAction } from "react";

export const login = (
  { email, password }: { email: string; password: string },
  setActiveModal: Dispatch<SetStateAction<boolean | string>>
) => {
  signInWithEmailAndPassword(getAuth(), email.replace(/ /g, ""), password)
    .then(() => {
      setActiveModal("");
    })
    .catch((error) => {
      alert(error);
    });
};
