"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getMyProjects } from "@/services/getMyProjectsApi";
import { getMyReviews } from "@/services/reviewApis";
import { getMyRanking } from "@/services/leaderboardApi";
import { getNotifications } from "@/services/getNotificationsApi";
import { getExploreProjects } from "@/services/getExploreProjectsApi";

import DashboardHero from "./dashboard/DashboardHero";
import DashboardStatsRow from "./dashboard/DashboardStatsRow";
import FeaturedProjectCard from "./dashboard/FeaturedProjectCard";
import ProfileCompletionCard, {
  getProfileCompletion,
} from "./dashboard/ProfileCompletionCard";
import CommunityRankCard from "./dashboard/CommunityRankCard";
import RecentFeedbackCard from "./dashboard/RecentFeedbackCard";
import RecentActivityCard from "./dashboard/RecentActivityCard";
import TrendingProjectsCard from "./dashboard/TrendingProjectsCard";
import CommunityFooterCards from "./dashboard/CommunityFooterCards";
import DashboardSkeleton from "./dashboard/DashboardSkeleton";

export default function Dashboard() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [projects, setProjects] = useState([]);
  const [reviewsData, setReviewsData] = useState({
    stats: {
      totalProjects: 0,
      totalLikes: 0,
      totalGivenReviews: 0,
      totalReceivedReviews: 0,
    },
    receivedReviews: [],
  });
  const [ranking, setRanking] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [trendingProjects, setTrendingProjects] = useState([]);

  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const loadDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const [
        projectsRes,
        reviewsRes,
        rankingRes,
        notifRes,
        exploreRes,
      ] = await Promise.allSettled([
        getMyProjects(),
        getMyReviews(),
        getMyRanking(),
        getNotifications({ limit: 5 }),
        getExploreProjects({ limit: 4 }),
      ]);

      if (!isMountedRef.current) return;

      const allFailed = [projectsRes, reviewsRes].every(
        (r) =>
          r.status === "rejected" ||
          !r.value ||
          r.value.success === false
      );

      if (allFailed) {
        setError("Failed to load dashboard data. Please try again.");
        return;
      }

      const anyCoreFailed = [projectsRes, reviewsRes].some(
        (r) => r.status === "rejected" || !r.value || r.value.success === false
      );
      if (anyCoreFailed) {
        setError("Some dashboard data failed to load. Showing available data.");
      }

      if (projectsRes.status === "fulfilled" && projectsRes.value?.projects) {
        setProjects(projectsRes.value.projects);
      }

      if (reviewsRes.status === "fulfilled" && reviewsRes.value?.success) {
        setReviewsData({
          stats: reviewsRes.value.stats || {
            totalProjects: 0,
            totalLikes: 0,
            totalGivenReviews: 0,
            totalReceivedReviews: 0,
          },
          receivedReviews: reviewsRes.value.receivedReviews || [],
        });
      }

      if (rankingRes.status === "fulfilled" && rankingRes.value?.success) {
        setRanking(rankingRes.value.data || null);
      } else {
        setRanking(null);
      }

      if (notifRes.status === "fulfilled" && notifRes.value?.success) {
        const list =
          notifRes.value.data?.notifications ||
          notifRes.value.data ||
          notifRes.value.notifications ||
          [];
        setNotifications(Array.isArray(list) ? list : []);
      }

      if (exploreRes.status === "fulfilled" && exploreRes.value) {
        const list =
          exploreRes.value.projects ||
          exploreRes.value.data?.projects ||
          exploreRes.value.data ||
          [];
        setTrendingProjects(Array.isArray(list) ? list : []);
      }
    } catch {
      if (isMountedRef.current) setError("Failed to load dashboard data.");
    } finally {
      if (isMountedRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      loadDashboardData();
    }, 0);
    return () => clearTimeout(id);
  }, [loadDashboardData]);

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased">
      <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
        {isLoading ? (
          <DashboardSkeleton />
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-12 h-12 bg-danger/10 rounded-xl flex items-center justify-center mb-4">
              <AlertCircle className="w-6 h-6 text-danger" strokeWidth={1.75} />
            </div>
            <h2 className="text-base font-semibold text-ink mb-1">
              Something went wrong
            </h2>
            <p className="text-xs text-muted mb-5 max-w-sm">{error}</p>
            <button
              type="button"
              onClick={loadDashboardData}
              className="px-4 py-2 bg-accent text-accent-ink text-xs font-medium rounded-xl hover:opacity-90 transition-opacity cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="space-y-4"
          >
            {/* Row 1: Hero Greeting */}
            <DashboardHero user={user} />

            {/* Row 2: 6 Equal Stat Cards */}
            <DashboardStatsRow stats={reviewsData.stats} user={user} />

            {/* Row 3: Featured Project + (optional Profile Completion) + Community Rank (Even Height) */}
            {(() => {
              const showProfileCompletion = !getProfileCompletion(user).isComplete;
              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-stretch">
                  <div
                    className={
                      showProfileCompletion
                        ? "md:col-span-2 lg:col-span-5"
                        : "md:col-span-2 lg:col-span-8"
                    }
                  >
                    <FeaturedProjectCard projects={projects} />
                  </div>
                  {showProfileCompletion && (
                    <div className="lg:col-span-4">
                      <ProfileCompletionCard user={user} />
                    </div>
                  )}
                  <div
                    className={
                      showProfileCompletion
                        ? "lg:col-span-3"
                        : "lg:col-span-4"
                    }
                  >
                    <CommunityRankCard ranking={ranking} />
                  </div>
                </div>
              );
            })()}

            {/* Row 4: Recent Feedback + Recent Activity + Trending Projects (Even Height) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-4">
                <RecentFeedbackCard reviews={reviewsData.receivedReviews} />
              </div>
              <div className="lg:col-span-4">
                <RecentActivityCard notifications={notifications} />
              </div>
              <div className="md:col-span-2 lg:col-span-4">
                <TrendingProjectsCard projects={trendingProjects} />
              </div>
            </div>

            {/* Row 5: Join Community + Quote Card */}
            <CommunityFooterCards />
          </motion.div>
        )}
      </div>
    </div>
  );
}
