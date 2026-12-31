import React from "react";
import { Link } from "react-router-dom";
import { Button, Typography } from "antd";

import Container from "../../components/containers/Container";
import EmptyState from "../../components/EmptyState";
import { profileHref } from "../../util";

export type AdminReview = {
  id: string;
  userID: string;
  displayName: string;
  kind: "reporter" | "reported";
  posts: number;
  reportsFiled: number;
  trustedReporters?: number;
};

const reviewReason = (review: AdminReview) => {
  if (review.kind === "reporter") return "Reports more than they post";
  if (typeof review.trustedReporters === "number")
    return review.trustedReporters + " trusted users reported this account";
  return "Trusted users reported this account";
};

function AdminReviewList({
  onBan,
  onDismiss,
  reviews,
}: {
  onBan: (id: string) => void;
  onDismiss: (id: string) => void;
  reviews: AdminReview[];
}) {
  if (reviews.length === 0)
    return <EmptyState>No accounts waiting for review.</EmptyState>;

  return (
    <Container className="flex-col w-full gap-3">
      {reviews.map((review) => (
        <Container
          className="flex-col w-full bg-surface rounded-lg p-4 gap-3"
          key={review.id}
        >
          <Container className="w-full items-center justify-between gap-3 flex-wrap">
            <Link to={profileHref(review.userID)}>
              <Typography.Text strong>
                {review.displayName || "Unknown"}
              </Typography.Text>
            </Link>
            <Typography.Text>{reviewReason(review)}</Typography.Text>
          </Container>
          <Typography.Paragraph className="!mb-0">
            {review.posts} posts, {review.reportsFiled} reports
          </Typography.Paragraph>
          <Container className="gap-2">
            <Button danger onClick={() => onBan(review.id)} type="primary">
              Ban
            </Button>
            <Button onClick={() => onDismiss(review.id)}>Dismiss</Button>
          </Container>
        </Container>
      ))}
    </Container>
  );
}

export default AdminReviewList;
