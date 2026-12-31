import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { Button, Progress } from "antd";

import { faComments } from "@fortawesome/free-solid-svg-icons";
import { faHandsPraying } from "@fortawesome/free-solid-svg-icons";
import { faQuoteLeft } from "@fortawesome/free-solid-svg-icons";
import { faStar } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { UserContext } from "../../context";

import { calculateKarma, useIsMounted } from "../../util";
import {
  calculateMilestone,
  getNextMilestone,
  getUserRecentRewards,
  getUserRewardsProgress,
} from "./util";

import Container from "../../components/containers/Container";
import EmptyState from "../../components/EmptyState";
import KarmaBadge from "../../components/views/KarmaBadge";
import LoadingHeart from "../../components/views/loaders/Heart";
import Page from "../../components/containers/Page";

dayjs.extend(relativeTime);

const rewardPaths = [
  {
    icon: faHandsPraying,
    key: "vents",
    title: "Venting",
  },
  {
    icon: faComments,
    key: "comments",
    title: "Commenting",
  },
  {
    icon: faQuoteLeft,
    key: "quotes",
    title: "Quotes",
  },
];

function RewardsPage() {
  const isMounted = useIsMounted();
  const { user, userBasicInfo } = useContext(UserContext);

  const [openPath, setOpenPath] = useState<string>();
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
      action: "Post a vent",
      category: "vents",
      counter: userRewards?.created_vents_counter,
      href: "/",
      size: "small",
      title: "Vents Created",
    },
    {
      action: "Support a vent",
      category: "vents",
      counter: userRewards?.created_vent_supports_counter,
      href: "/recent",
      size: "medium",
      title: "Vents You Supported",
    },
    {
      action: "See recent vents",
      category: "vents",
      counter: userRewards?.received_vent_supports_counter,
      href: "/recent",
      size: "medium",
      title: "Vent Supports Received",
    },
    {
      action: "Write a comment",
      category: "comments",
      counter: userRewards?.created_comments_counter,
      href: "/recent",
      size: "small",
      title: "Comments Created",
    },
    {
      action: "Support a comment",
      category: "comments",
      counter: userRewards?.created_comment_supports_counter,
      href: "/recent",
      size: "medium",
      title: "Comments You Supported",
    },
    {
      action: "See recent vents",
      category: "comments",
      counter: userRewards?.received_comment_supports_counter,
      href: "/recent",
      size: "medium",
      title: "Comment Supports Received",
    },
    {
      action: "Share a quote",
      category: "quotes",
      counter: userRewards?.created_quotes_counter,
      href: "/quote-contest",
      size: "small",
      title: "Quotes Created",
    },
    {
      action: "Support a quote",
      category: "quotes",
      counter: userRewards?.created_quote_supports_counter,
      href: "/quote-contest",
      size: "medium",
      title: "Quotes You Supported",
    },
    {
      action: "See quote contest",
      category: "quotes",
      counter: userRewards?.received_quote_supports_counter,
      href: "/quote-contest",
      size: "medium",
      title: "Quote Supports Received",
    },
    {
      action: "Enter the contest",
      category: "quotes",
      counter: userRewards?.quote_contests_won_counter,
      href: "/quote-contest",
      size: "tiny",
      title: "Quote Contests Won",
    },
  ];

  const nextReward = closestReward(upcomingRewards);
  const karma = calculateKarma(userBasicInfo);
  const nextBadge = nextBadgeKarma(karma);

  return (
    <Page className="p-4">
      {(!userRewards || !recentRewards) && <LoadingHeart />}
      {userRewards && recentRewards && nextReward && (
        <Container className="w-full flex-col gap-4">
          <Container className="w-full flex-col bg-surface p-4 min-[940px]:p-8 rounded-lg gap-4">
            <Container className="w-full items-center justify-between gap-4">
              <Container className="flex-col gap-1">
                <h1>Rewards</h1>
                <p className="!text-secondary">
                  Karma grows when you show up, and when people support you.
                </p>
              </Container>
              <Container className="items-center gap-2 shrink-0">
                <KarmaBadge noOnClick userBasicInfo={userBasicInfo} />
                <h4>{karma}</h4>
              </Container>
            </Container>
            {nextBadge && (
              <Container className="w-full flex-col gap-2">
                <Container className="w-full items-center justify-between">
                  <p className="!text-secondary">Next badge</p>
                  <p>
                    {nextBadge - karma} more karma
                  </p>
                </Container>
                <Progress
                  percent={Math.floor((karma / nextBadge) * 100)}
                  showInfo={false}
                  strokeColor="var(--accent)"
                />
              </Container>
            )}
          </Container>

          <Container className="w-full flex-col min-[940px]:flex-row bg-accent-soft p-4 min-[940px]:p-8 rounded-lg gap-6 items-start min-[940px]:items-center">
            <Progress
              format={() =>
                (nextReward.counter || 0) +
                "/" +
                (getNextMilestone(nextReward.counter || 0, nextReward.size) || 0)
              }
              percent={rewardPercent(nextReward)}
              strokeColor="var(--accent)"
              type="circle"
            />
            <Container className="flex-col flex-1 gap-3 items-start">
              <p className="!text-accent">Next reward</p>
              <h2>{rewardSentence(nextReward)}</h2>
              <p>+{calculateMilestone(nextReward.counter || 0, nextReward.size)} karma</p>
              <Link to={nextReward.href}>
                <Button type="primary">{nextReward.action}</Button>
              </Link>
            </Container>
          </Container>

          <Container className="w-full flex-col min-[940px]:flex-row gap-4">
            {rewardPaths.map((path) => {
              const pathRewards = upcomingRewards.filter(
                (reward) => reward.category === path.key
              );
              const pathNext = closestReward(pathRewards);
              const isOpen = openPath === path.key;

              return (
                <Container
                  className="flex-1 flex-col bg-surface p-4 rounded-lg gap-3"
                  key={path.key}
                >
                  <Container className="w-full items-center gap-2">
                    <FontAwesomeIcon
                      className="!text-accent !fill-accent"
                      icon={path.icon}
                    />
                    <h4>{path.title}</h4>
                  </Container>
                  {pathNext && (
                    <Container className="flex-col gap-1">
                      <p>{rewardSentence(pathNext)}</p>
                      <p className="!text-accent">
                        +{calculateMilestone(pathNext.counter || 0, pathNext.size)}{" "}
                        karma
                      </p>
                    </Container>
                  )}
                  <Container>
                    <Button
                      onClick={() => {
                        if (isOpen) {
                          setOpenPath(undefined);
                          return;
                        }
                        setOpenPath(path.key);
                      }}
                      type="text"
                    >
                      {pathToggleLabel(isOpen)}
                    </Button>
                  </Container>
                  {isOpen &&
                    pathRewards.map((reward) => (
                      <Container className="w-full flex-col gap-1" key={reward.title}>
                        <Container className="w-full items-center justify-between gap-2">
                          <p>{rewardSentence(reward)}</p>
                          <p className="!text-secondary shrink-0">
                            +{calculateMilestone(reward.counter || 0, reward.size)}
                          </p>
                        </Container>
                        <Progress
                          percent={rewardPercent(reward)}
                          showInfo={false}
                          strokeColor="var(--accent)"
                        />
                      </Container>
                    ))}
                </Container>
              );
            })}
          </Container>

          <Container className="w-full flex-col bg-surface p-4 min-[940px]:p-8 rounded-lg gap-4">
            <h2>Recent wins</h2>
            {recentRewards.map((reward, index) => (
              <Container className="w-full items-start gap-3" key={index}>
                <FontAwesomeIcon
                  className="!text-accent !fill-accent mt-1"
                  icon={faStar}
                />
                <Container className="flex-col flex-1 gap-1">
                  <h6>{reward.title}</h6>
                  <p className="!text-secondary">
                    {dayjs(reward.server_timestamp).fromNow()}
                  </p>
                </Container>
                <p className="!text-accent shrink-0">+{reward.karma_gained}</p>
              </Container>
            ))}
            {recentRewards.length === 0 && (
              <EmptyState>No rewards yet.</EmptyState>
            )}
          </Container>
        </Container>
      )}
    </Page>
  );
}

type UpcomingReward = {
  action: string;
  category: string;
  counter?: number;
  href: string;
  size: string;
  title: string;
};

const closestReward = (rewards: UpcomingReward[]) => {
  const sorted = [...rewards].sort((first, second) => {
    const percentDiff = rewardPercent(second) - rewardPercent(first);
    if (percentDiff) return percentDiff;
    return remainingCount(first) - remainingCount(second);
  });
  return sorted[0];
};

const nextBadgeKarma = (karma: number) => {
  if (karma < 50) return 50;
  if (karma < 100) return 100;
  if (karma < 250) return 250;
  if (karma < 500) return 500;
  if (karma < 1000) return 1000;
  if (karma < 2500) return 2500;
  if (karma < 5000) return 5000;
  if (karma < 10000) return 10000;
};

const pathToggleLabel = (isOpen: boolean) => {
  if (isOpen) return "Hide details";
  return "See all";
};

const remainingCount = (reward: UpcomingReward) => {
  return (getNextMilestone(reward.counter || 0, reward.size) || 0) - (reward.counter || 0);
};

const rewardPercent = (reward: UpcomingReward) => {
  const next = getNextMilestone(reward.counter || 0, reward.size) || 0;
  if (!next) return 0;
  return Math.floor(((reward.counter || 0) / next) * 100);
};

const rewardSentence = (reward: UpcomingReward) => {
  const remaining = remainingCount(reward);
  const counter = reward.counter || 0;

  if (reward.title === "Vents Created") {
    if (counter === 0) return "Post your first vent";
    if (remaining === 1) return "Post 1 more vent";
    return "Post " + remaining + " more vents";
  }
  if (reward.title === "Vents You Supported") {
    if (remaining === 1) return "Support 1 more vent";
    return "Support " + remaining + " more vents";
  }
  if (reward.title === "Vent Supports Received") {
    if (remaining === 1) return "Get 1 more support on your vents";
    return "Get " + remaining + " more supports on your vents";
  }
  if (reward.title === "Comments Created") {
    if (counter === 0) return "Write your first comment";
    if (remaining === 1) return "Write 1 more comment";
    return "Write " + remaining + " more comments";
  }
  if (reward.title === "Comments You Supported") {
    if (remaining === 1) return "Support 1 more comment";
    return "Support " + remaining + " more comments";
  }
  if (reward.title === "Comment Supports Received") {
    if (remaining === 1) return "Get 1 more support on your comments";
    return "Get " + remaining + " more supports on your comments";
  }
  if (reward.title === "Quotes Created") {
    if (counter === 0) return "Share your first quote";
    if (remaining === 1) return "Share 1 more quote";
    return "Share " + remaining + " more quotes";
  }
  if (reward.title === "Quotes You Supported") {
    if (remaining === 1) return "Support 1 more quote";
    return "Support " + remaining + " more quotes";
  }
  if (reward.title === "Quote Supports Received") {
    if (remaining === 1) return "Get 1 more support on your quotes";
    return "Get " + remaining + " more supports on your quotes";
  }
  if (counter === 0) return "Win your first quote contest";
  if (remaining === 1) return "Win 1 more quote contest";
  return "Win " + remaining + " more quote contests";
};

export default RewardsPage;
