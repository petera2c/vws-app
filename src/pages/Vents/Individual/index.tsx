import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "antd";

import Container from "../../../components/containers/Container";
import EmptyState from "../../../components/EmptyState";
import Page from "../../../components/containers/Page";
import SubscribeColumn from "../../../components/SubscribeColumn";
import Vent from "../../../components/Vent";

import { getIsMobileOrTablet } from "../../../util";
import { getMeta } from "./util";

const getVentIdFromURL = (pathname: string) => {
  if (pathname) {
    const ventIdStart = pathname.slice(6, pathname.length);
    let ventID = "";
    for (let index = 0; index < ventIdStart.length; index++) {
      if (ventIdStart[index] === "/") break;
      ventID += ventIdStart[index];
    }

    return ventID;
  }
};

function VentPage() {
  const location = useLocation();
  const { pathname } = location;

  const [title, setTitle] = useState("");
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );
  const [ventFound, setVentFound] = useState<boolean>();

  const objectFromMetaData = getMeta("vent-data");
  let ventFromMeta;
  if (objectFromMetaData && objectFromMetaData !== "vent-data-example") {
    try {
      ventFromMeta = JSON.parse(objectFromMetaData);
    } catch {
      ventFromMeta = null;
    }
  }

  const regexMatch = getVentIdFromURL(pathname);
  let ventID;
  if (regexMatch) ventID = regexMatch;

  if (ventFromMeta && ventFromMeta.id !== ventID) ventFromMeta = null;

  useEffect(() => {
    setIsMobileOrTablet(getIsMobileOrTablet());
  }, []);

  return (
    <Page className="p-4" title={title}>
      <Container className="flex-1">
        {ventFound === false && (
          <EmptyState
            action={
              <Link to="/">
                <Button size="large" type="primary">
                  Go Home
                </Button>
              </Link>
            }
          >
            Vent Not Found
          </EmptyState>
        )}
        {ventFound !== false && ventID && (
          <Container
            className="flex-col flex-1"
            style={{ maxWidth: isMobileOrTablet ? "" : "calc(100% - 316px)" }}
          >
            <Vent
              disablePostOnClick={true}
              displayCommentField
              isOnSingleVentPage={true}
              setTitle={setTitle}
              setVentFound={setVentFound}
              ventID={ventID}
              ventInit={ventFromMeta}
            />
          </Container>
        )}
        <SubscribeColumn slot="3336443960" />
      </Container>
    </Page>
  );
}

export default VentPage;
