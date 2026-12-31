import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import dayjs from "dayjs";

import Container from "../../../components/containers/Container";
import EmptyState from "../../../components/EmptyState";
import LoadingHeart from "../../../components/views/loaders/Heart";
import Page from "../../../components/containers/Page";

import { useAuthor } from "../../../hooks/useAuthor";
import { capitolizeFirstChar, useIsMounted } from "../../../util";
import QuoteAttribution from "../../../components/views/QuoteAttribution";
import ShareButton from "../../../components/views/ShareButton";
import type { Quote } from "../../../types";
import { featuredQuotePath } from "../../../seo/slug";
import { readSearchParam } from "../../../util";
import { getQuotes } from "./util";

function QuoteWinnersPage() {
  const isMounted = useIsMounted();
  const location = useLocation();
  const scrolledQuoteID = useRef("");
  const sharedQuoteID = readSearchParam(location.search, "quote");

  const [quotes, setQuotes] = useState<Quote[]>();

  useEffect(() => {
    getQuotes(isMounted, setQuotes);
  }, [isMounted, setQuotes]);

  useEffect(() => {
    if (!sharedQuoteID || !quotes) return;
    if (scrolledQuoteID.current === sharedQuoteID) return;
    const node = document.getElementById("quote-" + sharedQuoteID);
    if (!node) return;
    scrolledQuoteID.current = sharedQuoteID;
    node.scrollIntoView({ block: "center" });
  }, [quotes, sharedQuoteID]);

  return (
    <Page className="items-center gap-8 p-4">
      <Container className="flex-col w-full items-center gap-2 pt-8">
        <h1 className="text-center leading-none">Feel Good Quotes</h1>
        <p className="text-center">Some of our favourites</p>
      </Container>

      <Container className="flex-col flex-1 w-full gap-8">
        {!quotes && <LoadingHeart />}
        {quotes && getQuoteRows(quotes).map((quoteRow) => (
          <Container
            className="w-full flex-col items-start gap-8 min-[940px]:flex-row"
            key={quoteRow[0].id}
          >
            {quoteRow.map((quote) => (
              <QuoteDisplay key={quote.id} quote={quote} />
            ))}
          </Container>
        ))}
        {quotes && quotes.length === 0 && <EmptyState>No quotes yet.</EmptyState>}
      </Container>
    </Page>
  );
}

function QuoteDisplay({ quote }: { quote: Quote }) {
  const userBasicInfo = useAuthor(quote.userID, quote.author);

  return (
    <Container
      className="flex-col flex-1 min-w-0 bg-surface rounded-lg gap-4 p-4 min-[940px]:p-8"
      id={quote.id ? "quote-" + quote.id : undefined}
    >
      <p className="italic !text-primary text-xl text-center leading-relaxed break-words">
        "{capitolizeFirstChar(quote.value)}"
      </p>
      <Container className="w-full min-w-0 flex-col items-start gap-2 min-[940px]:flex-row min-[940px]:items-center min-[940px]:justify-between min-[940px]:gap-4">
        <QuoteAttribution
          className="text-secondary text-xl min-w-0"
          displayName={userBasicInfo.displayName}
          userID={quote.userID}
        />
        <Container className="items-center gap-2">
          {quote.id && <ShareButton path={featuredQuotePath(quote.id)} />}
          <p className="shrink-0 whitespace-nowrap">
            {dayjs(quote.server_timestamp).format("MMMM DD, YYYY")}
          </p>
        </Container>
      </Container>
    </Container>
  );
}

const getQuoteRows = (quotes: Quote[]) => {
  const quoteRows: Quote[][] = [];

  for (let index = 0; index < quotes.length; index += 2) {
    quoteRows.push(quotes.slice(index, index + 2));
  }

  const lastQuoteRow = quoteRows[quoteRows.length - 1];
  const previousQuoteRow = quoteRows[quoteRows.length - 2];
  if (lastQuoteRow?.length === 1 && previousQuoteRow && lastQuoteRow[0]) {
    previousQuoteRow.push(lastQuoteRow[0]);
    quoteRows.pop();
  }

  return quoteRows;
};

export default QuoteWinnersPage;
