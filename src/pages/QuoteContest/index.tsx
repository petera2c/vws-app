import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TextArea from "react-textarea-autosize";
import dayjs from "dayjs";
import { Button } from "antd";
import { message } from "../../antdMessage";

import { faChevronUp } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import Container from "../../components/containers/Container";
import EmptyState from "../../components/EmptyState";
import LoadingHeart from "../../components/views/loaders/Heart";
import Options from "../../components/Options";
import Page from "../../components/containers/Page";
import StarterModal from "../../components/modals/Starter";
import SubscribeColumn from "../../components/SubscribeColumn";

import { UserContext } from "../../context";
import type { User } from "../../auth";
import type { Dispatch, SetStateAction } from "react";
import type { Quote } from "../../types";

import {
  calculateKarma,
  capitolizeFirstChar,
  countdown,
  formatSeconds,
  getIsMobileOrTablet,
  getUserBasicInfo,
  hasUserBlockedUser,
  profileHref,
  useIsMounted,
  userSignUpProgress,
} from "../../util";
import {
  deleteQuote,
  getCanUserCreateQuote,
  getHasUserLikedQuote,
  getQuotes,
  likeOrUnlikeQuote,
  listenToQuote,
  reportQuote,
  saveQuote,
  selectQuotePlaceholder,
} from "./util";

function QuoteContestPage() {
  const isMounted = useIsMounted();
  const { user, userBasicInfo } = useContext(UserContext);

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

  return (
    <Page className="p-4">
      <Container className="gap-4" style={{ height: "100%" }}>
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
                <Button
                  onClick={() =>
                    getQuotes(
                      isMounted,
                      quotes,
                      setCanLoadMoreQuotes,
                      setQuotes
                    )
                  }
                  type="primary"
                >
                  Load More Quotes
                </Button>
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
              <TextArea
                className="flex-1 py-2 px-4 rounded"
                id="quote-contest-entry"
                onChange={(event) => {
                  const userInteractionIssues = userSignUpProgress(user);

                  if (userInteractionIssues) {
                    if (userInteractionIssues === "NSI")
                      return setStarterModal(true);
                  }
                  if (userInteractionIssues) return;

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
                  const userInteractionIssues = userSignUpProgress(user);

                  if (userInteractionIssues) {
                    if (userInteractionIssues === "NSI")
                      return setStarterModal(true);
                    return;
                  }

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
        <SubscribeColumn />
      </Container>
      {starterModal && (
        <StarterModal
          activeModal={starterModal}
          setActiveModal={setStarterModal}
        />
      )}
    </Page>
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

  const [author, setAuthor] = useState<{ displayName?: string }>({});
  const [hasLiked, setHasLiked] = useState<boolean>();
  const [isContentBlocked, setIsContentBlocked] = useState<boolean>();
  const [quote, setQuote] = useState(quote1);

  useEffect(() => {
    if (quote.author) {
      if (isMounted()) setAuthor(quote.author);
    } else if (quote.userID)
      getUserBasicInfo((author) => {
        if (isMounted()) setAuthor(author);
      }, quote.userID);
    else if (isMounted()) setAuthor({ displayName: "Anonymous" });

    if (user && quote.userID)
      hasUserBlockedUser(
        isMounted,
        user.uid,
        quote.userID,
        setIsContentBlocked
      );
    else if (isMounted()) setIsContentBlocked(false);

    if (user)
      getHasUserLikedQuote(
        quote.id,
        (hasLiked) => {
          if (isMounted()) setHasLiked(hasLiked);
        },
        user.uid
      );
  }, [isMounted, quote.author, quote.id, quote.userID, user]);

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
    >
      <Container className="flex-col w-full items-center gap-1 px-4 min-[940px]:px-8">
        <p className="italic !text-primary text-center">"{quote.value}"</p>
        {quote.userID ? (
          <Link to={profileHref(quote.userID)}>
            <p className="cursor-pointer text-secondary hover:text-accent text-xl text-center">
              - {capitolizeFirstChar(author.displayName)}
            </p>
          </Link>
        ) : (
          <p className="text-secondary text-xl text-center">
            - {capitolizeFirstChar(author.displayName) || "Anonymous"}
          </p>
        )}
      </Container>
      <Container className="absolute right-0 items-center gap-2">
        {user && (
          <Options
            canUserInteractFunction={
              userSignUpProgress(user, true)
                ? () => {
                    const userInteractionIssues = userSignUpProgress(user);

                    if (userInteractionIssues) {
                      if (userInteractionIssues === "NSI")
                        return setStarterModal(true);
                    }
                  }
                : false
            }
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
        <Button
          aria-label="Like"
          icon={<FontAwesomeIcon icon={faChevronUp} />}
          onClick={async () => {
            const userInteractionIssues = userSignUpProgress(user);

            if (userInteractionIssues) {
              if (userInteractionIssues === "NSI") setStarterModal(true);
              return;
            }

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
