import React from "react";
import { Link } from "react-router-dom";
import { Button } from "antd";

import Page from "../components/containers/Page";

function CoFounderPage() {
  return (
    <Page
      className="items-center bg-page gap-8 p-4 pt-16"
      description="Peter Young is a co-founder of Vent With Strangers."
      keywords=""
      title="Peter Young, Co-founder | Vent With Strangers"
    >
      <h1 className="text-center leading-none">Co founder Peter Young</h1>
      <a href="https://angel.co/u/peter-young2">View my angel list profile</a>
    </Page>
  );
}

export default CoFounderPage;
