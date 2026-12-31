import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Container from "../../../components/containers/Container";
import EmptyState from "../../../components/EmptyState";
import LoadMoreButton from "../../../components/LoadMoreButton";
import LoadingHeart from "../../../components/views/loaders/Heart";
import PageWithSidebar from "../../../components/containers/PageWithSidebar";
import Vent from "../../../components/Vent";

import { useIsMounted, viewTagFunction } from "../../../util";
import type { Vent as VentType } from "../../../types";
import { getTagVents } from "./util";

function IndividualTag() {
  const { tagID } = useParams();
  const isMounted = useIsMounted();

  const [canLoadMoreVents, setCanLoadMoreVents] = useState(false);
  const [vents, setVents] = useState<VentType[]>();

  useEffect(() => {
    setCanLoadMoreVents(false);
    setVents(undefined);
    getTagVents(isMounted, setCanLoadMoreVents, setVents, tagID);
  }, [isMounted, setVents, tagID]);

  return (
    <PageWithSidebar
      description={
        "Read vents about " +
        viewTagFunction(tagID) +
        ". Vent With Strangers is a safe place where people can talk about their problems and receive positive constructive feedback."
      }
      keywords={viewTagFunction(tagID)}
      title={`Vents About ${viewTagFunction(tagID)} | Vent With Strangers`}
    >
        <Container className="flex-col flex-1 gap-4">
          <Container className="flex-col bg-surface rounded-lg gap-4 p-4 min-[940px]:p-8">
            <h1 className="text-center">{`Recent Vents About ${viewTagFunction(
              tagID
            )}`}</h1>
            <Link className="cursor-pointer hover:underline text-[22px] text-center" to="/tags">
              View All Tags
            </Link>
          </Container>
          <Container className="flex-col flex-1 gap-4">
            {!vents && <LoadingHeart />}
            {vents && vents.map((vent, index) => (
              <Vent
                key={vent.id}
                previewMode={true}
                showVentHeader={false}
                ventID={vent.id}
                ventIndex={index}
                ventInit={vent}
              />
            ))}
            {vents && vents.length === 0 && !canLoadMoreVents && (
              <EmptyState>No vents found.</EmptyState>
            )}
          </Container>
          {canLoadMoreVents && vents && vents.length > 0 && (
            <LoadMoreButton
              onClick={() => {
                getTagVents(
                  isMounted,
                  setCanLoadMoreVents,
                  setVents,
                  tagID,
                  vents
                );
              }}
            >
              Load More Vents
            </LoadMoreButton>
          )}
        </Container>
    </PageWithSidebar>
  );
}

export default IndividualTag;
