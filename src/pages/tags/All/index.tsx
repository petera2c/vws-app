import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Container from "../../../components/containers/Container";
import EmptyState from "../../../components/EmptyState";
import LoadingHeart from "../../../components/views/loaders/Heart";
import Page from "../../../components/containers/Page";
import SubscribeColumn from "../../../components/SubscribeColumn";

import { useIsMounted } from "../../../util";
import type { VentTag } from "../../../types";
import { getTags } from "./util";

function AllTags() {
  const isMounted = useIsMounted();

  const [tags, setTags] = useState<VentTag[]>();

  useEffect(() => {
    getTags(isMounted, setTags);
  }, [isMounted]);

  return (
    <Page className="p-4">
      <Container className="flex-1 w-full">
        <Container className="flex-col flex-1 gap-4">
          <Container className="flex-col bg-surface rounded-lg gap-4 p-4 min-[940px]:p-8">
            <h1 className="text-center leading-none">All Tag Categories</h1>
            <p className="text-center">
              Click on a category to find problems just like yours
            </p>
          </Container>
          <Container className="flex-1 items-center justify-center flex shrink-0 flex-wrap gap-4">
            {!tags && <LoadingHeart />}
            {tags && tags.map((tag) => (
              <Tag key={tag.id} tag={tag} />
            ))}
            {tags && tags.length === 0 && <EmptyState>No tags found.</EmptyState>}
          </Container>
        </Container>
        <SubscribeColumn />
      </Container>
    </Page>
  );
}

function Tag({ tag }: { tag: VentTag }) {
  return (
    <Link
      className="cursor-pointer text-secondary hover:text-accent flex-col items-center justify-center bg-surface rounded-lg gap-2 p-4"
      to={`/tags/${tag.id}`}
    >
      <h5 className="!text-inherit text-center">{tag.display}</h5>
      <p className="!text-inherit text-center">{tag.uses ? tag.uses : 0}</p>
    </Link>
  );
}

export default AllTags;
