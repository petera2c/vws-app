import React from "react";
import { Button } from "antd";

import Container from "../../containers/Container";

import { copyShareLink } from "../ShareButton/util";
import { profileAskHref } from "../../../util";

import type { User } from "../../../auth";

function UniqueShareLink({ user }: { user?: User }) {
  if (!user) return null;

  return (
    <Container className="w-full items-start gap-2">
      <Container className="flex-col items-center bg-surface rounded-lg gap-2 p-4">
        <h4 className="text-center">What do your friends not know about you?</h4>
        <p className="text-center">
          Share this so your friends can ask you questions anonymously.
        </p>
        <Button
          onClick={() => {
            if (!user) return;
            copyShareLink(profileAskHref(user.uid), "share_ask_question");
          }}
          size="large"
          type="primary"
        >
          Share with friends
        </Button>
      </Container>
    </Container>
  );
}

export default UniqueShareLink;
