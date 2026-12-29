import React, { useContext, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Cookies from "universal-cookie";
import InfiniteScroll from "react-infinite-scroll-component";
import { Button, Space } from "antd";

import Container from "../../components/containers/Container";
import EmptyState from "../../components/EmptyState";
import LoadingHeart from "../../components/views/loaders/Heart";
import MakeAd from "../../components/MakeAd";
import NewVentComponent from "../../components/NewVent";
import Page from "../../components/containers/Page";
import SubscribeColumn from "../../components/SubscribeColumn";
import Vent from "../../components/Vent";

import { UserContext } from "../../context";

import { useIsMounted } from "../../util";
import { getVents, getWhatPage, newVentListener } from "./util";

const cookies = new Cookies();

function VentsPage() {
  const isMounted = useIsMounted();
  const location = useLocation();

  const { user } = useContext(UserContext);

  const [vents, setVents] = useState([]);
  const [waitingVents, setWaitingVents] = useState([]);
  const { pathname, search } = location;
  const [canLoadMore, setCanLoadMore] = useState(true);

  const [whatPage, setWhatPage] = useState<string>();

  useEffect(() => {
    const whatPage = getWhatPage(pathname);
    setWhatPage(whatPage);

    if (search) {
      const referralMatch = /referral=([^&]+)/.exec(search);
      if (referralMatch?.[1]) cookies.set("referral", referralMatch[1]);
    }

    let newVentListenerUnsubscribe;

    setWaitingVents([]);
    setVents([]);
    setCanLoadMore(true);

    getVents(isMounted, setCanLoadMore, setVents, user, null, whatPage);
    newVentListenerUnsubscribe = newVentListener(
      isMounted,
      setWaitingVents,
      whatPage
    );

    return () => {
      if (newVentListenerUnsubscribe) return newVentListenerUnsubscribe();
    };
  }, [isMounted, pathname, search, setCanLoadMore, user]);

  return (
    <Page className="p-4" id="scrollable-div">
      <Container className="flex-1 w-full">
        <Container className="flex-col flex-1 gap-4">
          {pathname === "/" && (
            <Container className="flex-col bg-surface rounded-lg gap-2 p-4">
              <h1>Vent With Strangers</h1>
              <p>
                An anonymous place to vent, get support, and talk with people
                who will listen. If you feel lonely and want a conversation,
                adults 18 and older can talk on video. This is not an adult
                site.
              </p>
              <p>
                <Link
                  className="!text-accent !fill-accent"
                  to="/chat-with-strangers"
                >
                  Talk with strangers on video
                </Link>
                {" · "}
                <Link
                  className="!text-accent !fill-accent"
                  to="/omegle-alternative"
                >
                  Omegle alternative for conversation
                </Link>
              </p>
            </Container>
          )}
          <NewVentComponent miniVersion />

          <Container className="w-full items-center justify-center bg-surface rounded-lg gap-4 p-4">
            <Link className="flex-1" to="/recent">
              <h2
                className={
                  "cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent text-[22px] text-center " +
                  (whatPage === "recent" ? "active" : "")
                }
              >
                Recent
              </h2>
            </Link>

            {user && (
              <Link className="flex-1" to="/my-feed">
                <h2
                  className={
                    "cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent text-[22px] text-center " +
                    (whatPage === "my-feed" ? "active" : "")
                  }
                >
                  My Feed
                </h2>
              </Link>
            )}

            <Link className="flex-1" to="/trending">
              <h2
                className={
                  "cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent text-[22px] text-center " +
                  (whatPage === "trending" ||
                  whatPage === "trending-week" ||
                  whatPage === "trending-month"
                    ? "active"
                    : "")
                }
              >
                Trending
              </h2>
            </Link>
          </Container>
          {(whatPage === "trending" ||
            whatPage === "trending-week" ||
            whatPage === "trending-month") && (
            <Container className="w-full items-center justify-center bg-surface rounded-lg gap-4 p-4">
              <Link to="/trending">
                <h2
                  className={
                    "cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent text-[22px] text-center " +
                    (whatPage === "trending" ? "active" : "")
                  }
                >
                  Trending Today
                </h2>
              </Link>
              <Link to="/trending/this-week">
                <h2
                  className={
                    "cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent text-[22px] text-center " +
                    (whatPage === "trending-week" ? "active" : "")
                  }
                >
                  Trending This Week
                </h2>
              </Link>
              <Link to="/trending/this-month">
                <h2
                  className={
                    "cursor-pointer text-secondary border-b-2 border-transparent hover:text-accent hover:border-accent [&.active]:text-accent [&.active]:border-accent text-[22px] text-center " +
                    (whatPage === "trending-month" ? "active" : "")
                  }
                >
                  Trending This Month
                </h2>
              </Link>
            </Container>
          )}

          {vents && (
            <InfiniteScroll
              dataLength={vents.length}
              endMessage={
                vents.length === 0 ? (
                  <EmptyState>No vents found.</EmptyState>
                ) : (
                  <p className="!text-primary text-center mt-4">
                    <b>Yay! You have seen it all</b>
                  </p>
                )
              }
              hasMore={canLoadMore}
              loader={
                <Container className="w-full items-center justify-center">
                  <LoadingHeart />
                </Container>
              }
              next={() =>
                getVents(
                  isMounted,
                  setCanLoadMore,
                  setVents,
                  user,
                  vents,
                  whatPage
                )
              }
              scrollableTarget="scrollable-div"
            >
              <Space className="w-full" direction="vertical" size="middle">
                {waitingVents.length > 0 && (
                  <Button
                    className="w-full "
                    onClick={() => {
                      setVents((vents) => [...waitingVents, ...vents]);
                      setWaitingVents([]);
                    }}
                    shape="round"
                    size="large"
                  >
                    Load New Vent{waitingVents.length > 1 ? "s" : ""}
                  </Button>
                )}
                {vents &&
                  vents.map((vent, index) => {
                    return (
                      <Container className="flex-col w-full gap-2" key={vent.id}>
                        <Vent
                          previewMode={true}
                          ventID={vent.id}
                          ventInit={vent.title ? vent : undefined}
                        />
                        {index % 3 === 0 && (
                          <MakeAd
                            banner
                            layoutKey="-em+1v+cz-83-96"
                            slot="1835301248"
                          />
                        )}
                      </Container>
                    );
                  })}
              </Space>
            </InfiniteScroll>
          )}
        </Container>

        <SubscribeColumn slot="7871419499" />
      </Container>
    </Page>
  );
}

export default VentsPage;
