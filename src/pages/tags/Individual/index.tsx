import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "antd";

import Container from "../../../components/containers/Container";
import Page from "../../../components/containers/Page";
import SubscribeColumn from "../../../components/SubscribeColumn";
import Vent from "../../../components/Vent";

import { useIsMounted, viewTagFunction } from "../../../util";
import { getTagVents } from "./util";

function IndividualTag() {
  const { tagID } = useParams();
  const isMounted = useIsMounted();

  const [canLoadMoreVents, setCanLoadMoreVents] = useState(false);
  const [vents, setVents] = useState([]);

  useEffect(() => {
    setCanLoadMoreVents(false);
    getTagVents(isMounted, setCanLoadMoreVents, setVents, tagID);
  }, [isMounted, setVents, tagID]);

  return (
    <Page
      className="pa16"
      description={
        "Read vents about " +
        viewTagFunction(tagID) +
        ". Vent With Strangers is a safe place where people can talk about their problems and receive positive constructive feedback."
      }
      keywords={viewTagFunction(tagID)}
      title={`Vents About ${viewTagFunction(tagID)}`}
    >
      <Container>
        <Container className="column flex-fill gap16">
          <Container className="column bg-surface br8 gap16 pa32">
            <h1 className="tac">{`Recent Vents About ${viewTagFunction(
              tagID
            )}`}</h1>
            <Link className="button-1 fs-22 tac" to="/tags">
              View All Tags
            </Link>
          </Container>
          <Container className="column gap16">
            {vents.map((vent, index) => (
              <Vent
                key={vent.id}
                previewMode={true}
                showVentHeader={false}
                ventID={vent.id}
                ventIndex={index}
                ventInit={{ ...vent, id: vent.id }}
              />
            ))}
          </Container>
          {canLoadMoreVents && vents.length > 0 && (
            <Button
              onClick={() => {
                getTagVents(
                  isMounted,
                  setCanLoadMoreVents,
                  setVents,
                  tagID,
                  vents
                );
              }}
              size="large"
              type="primary"
            >
              Load More Vents
            </Button>
          )}
        </Container>
        <SubscribeColumn slot="3444073995" />
      </Container>
    </Page>
  );
}

export default IndividualTag;
