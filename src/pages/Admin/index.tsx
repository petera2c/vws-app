import React, { useCallback, useContext, useEffect, useState } from "react";

import Container from "../../components/containers/Container";
import LoadingHeart from "../../components/views/loaders/Heart";
import Page from "../../components/containers/Page";
import AdminReviewList, { type AdminReview } from "./AdminReviewList";

import { UserContext } from "../../context";
import { apiPost } from "../../config/api";
import { useIsMounted } from "../../util";
import NotFoundPage from "../Basic/NotFound";

function AdminPage() {
  const isMounted = useIsMounted();
  const { user, userBasicInfo } = useContext(UserContext);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<AdminReview[]>([]);

  const loadReviews = useCallback(async () => {
    const result = await apiPost<{ reviews: AdminReview[] }>(
      "/api/admin/reviews",
      {}
    );
    if (isMounted()) {
      setReviews(result.reviews);
      setLoading(false);
    }
  }, [isMounted]);

  useEffect(() => {
    if (!userBasicInfo.is_admin) return;
    loadReviews().catch(() => {
      if (isMounted()) setLoading(false);
    });
  }, [isMounted, loadReviews, userBasicInfo.is_admin]);

  const handleBan = useCallback(
    async (id: string) => {
      await apiPost("/api/admin/ban", { id });
      await loadReviews();
    },
    [loadReviews]
  );

  const handleDismiss = useCallback(
    async (id: string) => {
      await apiPost("/api/admin/dismiss", { id });
      await loadReviews();
    },
    [loadReviews]
  );

  if (!user || !userBasicInfo.is_admin) return <NotFoundPage />;

  return (
    <Page className="justify-start items-center bg-page p-4" noindex title="Review">
      <Container className="flex-col flex-1 overflow-visible gap-4 relative min-w-[280px] w-full max-w-[1000px]">
        <Container className="items-center justify-center bg-surface overflow-hidden rounded-lg p-4 min-[940px]:p-8">
          <h1 className="font-semibold text-center">Review</h1>
        </Container>
        {loading && <LoadingHeart />}
        {!loading && (
          <AdminReviewList
            onBan={handleBan}
            onDismiss={handleDismiss}
            reviews={reviews}
          />
        )}
      </Container>
    </Page>
  );
}

export default AdminPage;
