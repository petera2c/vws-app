import React, { useContext, useEffect, useState } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { Progress, Space, Tooltip } from "antd";

import { UserContext } from "../../context";

import { useIsMounted } from "../../util";
import {
  calculateMilestone,
  getNextMilestone,
  getUserRecentRewards,
  getUserRewardsProgress,
} from "./util";

import Container from "../../components/containers/Container";
import EmptyState from "../../components/EmptyState";
import LoadingHeart from "../../components/views/loaders/Heart";
import Page from "../../components/containers/Page";
import Tabs from "../../components/Tabs";

dayjs.extend(relativeTime);

function RewardsPage() {
  const isMounted = useIsMounted();
  const { user } = useContext(UserContext);

  const [rewardTab, setRewardTab] = useState("vents");
  const [recentRewards, setRecentRewards] = useState<
    { karma_gained?: number; server_timestamp?: number; title?: string }[]
  >();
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
  }>();

  useEffect(() => {
    if (user) {
      getUserRecentRewards(isMounted, setRecentRewards, user.uid);
      getUserRewardsProgress(isMounted, setUserRewards, user.uid);
    }
  }, [isMounted, user]);

  const upcomingRewards = [
    {
      category: "vents",
      counter: userRewards?.created_vents_counter,
      size: "small",
      tooltip: "The total number of vents you have created",
      title: "Vents Created",
    },
    {
      category: "vents",
      counter: userRewards?.created_vent_supports_counter,
      size: "medium",
      tooltip: "The total number of vents you have supported",
      title: "Vents You Supported",
    },
    {
      category: "vents",
      counter: userRewards?.received_vent_supports_counter,
      size: "medium",
      tooltip: "The total number of supports received on your vents",
      title: "Vent Supports Received",
    },
    {
      category: "comments",
      counter: userRewards?.created_comments_counter,
      size: "small",
      tooltip: "The total number of comments you have created",
      title: "Comments Created",
    },
    {
      category: "comments",
      counter: userRewards?.created_comment_supports_counter,
      size: "medium",
      tooltip: "The total number of comments you have supported",
      title: "Comments You Supported",
    },
    {
      category: "comments",
      counter: userRewards?.received_comment_supports_counter,
      size: "medium",
      tooltip: "The total number of supports received on your comments",
      title: "Comment Supports Received",
    },
    {
      category: "quotes",
      counter: userRewards?.created_quotes_counter,
      size: "small",
      tooltip: "The total number of quotes you have created",
      title: "Quotes Created",
    },
    {
      category: "quotes",
      counter: userRewards?.created_quote_supports_counter,
      size: "medium",
      tooltip: "The total number of quotes you have supported",
      title: "Quotes You Supported",
    },
    {
      category: "quotes",
      counter: userRewards?.received_quote_supports_counter,
      size: "medium",
      tooltip: "The total number of supports received on your quotes",
      title: "Quote Supports Received",
    },
    {
      category: "quotes",
      counter: userRewards?.quote_contests_won_counter,
      size: "tiny",
      tooltip: "The total number of quote contests you have won",
      title: "Quote Contests Won",
    },
  ];

  const closestRewards = [...upcomingRewards]
    .sort((first, second) => {
      const firstRemaining =
        (getNextMilestone(first.counter || 0, first.size) || 0) -
        (first.counter || 0);
      const secondRemaining =
        (getNextMilestone(second.counter || 0, second.size) || 0) -
        (second.counter || 0);
      return firstRemaining - secondRemaining;
    })
    .slice(0, 3);

  return (
    <Page className="p-4">
      {(!userRewards || !recentRewards) && <LoadingHeart />}
      {userRewards && recentRewards && (
      <Container className="w-full">
        <Space className="w-full flex-col flex-1" orientation="vertical" size="middle">
          <Container className="w-full flex-col bg-surface p-4 min-[940px]:p-8 rounded-lg">
            <h1 className="text-center mb-8">Your Upcoming Rewards</h1>
            <Space className="w-full" orientation="vertical" size="large">
              <h4>Closest</h4>
              {closestRewards.map((reward) => (
                <CounterDisplay
                  counter={reward.counter}
                  key={reward.title}
                  size={reward.size}
                  tooltip={reward.tooltip}
                  title={reward.title}
                />
              ))}
            </Space>
            <Tabs
              activeKey={rewardTab}
              items={[
                { key: "vents", label: "Vents" },
                { key: "comments", label: "Comments" },
                { key: "quotes", label: "Quotes" },
              ]}
              onChange={setRewardTab}
            />
            <Space className="w-full pt-4" orientation="vertical" size="large">
              {upcomingRewards
                .filter((reward) => reward.category === rewardTab)
                .map((reward) => (
                  <CounterDisplay
                    counter={reward.counter}
                    key={reward.title}
                    size={reward.size}
                    tooltip={reward.tooltip}
                    title={reward.title}
                  />
                ))}
            </Space>
          </Container>
          <Container className="flex-col flex-1 gap-4">
            <h1>Recent Rewards</h1>
            {recentRewards.map((obj, index) => (
              <Container
                className="flex-col w-full bg-surface p-4 rounded-lg"
                key={index}
              >
                <h6>{obj.title}</h6>
                <p className="!text-accent !fill-accent">+ {obj.karma_gained} Karma Points</p>
                <p>{dayjs(obj.server_timestamp).fromNow()}</p>
              </Container>
            ))}
            {recentRewards.length === 0 && (
              <EmptyState>No rewards yet.</EmptyState>
            )}
          </Container>
        </Space>
      </Container>
      )}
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
    <Space className="w-full" orientation="vertical">
      <Space align="center" className="w-full justify-between">
        <Space align="center">
          <h4 className="shrink-0">
            {counter}/{getNextMilestone(counter, size)}
          </h4>
          <Tooltip placement="bottom" title={tooltip}>
            <h6 className="truncate">{title}</h6>
          </Tooltip>
        </Space>
        <Tooltip
          placement="bottom"
          title="The amount of karma you will receive after reaching your next milestone"
        >
          <p className="shrink-0" style={{ lineHeight: 1.25 }}>
            {calculateMilestone(counter, size)} Karma Points
          </p>
        </Tooltip>
      </Space>
      <Progress
        percent={Math.floor((counter / getNextMilestone(counter, size)) * 100)}
        showInfo={false}
        strokeColor="var(--accent)"
      />
    </Space>
  );
}

export default RewardsPage;
