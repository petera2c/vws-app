import React, { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Cookies from "universal-cookie";
import InfiniteScroll from "react-infinite-scroll-component";
import { Button, Space } from "antd";

import Container from "../../components/containers/Container";
import Tabs from "../../components/Tabs";
import EmptyState from "../../components/EmptyState";
import LoadingHeart from "../../components/views/loaders/Heart";
import NewVentComponent from "../../components/NewVent";
import Page from "../../components/containers/Page";
import RotatingQuote from "../../components/RotatingQuote";
import SubscribeColumn from "../../components/SubscribeColumn";
import Vent from "../../components/Vent";

import { UserContext } from "../../context";

import { appendUniqueById, useIsMounted } from "../../util";
import type { Vent as VentType } from "../../types";
import { getVents, getWhatPage, newVentListener } from "./util";

const cookies = new Cookies();

function VentsPage() {
  const isMounted = useIsMounted();
  const location = useLocation();
  const navigate = useNavigate();

  const { user } = useContext(UserContext);

  const [vents, setVents] = useState<VentType[]>();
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
    setVents(undefined);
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
          <NewVentComponent miniVersion />

          <Container className="w-full overflow-hidden bg-surface rounded-lg">
            <Tabs
              activeKey={whatPage}
              items={[
                { key: "recent", label: "Recent" },
                ...(user ? [{ key: "my-feed", label: "My Feed" }] : []),
              ]}
              onChange={(key) => {
                if (key === "my-feed") {
                  navigate("/my-feed");
                  return;
                }
                navigate("/recent");
              }}
            />
          </Container>

          <RotatingQuote />

          {!vents && <LoadingHeart />}
          {vents && (
            <InfiniteScroll
              dataLength={vents.length}
              endMessage={
                vents.length === 0 ? (
                  <EmptyState>No vents found.</EmptyState>
                ) : (
                  <p className="!text-primary text-center mt-4">
                    You have seen every vent.
                  </p>
                )
              }
              hasMore={canLoadMore}
              loader={<LoadingHeart />}
              next={() => {
                if (!vents.length || !whatPage) return;
                getVents(
                  isMounted,
                  setCanLoadMore,
                  setVents,
                  user,
                  vents,
                  whatPage
                );
              }}
              scrollableTarget="scrollable-div"
              style={{ overflow: "visible" }}
            >
              <Space className="w-full" orientation="vertical" size="middle">
                {waitingVents.length > 0 && (
                  <Button
                    className="w-full "
                    onClick={() => {
                      setVents((vents) => appendUniqueById(waitingVents, vents));
                      setWaitingVents([]);
                    }}
                    shape="round"
                    size="large"
                  >
                    Load New Vent{waitingVents.length > 1 ? "s" : ""}
                  </Button>
                )}
                {vents &&
                  vents.map((vent) => {
                    return (
                      <Container className="flex-col w-full gap-2" key={vent.id}>
                        <Vent
                          previewMode={true}
                          ventID={vent.id}
                          ventInit={vent.title ? vent : undefined}
                        />
                      </Container>
                    );
                  })}
              </Space>
            </InfiniteScroll>
          )}
        </Container>

        <SubscribeColumn />
      </Container>
    </Page>
  );
}

export default VentsPage;
