import React, { useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "antd";

import { faCakeCandles } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../../components/containers/Container";
import NewVentComponent from "../../../components/NewVent";
import Page from "../../../components/containers/Page";
import SubscribeColumn from "../../../components/SubscribeColumn";

import { UserContext } from "../../../context";
import { readSearchParam } from "../../../util";

function NewVentPage() {
  const location = useLocation();

  const { user } = useContext(UserContext);

  const { search } = location;

  return (
    <Page className="p-4" title="Happy Birthday!">
      <Container>
        <Container className="flex-col flex-1 gap-4">
          <Container className="items-center justify-center gap-2">
            <h1 className="text-center">Happy Birthday!</h1>
            <FontAwesomeIcon className="!text-accent !fill-accent" icon={faCakeCandles} size="5x" />
          </Container>
          {!user && (
            <Container className="items-center justify-center bg-surface p-4 rounded-lg gap-2">
              <p>Sign in to post a birthday vent.</p>
              <Link to="/login">
                <Button>Login</Button>
              </Link>
              <Link to="/signup">
                <Button type="primary">Sign Up</Button>
              </Link>
            </Container>
          )}
          <NewVentComponent
            isBirthdayPost
            ventID={readSearchParam(search, "id") || null}
          />
        </Container>
        <SubscribeColumn />
      </Container>
    </Page>
  );
}

export default NewVentPage;
