import React from "react";
import { Link } from "react-router-dom";
import { Button } from "antd";

import Page from "../components/containers/Page";

function CoFounderPage() {
  return (
    <Page
      className="align-center bg-page gap32 pa16 pt64"
      description="Peter Young"
      keywords=""
      title="Peter Young"
    >
      <h1 className="tac lh-1">Co founder Peter Young</h1>
      <a href="https://angel.co/u/peter-young2">View my angel list profile</a>
    </Page>
  );
}

export default CoFounderPage;
