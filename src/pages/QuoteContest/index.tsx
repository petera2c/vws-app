import React, { useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import dayjs from "dayjs";
import { Button } from "antd";
import { message } from "../../antdMessage";

import { faChevronUp } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import AutoTextArea from "../../components/views/AutoTextArea";
import Container from "../../components/containers/Container";
import EmptyState from "../../components/EmptyState";
import LoadMoreButton from "../../components/LoadMoreButton";
import LoadingHeart from "../../components/views/loaders/Heart";
import Options from "../../components/Options";
import PageWithSidebar from "../../components/containers/PageWithSidebar";
import QuoteAttribution from "../../components/views/QuoteAttribution";
import ShareButton from "../../components/views/ShareButton";
import StarterModal from "../../components/modals/Starter";

import { UserContext } from "../../context";
import type { User } from "../../auth";
import type { Dispatch, SetStateAction } from "react";
import type { Quote } from "../../types";

import { useAuthor } from "../../hooks/useAuthor";
import { useIsBlocked } from "../../hooks/useIsBlocked";
import {
  calculateKarma,
  countdown,
  formatSeconds,
  getIsMobileOrTablet,
  readSearchParam,
  useIsMounted,
  userSignUpProgressFunction,
} from "../../util";
import { quotePath } from "../../seo/slug";
import {
  deleteQuote,
  getCanUserCreateQuote,
  getHasUserLikedQuote,
  getQuote,
  getQuotes,
  likeOrUnlikeQuote,
  listenToQuote,
  reportQuote,
  saveQuote,
  selectQuotePlaceholder,
} from "./util";

function QuoteContestPage() {
  const isMounted = useIsMounted();
  const location = useLocation();
  const { user, userBasicInfo } = useContext(UserContext);
  const scrolledQuoteID = useRef("");
  const sharedQuoteID = readSearchParam(location.search, "quote");

  const [canLoadMoreQuotes, setCanLoadMoreQuotes] = useState(false);
  const [canUserCreateQuote, setCanUserCreateQuote] = useState(true);
  const [contestTimeLeft, setContestTimeLeft] = useState<number>();
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(() =>
    getIsMobileOrTablet()
  );
  const [myQuote, setMyQuote] = useState("");
  const [quotePlaceholder] = useState(() => selectQuotePlaceholder());
  const [quoteID, setQuoteID] = useState<string>();
  const [quotes, setQuotes] = useState<Quote[]>();
  const [starterModal, setStarterModal] = useState<boolean | string>();
  const signUpProgressFunction = userSignUpProgressFunction(
    setStarterModal,
    user
  );

  useEffect(() => {
    setIsMobileOrTablet(getIsMobileOrTablet());

    if (user) getCanUserCreateQuote(isMounted, setCanUserCreateQuote, user.uid);
    getQuotes(isMounted, undefined, setCanLoadMoreQuotes, setQuotes);
    let timeLeftDayjs = dayjs().utcOffset(0).add(1, "month");
    timeLeftDayjs = timeLeftDayjs.set("date", 1);
    timeLeftDayjs = timeLeftDayjs.set("hour", 0);
    timeLeftDayjs = timeLeftDayjs.set("minute", 0);
    timeLeftDayjs = timeLeftDayjs.set("second", 0);

    countdown(isMounted, timeLeftDayjs, setContestTimeLeft);
    let interval = setInterval(
      () => countdown(isMounted, timeLeftDayjs, setContestTimeLeft),
      1000
    );

    return () => {
      clearInterval(interval);
    };
  }, [isMounted, user]);

  useEffect(() => {
    if (!sharedQuoteID || !quotes) return;
    if (!quotes.some((quote) => quote.id === sharedQuoteID)) {
      getQuote(sharedQuoteID).then((quote) => {
        if (!isMounted() || !quote) return;
        setQuotes((current) => {
          if (!current) return [quote];
          if (current.some((item) => item.id === quote.id)) return current;
          return [...current, quote];
        });
      });
      return;
    }
    if (scrolledQuoteID.current === sharedQuoteID) return;
    const node = document.getElementById("quote-" + sharedQuoteID);
    if (!node) return;
    scrolledQuoteID.current = sharedQuoteID;
    node.scrollIntoView({ block: "center" });
  }, [isMounted, quotes, sharedQuoteID]);

  return (
    <PageWithSidebar
      after={
        starterModal && (
          <StarterModal
            activeModal={starterModal}
            setActiveModal={setStarterModal}
          />
        )
      }
      containerClassName="gap-4"
      style={{ height: "100%" }}
    >
        <Container className="flex-col flex-1">
          <Container className="flex-col flex-1 overflow-hidden bg-surface rounded-lg">
            <Container className="flex-col flex-1 overflow-auto gap-4 p-4">
              <Container className="flex-col border-b border-line [&.active]:border-accent gap-2 pb-4">
                <h1 className="text-center">Feel Good Quote Contest</h1>
                <Container className="flex-col gap-1">
                  <p className="text-center">
                    Every month we display a feel good quote. The winner from this
                    contest will be show cased for the following month
                  </p>
                  <p className="text-center leading-none">
                    Time left in contest: {formatSeconds(contestTimeLeft)}
                  </p>
                </Container>
              </Container>
              {!quotes && <LoadingHeart />}
              {quotes && quotes.map((quote, index) => {
                return (
                  <Quote
                    isLast={index === quotes.length - 1}
                    key={quote.id}
                    quote1={quote}
                    setCanUserCreateQuote={setCanUserCreateQuote}
                    setMyQuote={setMyQuote}
                    setQuoteID={setQuoteID}
                    setQuotes={setQuotes}
                    setStarterModal={setStarterModal}
                    user={user}
                  />
                );
              })}
              {canLoadMoreQuotes && quotes && quotes.length > 0 && (
                <LoadMoreButton
                  onClick={() =>
                    getQuotes(
                      isMounted,
                      quotes,
                      setCanLoadMoreQuotes,
                      setQuotes
                    )
                  }
                >
                  Load More Quotes
                </LoadMoreButton>
              )}
              {quotes && quotes.length === 0 && !canLoadMoreQuotes && (
                <EmptyState>No quotes yet.</EmptyState>
              )}
            </Container>

            <Container
              className={
                "w-full shadow-[var(--shadow)] gap-2 p-4 " +
                (isMobileOrTablet ? "flex-col" : "items-center")
              }
            >
              <label className="sr-only" htmlFor="quote-contest-entry">
                Quote
              </label>
              <AutoTextArea
                className="flex-1"
                id="quote-contest-entry"
                onChange={(event) => {
                  if (signUpProgressFunction) return signUpProgressFunction();

                  if (calculateKarma(userBasicInfo) < 20)
                    return message.error(
                      "You need 20 karma points to interact with this"
                    );

                  if (!event.target.value && quoteID) setQuoteID(null);
                  setMyQuote(event.target.value);
                }}
                placeholder={quotePlaceholder}
                minRows={1}
                value={myQuote}
              />
              <Button
                onClick={() => {
                  if (signUpProgressFunction) return signUpProgressFunction();

                  if (myQuote && user)
                    saveQuote(
                      canUserCreateQuote,
                      isMounted,
                      myQuote,
                      quoteID,
                      setCanUserCreateQuote,
                      setMyQuote,
                      setQuotes,
                      user.uid
                    );
                }}
                size="large"
                type="primary"
              >
                Submit
              </Button>
            </Container>
          </Container>
        </Container>
    </PageWithSidebar>
  );
}

function Quote({
  isLast,
  quote1,
  setCanUserCreateQuote,
  setMyQuote,
  setQuoteID,
  setQuotes,
  setStarterModal,
  user,
}: {
  isLast?: boolean;
  quote1: Quote;
  setCanUserCreateQuote: Dispatch<SetStateAction<boolean>>;
  setMyQuote: Dispatch<SetStateAction<string>>;
  setQuoteID: Dispatch<SetStateAction<string | undefined>>;
  setQuotes: Dispatch<SetStateAction<Quote[] | undefined>>;
  setStarterModal: Dispatch<SetStateAction<boolean | string | undefined>>;
  user?: User;
}) {
  const isMounted = useIsMounted();

  const [hasLiked, setHasLiked] = useState<boolean>();
  const [quote, setQuote] = useState(quote1);
  const author = useAuthor(quote.userID, quote.author);
  const isContentBlocked = useIsBlocked(user?.uid, quote.userID);
  const signUpProgressFunction = userSignUpProgressFunction(
    setStarterModal,
    user
  );

  useEffect(() => {
    if (user)
      getHasUserLikedQuote(
        quote.id,
        (hasLiked) => {
          if (isMounted()) setHasLiked(hasLiked);
        },
        user.uid
      );
  }, [isMounted, quote.id, user]);

  useEffect(() => {
    return listenToQuote(quote1.id, (nextQuote) => {
      if (isMounted())
        setQuote((current) => ({
          ...current,
          ...nextQuote,
        }));
    });
  }, [isMounted, quote1.id]);

  if (isContentBlocked) return <div />;

  return (
    <Container
      className={
        "relative items-center justify-center py-4 " +
        (isLast ? "" : "border-b border-line [&.active]:border-accent")
      }
      id={quote.id ? "quote-" + quote.id : undefined}
    >
      <Container className="flex-col w-full items-center gap-1 px-4 min-[940px]:px-8">
        <p className="italic !text-primary text-center">"{quote.value}"</p>
        <QuoteAttribution
          displayName={author.displayName}
          userID={quote.userID}
        />
      </Container>
      <Container className="absolute right-0 items-center gap-2">
        {user && (
          <Options
            canUserInteractFunction={signUpProgressFunction}
            deleteFunction={(quoteID) =>
              deleteQuote(
                quoteID,
                setCanUserCreateQuote,
                setQuoteID,
                setQuotes
              )
            }
            editFunction={() => {
              setQuoteID(quote.id);
              setMyQuote(quote.value);
            }}
            isMine={quote.is_mine}
            objectID={quote.id}
            objectUserID={quote.userID}
            reportFunction={(option) => {
              reportQuote(option, quote.id, user.uid);
            }}
            userID={user.uid}
          />
        )}
        {quote.id && <ShareButton path={quotePath(quote.id)} />}
        <Button
          aria-label="Like"
          icon={<FontAwesomeIcon icon={faChevronUp} />}
          onClick={async () => {
            if (signUpProgressFunction) return signUpProgressFunction();

            const liked = Boolean(hasLiked);
            setHasLiked(!liked);
            setQuote((current) => {
              const likeCount = current.like_counter || 0;
              if (liked)
                return {
                  ...current,
                  like_counter: Math.max(likeCount - 1, 0),
                };
              return { ...current, like_counter: likeCount + 1 };
            });
            await likeOrUnlikeQuote(liked, quote, user);
          }}
          type={hasLiked ? "primary" : "default"}
        >
          {Math.max(quote.like_counter || 0, 0)}
        </Button>
      </Container>
    </Container>
  );
}

export default QuoteContestPage;
