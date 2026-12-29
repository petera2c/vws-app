import React, { useContext, useEffect, useState } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { Progress, Space, Tooltip } from "antd";

import { UserContext } from "../../context";

import { getIsMobileOrTablet, useIsMounted } from "../../util";
import {
  calculateMilestone,
  getNextMilestone,
  getUserRecentRewards,
  getUserRewardsProgress,
} from "./util";

import Container from "../../components/containers/Container";
import Page from "../../components/containers/Page";

dayjs.extend(relativeTime);

function RewardsPage() {
  const isMounted = useIsMounted();
  const { user } = useContext(UserContext);

  const [isMobileOrTablet, setIsMobileOrTablet] = useState<boolean>();
  const [recentRewards, setRecentRewards] = useState<
    { karma_gained?: number; server_timestamp?: number; title?: string }[]
  >([]);
  const [userRewards, setUserRewards] = useState<{
    created_comment_supports_counter?: number;
    created_comments_counter?: number;
    created_quote_supports_counter?: number;
    created_quotes_counter?: number;
    created_vent_supports_counter?: number;
    created_vents_counter?: number;
    quote_contests_won_counter?: number;
    received_comment_supports_counter?: number;
    received_quote_supports_counter?: number;
    received_vent_supports_counter?: number;
  }>({});

  useEffect(() => {
    setIsMobileOrTablet(getIsMobileOrTablet());

    if (user) {
      getUserRecentRewards(isMounted, setRecentRewards, user.uid);
      getUserRewardsProgress(isMounted, setUserRewards, user.uid);
    }
  }, [isMounted, user]);

  return (
    <Page className="pa16">
      <Container>
        <Space className="column flex-fill" direction="vertical" size="middle">
          <Container className="column bg-surface pa32 br8">
            <h1 className="tac mb32">Your Upcoming Rewards</h1>
            <Container
              className={
                "gap32 " + (isMobileOrTablet ? "column" : "align-center")
              }
            >
              <Space className="flex-fill" direction="vertical" size="large">
                <CounterDisplay
                  counter={userRewards.created_vents_counter}
                  size="small"
                  tooltip="The total number of vents you have created :)"
                  title="Vents Created"
                />
                <CounterDisplay
                  counter={userRewards.created_vent_supports_counter}
                  size="medium"
                  tooltip="The total number of vents you have supported :)"
                  title="Vents You Supported"
                />
                <CounterDisplay
                  counter={userRewards.received_vent_supports_counter}
                  size="medium"
                  tooltip="The total number of supports received on your vents :)"
                  title="Vent Supports Received"
                />
              </Space>
              <Space className="flex-fill" direction="vertical" size="large">
                <CounterDisplay
                  counter={userRewards.created_comments_counter}
                  size="small"
                  tooltip="The total number of comments you have created :)"
                  title="Comments Created"
                />
                <CounterDisplay
                  counter={userRewards.created_comment_supports_counter}
                  size="medium"
                  tooltip="The total number of comments you have supported :)"
                  title="Comments You Supported"
                />
                <CounterDisplay
                  counter={userRewards.received_comment_supports_counter}
                  size="medium"
                  tooltip="The total number of supports received on your comments :)"
                  title="Comment Supports Received"
                />
              </Space>
              <Space className="flex-fill" direction="vertical" size="large">
                <CounterDisplay
                  counter={userRewards.created_quotes_counter}
                  size="small"
                  tooltip="The total number of quotes you have created :)"
                  title="Quotes Created"
                />
                <CounterDisplay
                  counter={userRewards.created_quote_supports_counter}
                  size="medium"
                  tooltip="The total number of quotes you have supported :)"
                  title="Quotes You Supported"
                />
                <CounterDisplay
                  counter={userRewards.received_quote_supports_counter}
                  size="medium"
                  tooltip="The total number of supports received on your quotes :)"
                  title="Quote Supports Received"
                />
                <CounterDisplay
                  counter={userRewards.quote_contests_won_counter}
                  size="tiny"
                  tooltip="The total number of quote contests you have won :)"
                  title="Quote Contests Won"
                />
              </Space>
            </Container>
          </Container>
          <Container className="column flex-fill gap16">
            <h1>Recent Rewards</h1>
            {recentRewards.map((obj, index) => (
              <Container
                className="column x-fill bg-surface pa16 br8"
                key={index}
              >
                <h6>{obj.title}</h6>
                <p className="blue">+ {obj.karma_gained} Karma Points</p>
                <p>{dayjs(obj.server_timestamp).fromNow()}</p>
              </Container>
            ))}
          </Container>
        </Space>
      </Container>
    </Page>
  );
}

function CounterDisplay({
  counter = 0,
  size,
  tooltip,
  title,
}: {
  counter?: number;
  size: string;
  tooltip: string;
  title: string;
}) {
  return (
    <Space className="x-fill" direction="vertical">
      <Space align="center">
        <h4>
          {counter}/{getNextMilestone(counter, size)}
        </h4>
        <Tooltip placement="bottom" title={tooltip}>
          <h6 className="blue">{title}</h6>
        </Tooltip>
      </Space>
      <Progress
        percent={Math.floor((counter / getNextMilestone(counter, size)) * 100)}
        strokeColor="var(--accent)"
      />
      <Tooltip
        placement="bottom"
        title="The amount of karma you will receive after reaching your next milestone :)"
      >
        <p className="flex justify-end" style={{ lineHeight: 1.25 }}>
          {calculateMilestone(counter, size)} Karma Points
        </p>
      </Tooltip>
    </Space>
  );
}

export default RewardsPage;
