import React, { useEffect, useState } from "react";
import { Button } from "antd";
import { message } from "../../../antdMessage";

import Container from "../../containers/Container";

import { useIsMounted } from "../../../util";
import { trackEvent } from "../../../analytics";
import { createShareLink, getSecondUID } from "./util";

import type { User } from "../../../auth";

function UniqueShareLink({ user }: { user?: User }) {
  const isMounted = useIsMounted();
  const [secondUID, setSecondUID] = useState("");

  useEffect(() => {
    if (user) {
      getSecondUID(isMounted, setSecondUID, user.uid);
    }
  }, [isMounted, user]);

  return (
    <Container className="w-full items-start gap-2">
      <Container className="flex-col items-center bg-surface rounded-lg gap-2 p-4">
        <h4 className="text-center">Gain 100 karma points!</h4>
        <p className="text-center">
          Share our site! No one will know your profile or username from your
          unique link. Upon a user signing up from your link you will receive
          100 karma points
        </p>
        <Button
          onClick={() => {
            navigator.clipboard.writeText(createShareLink(secondUID));
            trackEvent("share_site");
            message.success("Copied Successfully");
          }}
          size="large"
          type="primary"
        >
          Get Share Link!
        </Button>
      </Container>
    </Container>
  );
}

export default UniqueShareLink;
