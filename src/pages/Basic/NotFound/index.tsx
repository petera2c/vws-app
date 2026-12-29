import React from "react";
import { Link } from "react-router-dom";
import { Button } from "antd";

import Page from "../../../components/containers/Page";

function NotFoundPage() {
  return (
    <Page
      className="items-center bg-page gap-8 p-4 pt-16"
      description="Page not found."
      keywords=""
      title="Not Found"
    >
      <h1 className="text-center leading-none">Page Not Found :(</h1>
      <Link to="/">
        <Button size="large" type="primary">
          Go Home
        </Button>
      </Link>
    </Page>
  );
}

export default NotFoundPage;
