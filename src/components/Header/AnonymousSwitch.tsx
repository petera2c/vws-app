import React, { useContext } from "react";
import { Switch } from "antd";

import Container from "../containers/Container";

import { UserContext } from "../../context";
import { doc, setDoc } from "../../db/firestore";
import { db } from "../../config/db_init";

function AnonymousSwitch() {
  const { anonymous, setAnonymous, user } = useContext(UserContext);

  if (!user) return null;

  return (
    <Container className="items-center gap-2">
      <p className="!text-secondary">Anonymous</p>
      <Switch
        checked={anonymous}
        onChange={async (checked) => {
          setAnonymous(checked);
          await setDoc(
            doc(db, "users_settings", user.uid),
            { anonymous: checked },
            { merge: true }
          );
        }}
      />
    </Container>
  );
}

export default AnonymousSwitch;
