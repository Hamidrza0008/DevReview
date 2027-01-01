"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Star,
  MessageSquare,
  Heart,
  FolderGit2,
  AlertCircle,
  ExternalLink,
  Trophy,
  Compass,
  Settings,
  ArrowUpRight,
} from "lucide-react";
import { getMyReviews, markReviewAsReadApi } from "@/services/reviewApis";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

function formatRelativeDate(dateStr) {
  if (!dateStr) return "";
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function ReviewsDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retrying, setRetrying] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [data, setData] = useState({
    stats: {
      totalProjects: 0,
      totalLikes: 0,
      totalGivenReviews: 0,
      totalReceivedReviews: 0,
    },
    projectLikes: [],
    receivedReviews: [],
    givenReviews: [],
  });

  const fetchDashboardData = useCallback(async () => {
    try {
      const res = await getMyReviews();
      if (res && res.success) {
        setData({
          stats: res.stats || {
            totalProjects: 0,
            totalLikes: 0,
            totalGivenReviews: 0,
            totalReceivedReviews: 0,
          },
          projectLikes: res.projectLikes || [],
          receivedReviews: res.receivedReviews || [],
          givenReviews: res.givenReviews || [],
        });
        setError(null);
      } else {
        setError("Failed to load review data.");
      }
    } catch {
      setError("Failed to load reviews. Please try again.");
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      await fetchDashboardData();
      setLoading(false);
    };
    loadData();
  }, [fetchDashboardData]);

  const handleRetry = async () => {
    setRetrying(true);
    await fetchDashboardData();
    setRetrying(false);
  };

  const handleReviewRead = async (reviewId) => {
    setData((prev) => ({
      ...prev,
      receivedReviews: prev.receivedReviews.map((r) =>
        r._id === reviewId ? { ...r, isRead: true } : r
      ),
    }));
    try {
      const res = await markReviewAsReadApi(reviewId);
      if (!res?.success) {
        setData((prev) => ({
          ...prev,
          receivedReviews: prev.receivedReviews.map((r) =>
            r._id === reviewId ? { ...r, isRead: false } : r
          ),
        }));
      }
    } catch {
      setData((prev) => ({
        ...prev,
        receivedReviews: prev.receivedReviews.map((r) =>
          r._id === reviewId ? { ...r, isRead: false } : r
        ),
      }));
    }
  };

  const visibleReviews = useMemo(() => {
    if (activeTab === "given") return data.givenReviews;
    if (activeTab === "positive") {
      return data.receivedReviews.filter((r) => (r.rating || 0) >= 4);
    }
    if (activeTab === "constructive") {
      return data.receivedReviews.filter((r) => (r.rating || 0) < 4);
    }
    return data.receivedReviews;
  }, [activeTab, data.receivedReviews, data.givenReviews]);

  const topProjects = useMemo(() => {
    return [...(data.projectLikes || [])]
      .sort((a, b) => (b.likesCount || 0) - (a.likesCount || 0))
      .slice(0, 5);
  }, [data.projectLikes]);

  const tabs = [
    { key: "all", label: "All" },
    { key: "positive", label: "Positive" },
    { key: "constructive", label: "Constructive" },
    { key: "given", label: "Given" },
  ];

  const statCards = [
    {
      label: "Received",
      value: data.stats.totalReceivedReviews ?? 0,
      icon: Star,
      iconStyle: "bg-star/15 text-star",
    },
    {
      label: "Given",
      value: data.stats.totalGivenReviews ?? 0,
      icon: MessageSquare,
      iconStyle: "bg-accent-soft text-accent",
    },
    {
      label: "Likes",
      value: data.stats.totalLikes ?? 0,
      icon: Heart,
      iconStyle: "bg-like/10 text-like",
    },
    {
      label: "Projects",
      value: data.stats.totalProjects ?? 0,
      icon: FolderGit2,
      iconStyle: "bg-info/15 text-info",
    },
  ];

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased">
      <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-9 space-y-4">
              <div className="bg-surface border border-line rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <SkeletonBox className="h-5 w-36" />
                    <SkeletonBox className="h-3 w-56" />
                  </div>
                  <div className="flex gap-2">
                    {[...Array(4)].map((_, i) => (
                      <SkeletonBox key={i} className="h-8 w-20" rounded="rounded-lg" />
                    ))}
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-surface border border-line rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row gap-4">
                    <div className="md:w-52 shrink-0 flex items-start gap-3">
                      <SkeletonBox className="w-10 h-10 shrink-0" rounded="rounded-full" />
                      <div className="space-y-1.5 flex-1">
                        <SkeletonBox className="h-3.5 w-24" />
                        <SkeletonBox className="h-3 w-16" />
                      </div>
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <SkeletonBox className="h-4 w-40" />
                        <SkeletonBox className="h-4 w-20" />
                      </div>
                      <SkeletonBox className="h-3.5 w-full" />
                      <SkeletonBox className="h-3.5 w-4/5" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-3 space-y-4">
              <div className="bg-surface border border-line rounded-2xl p-4 grid grid-cols-2 gap-2.5">
                {[...Array(4)].map((_, i) => (
                  <SkeletonBox key={i} className="h-16" rounded="rounded-xl" />
                ))}
              </div>
              <div className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <SkeletonBox className="h-4 w-28" />
                {[...Array(4)].map((_, i) => (
                  <SkeletonBox key={i} className="h-9 w-full" rounded="rounded-xl" />
                ))}
              </div>
            </div>
          </div>
        ) : error ? (
          <div className="py-20 text-center">
            <div className="w-12 h-12 bg-danger/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6 text-danger" strokeWidth={1.75} />
            </div>
            <h2 className="text-base font-semibold text-ink mb-1">
              Something went wrong
            </h2>
            <p className="text-xs text-muted mb-5">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              disabled={retrying}
              className="px-4 py-2 bg-accent text-accent-ink text-xs font-medium rounded-xl hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {retrying ? "Retrying..." : "Try Again"}
            </button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
          >
            {/* Main Column */}
            <div className="lg:col-span-9 space-y-4">
              {/* Header */}
              <header className="bg-surface border border-line rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h1 className="text-xl font-semibold text-ink tracking-tight">
                      Reviews Received
                    </h1>
                    <span className="px-2 py-0.5 rounded-md bg-accent-soft text-accent text-xs font-semibold tabular-nums">
                      {data.receivedReviews.length}
                    </span>
                  </div>
                  <p className="text-xs text-muted mt-1">
                    See what others are saying about your work. Great feedback helps you grow.
                  </p>
                </div>

                <div
                  className="flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0"
                  role="tablist"
                  aria-label="Review filters"
                >
                  {tabs.map((tab) => {
                    const isActive = activeTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveTab(tab.key)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          isActive
                            ? "bg-accent text-accent-ink"
                            : "bg-surface-2 text-muted hover:text-ink"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </header>

              {/* Reviews Feed */}
              {visibleReviews.length === 0 ? (
                <div className="bg-surface border border-line rounded-2xl p-10 text-center space-y-2.5">
                  <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center mx-auto">
                    <MessageSquare className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <h2 className="text-sm font-semibold text-ink">
                    {activeTab === "given"
                      ? "No reviews given yet"
                      : "No reviews in this view"}
                  </h2>
                  <p className="text-xs text-muted max-w-sm mx-auto">
                    {activeTab === "given"
                      ? "Explore community projects and leave constructive reviews for fellow developers."
                      : "Share your projects with the community to start receiving peer reviews."}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {visibleReviews.map((rev, idx) => {
                    const isGivenTab = activeTab === "given";
                    const reviewerName = isGivenTab
                      ? "You"
                      : rev.user?.name || "Community Member";
                    const reviewerHandle = !isGivenTab && rev.user?.username
                      ? `@${rev.user.username}`
                      : isGivenTab
                        ? "Feedback Given"
                        : "Reviewer";
                    const initials = reviewerName.substring(0, 2).toUpperCase();
                    const isPositive = (rev.rating || 0) >= 4;
                    const isUnread = !isGivenTab && !rev.isRead;

                    return (
                      <article
                        key={rev._id || idx}
                        role={rev.project?._id ? "link" : undefined}
                        tabIndex={rev.project?._id ? 0 : undefined}
                        onClick={async () => {
                          if (isUnread) await handleReviewRead(rev._id);
                          if (rev.project?._id) router.push(`/projects/${rev.project._id}`);
                        }}
                        onKeyDown={async (e) => {
                          if (rev.project?._id && (e.key === "Enter" || e.key === " ")) {
                            e.preventDefault();
                            if (isUnread) await handleReviewRead(rev._id);
                            router.push(`/projects/${rev.project._id}`);
                          }
                        }}
                        className={`relative bg-surface border rounded-2xl p-4 sm:p-5 transition-colors group ${
                          rev.project?._id
                            ? "cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                            : ""
                        } ${
                          isUnread
                            ? "border-accent/30 border-l-2 border-l-accent bg-accent-soft/20"
                            : "border-line hover:border-accent/35"
                        }`}
                      >
                        <div className="flex flex-col md:flex-row md:items-start gap-4">
                          {/* Left Author Column */}
                          <div className="md:w-52 shrink-0 flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-accent-soft border border-line text-accent text-xs font-semibold flex items-center justify-center shrink-0 overflow-hidden">
                              {!isGivenTab && rev.user?.profileImage ? (
                                <img
                                  src={rev.user.profileImage}
                                  alt={reviewerName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                initials
                              )}
                            </div>

                            <div className="min-w-0 space-y-1">
                              <p className="text-xs font-semibold text-ink truncate">
                                {reviewerName}
                              </p>
                              <p className="text-[11px] text-muted truncate">
                                {reviewerHandle}
                              </p>
                              {rev.project?.title && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-accent-soft text-accent text-[11px] font-medium max-w-full truncate">
                                  <span className="truncate">{rev.project.title}</span>
                                  <ExternalLink className="w-3 h-3 shrink-0" strokeWidth={1.75} />
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Right Review Body */}
                          <div className="flex-1 min-w-0 space-y-2.5">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex items-center gap-2">
                                <div className="flex items-center gap-0.5">
                                  {[...Array(5)].map((_, sIdx) => (
                                    <Star
                                      key={sIdx}
                                      className={`w-3.5 h-3.5 ${
                                        sIdx < (rev.rating || 0)
                                          ? "text-star fill-star"
                                          : "text-line"
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="text-xs font-semibold text-ink tabular-nums">
                                  {(rev.rating ?? 0).toFixed(1)}
                                </span>
                                {rev.createdAt && (
                                  <span className="text-[11px] text-muted">
                                    · {formatRelativeDate(rev.createdAt)}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                {isUnread && (
                                  <span className="w-2 h-2 rounded-full bg-accent" />
                                )}
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                                    isPositive
                                      ? "bg-accent-soft text-accent"
                                      : "bg-info/15 text-info"
                                  }`}
                                >
                                  {isPositive ? "Positive" : "Constructive"}
                                </span>
                              </div>
                            </div>

                            <p className="text-[13px] text-ink/90 leading-relaxed">
                              {rev.review}
                            </p>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Rail */}
            <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-6">
              {/* Review Stats */}
              <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-ink">Review Stats</h2>
                  <button
                    type="button"
                    onClick={() => router.push("/projects/my")}
                    className="text-xs font-medium text-accent hover:underline cursor-pointer"
                  >
                    Projects
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {statCards.map((st) => {
                    const Icon = st.icon;
                    return (
                      <div
                        key={st.label}
                        className="p-3 rounded-xl bg-page border border-line flex items-center gap-2.5"
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${st.iconStyle}`}
                        >
                          <Icon className="w-4 h-4" strokeWidth={1.75} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-ink tabular-nums leading-tight">
                            {st.value}
                          </p>
                          <p className="text-[10px] text-muted truncate">{st.label}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Top Engaged Projects */}
              <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-accent" strokeWidth={1.75} />
                    <h2 className="text-sm font-semibold text-ink">Top Projects</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push("/projects/my")}
                    className="text-xs font-medium text-accent hover:underline cursor-pointer"
                  >
                    View All
                  </button>
                </div>

                {topProjects.length === 0 ? (
                  <p className="text-xs text-muted">No project engagement data yet.</p>
                ) : (
                  <div className="space-y-2">
                    {topProjects.map((proj, idx) => (
                      <div
                        key={proj._id || idx}
                        onClick={() => proj._id && router.push(`/projects/${proj._id}`)}
                        role={proj._id ? "button" : undefined}
                        tabIndex={proj._id ? 0 : undefined}
                        onKeyDown={(e) => {
                          if (proj._id && (e.key === "Enter" || e.key === " ")) {
                            e.preventDefault();
                            router.push(`/projects/${proj._id}`);
                          }
                        }}
                        className="flex items-center justify-between gap-2 p-2 rounded-xl hover:bg-surface-2 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-5 h-5 rounded-md bg-surface-2 text-[11px] font-medium text-muted flex items-center justify-center shrink-0 tabular-nums">
                            {idx + 1}
                          </span>
                          <span className="text-xs font-medium text-ink truncate">
                            {proj.title || "Untitled"}
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs text-like font-medium tabular-nums shrink-0">
                          <Heart className="w-3 h-3 fill-current" />
                          {proj.likesCount ?? 0}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Quote Card */}
              <section className="bg-accent-soft border border-accent/20 rounded-2xl p-4 space-y-1.5">
                <p className="text-xs font-semibold text-ink">
                  Great code gets great feedback
                </p>
                <p className="text-xs text-muted leading-relaxed">
                  Keep building, keep reviewing, and level up together.
                </p>
              </section>

              {/* Quick Actions */}
              <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <h2 className="text-sm font-semibold text-ink">Quick Actions</h2>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => router.push("/projects/my")}
                    className="p-2.5 rounded-xl bg-page border border-line text-center hover:border-accent/40 transition-colors cursor-pointer space-y-1"
                  >
                    <FolderGit2 className="w-4 h-4 text-accent mx-auto" strokeWidth={1.75} />
                    <p className="text-[10px] font-medium text-ink">Projects</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push("/projects/explore")}
                    className="p-2.5 rounded-xl bg-page border border-line text-center hover:border-accent/40 transition-colors cursor-pointer space-y-1"
                  >
                    <Compass className="w-4 h-4 text-accent mx-auto" strokeWidth={1.75} />
                    <p className="text-[10px] font-medium text-ink">Explore</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push("/settings")}
                    className="p-2.5 rounded-xl bg-page border border-line text-center hover:border-accent/40 transition-colors cursor-pointer space-y-1"
                  >
                    <Settings className="w-4 h-4 text-accent mx-auto" strokeWidth={1.75} />
                    <p className="text-[10px] font-medium text-ink">Settings</p>
                  </button>
                </div>
              </section>
            </aside>
          </motion.div>
        )}
      </div>
    </div>
  );
}
