import React from "react";
import { Link } from "react-router-dom";
import { Button } from "antd";

import EmptyState from "../../../components/EmptyState";
import Page from "../../../components/containers/Page";

function NotFoundPage() {
  return (
    <Page
      className="bg-page"
      description="Page not found."
      keywords=""
      title="Not Found"
    >
      <EmptyState
        action={
          <Link to="/">
            <Button size="large" type="primary">
              Go Home
            </Button>
          </Link>
        }
      >
        Page Not Found :(
      </EmptyState>
    </Page>
  );
}

export default NotFoundPage;
