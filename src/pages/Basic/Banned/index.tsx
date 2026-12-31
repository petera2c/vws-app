import React from "react";
import { Link } from "react-router-dom";
import { Button, Typography } from "antd";

import Container from "../../../components/containers/Container";
import Page from "../../../components/containers/Page";

function BannedPage() {
  return (
    <Page className="p-4" noindex title="Account banned">
      <Container className="flex-1 justify-center">
        <Container className="flex-col w-full max-w-[420px] bg-surface p-4 min-[940px]:p-8 rounded-lg gap-4">
          <h1 className="text-center">This account is banned</h1>
          <Typography.Paragraph>
            You can send a message explaining your case.
          </Typography.Paragraph>
          <Link to="/unban-request">
            <Button block type="primary">
              Request an unban
            </Button>
          </Link>
        </Container>
      </Container>
    </Page>
  );
}

export default BannedPage;
