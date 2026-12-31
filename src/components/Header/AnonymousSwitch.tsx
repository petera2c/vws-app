import React, { useContext } from "react";
import { Switch } from "antd";

import Container from "../containers/Container";

import { UserContext } from "../../context";
import { trackEvent } from "../../analytics";
import { doc, setDoc } from "../../db/firestore";
import { db } from "../../config/db_init";

function AnonymousSwitch() {
  const { anonymous, setAnonymous, user } = useContext(UserContext);

  return (
    <Container className="items-center gap-2">
      <label htmlFor="anonymous-switch">Anonymous</label>
      <Switch
        id="anonymous-switch"
        checked={anonymous}
        onChange={async (checked) => {
          setAnonymous(checked);
          trackEvent("set_anonymous", { anonymous: checked });
          if (!user) return;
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
