import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { faHeart } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../containers/Container";
import KarmaBadge from "../views/KarmaBadge";
import MakeAvatar from "../views/MakeAvatar";

import type { Quote, UserBasicInfo } from "../../types";
import {
  capitolizeFirstChar,
  getUserBasicInfo,
  profileHref,
  useIsMounted,
} from "../../util";
import { getPopularQuotes } from "./util";

let loadedQuote: Quote | undefined;

function RotatingQuote() {
  const isMounted = useIsMounted();
  const [author, setAuthor] = useState<UserBasicInfo>({});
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

  useEffect(() => {
    setAuthor({});
    if (!quote) return;
    if (quote.userID)
      getUserBasicInfo((nextAuthor) => {
        if (isMounted()) setAuthor(nextAuthor);
      }, quote.userID);
    else if (isMounted()) setAuthor({ displayName: "Anonymous" });
  }, [isMounted, quote]);

  if (!quote) return null;

  return (
    <Container className="w-full flex-col bg-surface rounded-lg">
      <Container className="flex w-full items-center gap-1 border-b border-line py-4 px-4">
        <MakeAvatar
          displayName={author.displayName}
          userBasicInfo={author}
        />
        <Container className="flex-1 items-center overflow-hidden gap-1">
          {author.id ? (
            <Link className="overflow-hidden" to={profileHref(author.id)}>
              <h3 className="cursor-pointer hover:underline text-xl text-secondary truncate">
                {capitolizeFirstChar(author.displayName)}
              </h3>
            </Link>
          ) : (
            <h3 className="text-xl text-secondary truncate">
              {capitolizeFirstChar(author.displayName) || "Anonymous"}
            </h3>
          )}
          <KarmaBadge userBasicInfo={author} />
        </Container>
      </Container>
      <Link
        className="flex min-w-0 box-border max-w-full flex-col py-4 px-4 cursor-pointer"
        to="/quote-contest"
      >
        <p className="italic !text-primary text-center">"{quote.value}"</p>
      </Link>
      <Container className="items-center py-4 px-4 gap-2">
        <FontAwesomeIcon className="text-muted" icon={faHeart} />
        <p className="text-muted">{Math.max(quote.like_counter || 0, 0)}</p>
      </Container>
    </Container>
  );
}

export default RotatingQuote;
