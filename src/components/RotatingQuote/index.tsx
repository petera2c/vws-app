import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Container from "../containers/Container";
import DisplayName from "../views/DisplayName";

import type { Quote, UserBasicInfo } from "../../types";
import { useIsMounted } from "../../util";
import { getPopularQuotes } from "./util";

let loadedQuote: Quote | undefined;

const quoteAuthor = (quote: Quote): UserBasicInfo => {
  if (quote.author) return quote.author;
  return { displayName: "Anonymous" };
};

function RotatingQuote() {
  const isMounted = useIsMounted();
  const [quote, setQuote] = useState<Quote | undefined>(loadedQuote);

  useEffect(() => {
    if (loadedQuote) return;
    getPopularQuotes().then((nextQuotes) => {
      if (!isMounted() || nextQuotes.length === 0) return;
      const nextQuote = nextQuotes[Math.floor(Math.random() * nextQuotes.length)];
      if (!nextQuote) return;
      loadedQuote = nextQuote;
      setQuote(nextQuote);
    });
  }, [isMounted]);

  if (!quote) return null;

  const author = quoteAuthor(quote);

  return (
    <Container className="w-full flex-col bg-surface rounded-lg">
      <Container className="flex w-full items-center gap-1 border-b border-line py-4 px-4">
        <DisplayName
          displayName={author.displayName}
          userBasicInfo={author}
          userID={author.id || quote.userID}
        />
      </Container>
      <Link
        className="flex min-w-0 box-border max-w-full flex-col py-4 px-4 cursor-pointer"
        to="/quote-contest"
      >
        <p className="italic !text-primary text-center">"{quote.value}"</p>
      </Link>
      <Container className="items-center py-4 px-4 gap-2">
        <p className="text-muted">
          {Math.max(quote.like_counter || 0, 0)} people loved this quote
        </p>
      </Container>
    </Container>
  );
}

export default RotatingQuote;
