import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import dayjs from "dayjs";

import Container from "../../../components/containers/Container";
import EmptyState from "../../../components/EmptyState";
import Page from "../../../components/containers/Page";

import {
  capitolizeFirstChar,
  getUserBasicInfo,
  useIsMounted,
} from "../../../util";
import type { Quote } from "../../../types";
import { getQuotes } from "./util";

function QuoteWinnersPage() {
  const isMounted = useIsMounted();

  const [quotes, setQuotes] = useState<Quote[]>([]);

  useEffect(() => {
    getQuotes(isMounted, setQuotes);
  }, [isMounted, setQuotes]);

  return (
    <Page className="items-center gap-4 p-4">
      <Container className="flex-col bg-surface rounded-lg gap-4 p-8">
        <h1 className="text-center leading-none">Feel Good Quotes</h1>
        <Container className="flex-col">
          <h2 className="text-[22px] text-secondary fill-secondary text-center">Some of our favourites :)</h2>
        </Container>
      </Container>

      <Container className="justify-center items-start w-full flex shrink-0 flex-wrap gap-4">
        {quotes.map((quote) => (
          <QuoteDisplay key={quote.id} quote={quote} />
        ))}
        {quotes.length === 0 && <EmptyState>No quotes yet.</EmptyState>}
      </Container>
    </Page>
  );
}

function QuoteDisplay({ quote }: { quote: Quote }) {
  const isMounted = useIsMounted();
  const [userBasicInfo, setUserBasicInfo] = useState<{ displayName?: string }>(
    {}
  );

  useEffect(() => {
    getUserBasicInfo((userBasicInfo) => {
      if (isMounted()) setUserBasicInfo(userBasicInfo);
    }, quote.userID);
  }, [isMounted, quote, setUserBasicInfo]);

  return (
    <Container className="flex-col w-fit max-w-[280px] bg-surface rounded-lg gap-2 p-4">
      <p className="italic !text-primary text-xl text-center">
        "{capitolizeFirstChar(quote.value)}"
      </p>
      <Link className="cursor-pointer text-secondary hover:text-accent text-xl text-center" to={"/profile?" + quote.userID}>
        - {capitolizeFirstChar(userBasicInfo.displayName)}
      </Link>
      <p className="text-right">
        {dayjs(quote.server_timestamp).format("MMMM DD, YYYY")}
      </p>
    </Container>
  );
}

export default QuoteWinnersPage;
