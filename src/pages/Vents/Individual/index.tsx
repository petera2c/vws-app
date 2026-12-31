import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "antd";

import Container from "../../../components/containers/Container";
import EmptyState from "../../../components/EmptyState";
import PageWithSidebar from "../../../components/containers/PageWithSidebar";
import Vent from "../../../components/Vent";

import { getVent } from "../../../components/Vent/util";
import { isIndexableVent } from "../../../seo/quality";
import { parseVentPath, ventPath } from "../../../seo/slug";
import { getIsMobileOrTablet } from "../../../util";
import { getMeta } from "./util";
import type { Vent as VentType } from "../../../types";

function VentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { pathname, search } = location;

  const [title, setTitle] = useState("");
  const [noindex, setNoindex] = useState(false);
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

  const parsed = parseVentPath(pathname);
  const ventID = parsed?.id;

  if (ventFromMeta && ventFromMeta.id !== ventID) ventFromMeta = null;

  useEffect(() => {
    setIsMobileOrTablet(getIsMobileOrTablet());
  }, []);

  useEffect(() => {
    if (!ventID) return;
    getVent((vent: VentType | null) => {
      if (!vent) {
        setVentFound(false);
        return;
      }
      const canonical = ventPath(vent.id || ventID, vent.title);
      if (pathname !== canonical) {
        navigate(canonical + search, { replace: true });
        return;
      }
      setTitle(vent.title || "");
      setNoindex(
        !isIndexableVent(vent.title, vent.description, vent.new_tags)
      );
    }, ventID);
  }, [navigate, pathname, search, ventID]);

  return (
    <PageWithSidebar
      containerClassName="flex-1"
      noindex={noindex || ventFound === false}
      title={title ? title + " | Vent With Strangers" : title}
    >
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
            className="flex-col flex-1 w-full"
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
    </PageWithSidebar>
  );
}

export default VentPage;
