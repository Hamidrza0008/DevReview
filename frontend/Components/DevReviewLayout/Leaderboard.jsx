"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Trophy,
  Crown,
  Medal,
  TrendingUp,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Users2,
  FolderGit2,
  MessageSquare,
  Heart,
  ArrowRight,
  Plus,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getLeaderboard, getMyRanking } from "@/services/leaderboardApi";
import { getStats } from "@/services/statsApi";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

const LIMIT = 20;

function getAvatarUrl(profileImage, name) {
  if (profileImage) return profileImage;
  const encoded = encodeURIComponent(name || "U");
  return `https://ui-avatars.com/api/?name=${encoded}&background=0D7A82&color=fff&bold=true&size=128`;
}

function RankBadge({ rank }) {
  if (rank === 1) {
    return (
      <span className="w-7 h-7 rounded-full bg-star/15 text-star inline-flex items-center justify-center">
        <Crown className="w-3.5 h-3.5 fill-current" strokeWidth={1.75} />
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="w-7 h-7 rounded-full bg-surface-2 text-ink inline-flex items-center justify-center">
        <Medal className="w-3.5 h-3.5" strokeWidth={1.75} />
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="w-7 h-7 rounded-full bg-star/10 text-star/80 inline-flex items-center justify-center">
        <Medal className="w-3.5 h-3.5" strokeWidth={1.75} />
      </span>
    );
  }
  return (
    <span className="w-7 text-center text-xs font-semibold text-muted tabular-nums inline-block">
      {rank}
    </span>
  );
}

export default function Leaderboard() {
  const router = useRouter();
  const { user } = useAuth();

  const [leaderboardData, setLeaderboardData] = useState([]);
  const [myRanking, setMyRanking] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myRankingLoading, setMyRankingLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [sortTab, setSortTab] = useState("overall");
  const latestRequestRef = useRef(0);

  const fetchLeaderboard = useCallback(async (pageNum = 1) => {
    const reqId = ++latestRequestRef.current;
    try {
      setLoading(true);
      setError(null);
      const res = await getLeaderboard(pageNum, LIMIT);
      if (reqId !== latestRequestRef.current) return;
      if (res?.success && res.data) {
        setLeaderboardData(res.data);
        setPagination(res.pagination || null);
      } else {
        setError(res?.message || "Failed to load leaderboard");
      }
    } catch {
      if (reqId === latestRequestRef.current) {
        setError("Failed to load leaderboard");
      }
    } finally {
      if (reqId === latestRequestRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      fetchLeaderboard(page);
    }, 0);
    return () => clearTimeout(id);
  }, [page, fetchLeaderboard]);

  useEffect(() => {
    getStats()
      .then((res) => {
        if (res?.success) setStats(res);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!user) {
      const id = setTimeout(() => {
        if (!cancelled) setMyRankingLoading(false);
      }, 0);
      return () => {
        cancelled = true;
        clearTimeout(id);
      };
    }
    const id = setTimeout(() => {
      if (cancelled) return;
      setMyRankingLoading(true);
      getMyRanking()
        .then((res) => {
          if (!cancelled && res?.success && res.data) {
            setMyRanking(res.data);
          }
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setMyRankingLoading(false);
        });
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [user]);

  const sortedRows = useMemo(() => {
    if (sortTab === "projects") {
      return [...leaderboardData].sort(
        (a, b) => (b.projectPoints ?? 0) - (a.projectPoints ?? 0)
      );
    }
    if (sortTab === "reviews") {
      return [...leaderboardData].sort(
        (a, b) => (b.reviewPoints ?? 0) - (a.reviewPoints ?? 0)
      );
    }
    if (sortTab === "likes") {
      return [...leaderboardData].sort(
        (a, b) => (b.likePoints ?? 0) - (a.likePoints ?? 0)
      );
    }
    return leaderboardData;
  }, [leaderboardData, sortTab]);

  const tabs = [
    { key: "overall", label: "Overall" },
    { key: "projects", label: "Most Projects" },
    { key: "reviews", label: "Most Reviews" },
    { key: "likes", label: "Most Liked" },
  ];

  const communityStatCards = [
    {
      label: "Total Users",
      value: stats?.developers ?? stats?.totalUsers ?? leaderboardData.length,
      icon: Users2,
      style: "bg-accent-soft text-accent",
    },
    {
      label: "Projects",
      value: stats?.projects ?? stats?.totalProjects ?? 0,
      icon: FolderGit2,
      style: "bg-info/15 text-info",
    },
    {
      label: "Reviews",
      value: stats?.reviews ?? stats?.totalReviews ?? 0,
      icon: MessageSquare,
      style: "bg-star/15 text-star",
    },
    {
      label: "Likes",
      value: stats?.likes ?? stats?.totalLikes ?? 0,
      icon: Heart,
      style: "bg-like/10 text-like",
    },
  ];

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased">
      <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-9 space-y-4">
              <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6 min-h-[168px] flex flex-col justify-center space-y-3">
                <SkeletonBox className="h-5 w-28" rounded="rounded-lg" />
                <SkeletonBox className="h-7 w-48" />
                <SkeletonBox className="h-4 w-80 max-w-full" />
              </div>
              <div className="bg-surface border border-line rounded-2xl p-3 flex items-center justify-between gap-3">
                <div className="flex gap-2">
                  {[...Array(4)].map((_, i) => (
                    <SkeletonBox key={i} className="h-8 w-20" rounded="rounded-lg" />
                  ))}
                </div>
                <SkeletonBox className="h-4 w-20" />
              </div>
              <div className="bg-surface border border-line rounded-2xl overflow-hidden divide-y divide-line">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="grid grid-cols-12 items-center px-4 py-3 gap-3">
                    <div className="col-span-2 sm:col-span-1 flex justify-center">
                      <SkeletonBox className="w-7 h-7" rounded="rounded-full" />
                    </div>
                    <div className="col-span-6 sm:col-span-5 flex items-center gap-3">
                      <SkeletonBox className="w-9 h-9 shrink-0" rounded="rounded-full" />
                      <div className="space-y-1.5 flex-1">
                        <SkeletonBox className="h-3.5 w-28" />
                        <SkeletonBox className="h-2.5 w-20" />
                      </div>
                    </div>
                    <div className="hidden sm:flex sm:col-span-2 justify-center">
                      <SkeletonBox className="h-4 w-14" />
                    </div>
                    <div className="hidden md:flex md:col-span-2 justify-center">
                      <SkeletonBox className="h-3.5 w-16" />
                    </div>
                    <div className="col-span-4 sm:col-span-2 flex justify-end">
                      <SkeletonBox className="h-7 w-16" rounded="rounded-lg" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-3 space-y-4">
              <div className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <SkeletonBox className="h-4 w-28" />
                <div className="flex items-center gap-3">
                  <SkeletonBox className="w-11 h-11" rounded="rounded-xl" />
                  <div className="space-y-1.5 flex-1">
                    <SkeletonBox className="h-5 w-20" />
                    <SkeletonBox className="h-3 w-24" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <SkeletonBox className="h-14" rounded="rounded-xl" />
                  <SkeletonBox className="h-14" rounded="rounded-xl" />
                </div>
              </div>
              <div className="bg-surface border border-line rounded-2xl p-4 grid grid-cols-2 gap-2.5">
                {[...Array(4)].map((_, i) => (
                  <SkeletonBox key={i} className="h-16" rounded="rounded-xl" />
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
              Unable to load leaderboard
            </h2>
            <p className="text-xs text-muted mb-5 max-w-sm mx-auto">{error}</p>
            <button
              type="button"
              onClick={() => fetchLeaderboard(page)}
              className="px-4 py-2 bg-accent text-accent-ink text-xs font-medium rounded-xl hover:opacity-90 cursor-pointer"
            >
              Try Again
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
              {/* Hero Banner */}
              <section className="relative rounded-2xl overflow-hidden border border-line bg-surface min-h-[168px] flex items-center">
                <div className="absolute inset-0 pointer-events-none select-none">
                  <Image
                    src="/assets/dashboard/light/hero-banner.jpg"
                    alt=""
                    fill
                    priority
                    quality={95}
                    sizes="(max-width: 1280px) 100vw, 1100px"
                    className="object-cover object-[right_64%] dark:hidden"
                  />
                  <Image
                    src="/assets/dashboard/dark/hero-banner.jpg"
                    alt=""
                    fill
                    priority
                    quality={95}
                    sizes="(max-width: 1280px) 100vw, 1100px"
                    className="object-cover object-[right_64%] hidden dark:block"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-surface from-15% via-surface/70 via-35% to-transparent to-55% dark:from-surface dark:from-15% dark:via-surface/70 dark:via-35% dark:to-transparent dark:to-55%" />
                </div>

                <div className="relative z-10 p-5 sm:p-6 md:p-7 flex items-center justify-between gap-6 w-full">
                  <div className="space-y-2.5 max-w-lg">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-accent-soft text-accent text-xs font-medium">
                      <Trophy className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Leaderboards</span>
                    </span>
                    <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-ink leading-tight">
                      Top Developers
                    </h1>
                    <p className="text-sm text-muted leading-relaxed">
                      Recognizing the most active and impactful builders in our community. Build, contribute, and climb the ranks.
                    </p>
                  </div>

                  <blockquote className="hidden xl:block max-w-[200px] text-xs text-ink/80 dark:text-white/85 leading-relaxed mr-36">
                    &ldquo;Great developers lift each other up.&rdquo;
                    <footer className="mt-1 text-[11px] font-medium text-muted">
                      DevReview
                    </footer>
                  </blockquote>
                </div>
              </section>

              {/* Sort Tabs */}
              <div className="bg-surface border border-line rounded-2xl p-3 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  {tabs.map((tab) => {
                    const isActive = sortTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setSortTab(tab.key)}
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

                {pagination && (
                  <span className="text-xs text-muted tabular-nums pr-1">
                    Page {pagination.page || page} of {pagination.totalPages ?? pagination.pages ?? 1}
                  </span>
                )}
              </div>

              {/* Leaderboard Table */}
              {sortedRows.length === 0 ? (
                <div className="bg-surface border border-line rounded-2xl p-12 text-center space-y-2.5">
                  <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center mx-auto">
                    <Trophy className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <h2 className="text-sm font-semibold text-ink">No rankings yet</h2>
                  <p className="text-xs text-muted max-w-sm mx-auto">
                    Create projects, review peers, and engage with the community to appear on the leaderboard.
                  </p>
                </div>
              ) : (
                <section className="bg-surface border border-line rounded-2xl overflow-hidden">
                  {/* Table Header */}
                  <div className="grid grid-cols-12 items-center px-4 py-2.5 border-b border-line bg-page/60 text-[11px] font-medium text-muted">
                    <div className="col-span-2 sm:col-span-1 text-center">#</div>
                    <div className="col-span-6 sm:col-span-5">Developer</div>
                    <div className="hidden sm:block sm:col-span-2 text-center">Score</div>
                    <div className="hidden md:block md:col-span-2 text-center">Projects / Reviews</div>
                    <div className="col-span-4 sm:col-span-2 text-right">Profile</div>
                  </div>

                  {/* Rows */}
                  <div className="divide-y divide-line">
                    {sortedRows.map((dev, idx) => {
                      const displayRank = sortTab === "overall" ? dev.rank : idx + 1;
                      const userName = dev.user?.name || "Developer";
                      const username = dev.user?.username || "";
                      const isTopThree = displayRank <= 3;

                      return (
                        <div
                          key={dev._id || dev.user?._id || idx}
                          onClick={() => username && router.push(`/users/${username}`)}
                          role={username ? "button" : undefined}
                          tabIndex={username ? 0 : undefined}
                          onKeyDown={(e) => {
                            if (username && (e.key === "Enter" || e.key === " ")) {
                              e.preventDefault();
                              router.push(`/users/${username}`);
                            }
                          }}
                          className={`grid grid-cols-12 items-center px-4 py-3 transition-colors ${
                            username ? "cursor-pointer hover:bg-surface-2" : ""
                          } ${isTopThree ? "bg-accent-soft/20" : ""}`}
                        >
                          <div className="col-span-2 sm:col-span-1 flex justify-center">
                            <RankBadge rank={displayRank} />
                          </div>

                          <div className="col-span-6 sm:col-span-5 flex items-center gap-3 min-w-0">
                            <Image
                              src={getAvatarUrl(dev.user?.profileImage, userName)}
                              alt={userName}
                              width={36}
                              height={36}
                              className="w-9 h-9 rounded-full object-cover ring-1 ring-line shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-ink truncate">
                                {userName}
                              </p>
                              <div className="flex items-center gap-1.5 min-w-0">
                                {username && (
                                  <p className="text-[11px] text-muted truncate">
                                    @{username}
                                  </p>
                                )}
                                <span className="sm:hidden text-[11px] font-semibold text-accent tabular-nums shrink-0">
                                  {username ? `· ${dev.score ?? 0} pts` : `${dev.score ?? 0} pts`}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="hidden sm:block sm:col-span-2 text-center">
                            <span className="text-xs font-semibold text-accent tabular-nums">
                              {dev.score ?? 0} pts
                            </span>
                          </div>

                          <div className="hidden md:block md:col-span-2 text-center text-xs text-muted tabular-nums">
                            {dev.projectPoints ?? 0} / {dev.reviewPoints ?? 0}
                          </div>

                          <div className="col-span-4 sm:col-span-2 flex justify-end">
                            {username && (
                              <span className="px-2.5 py-1 rounded-lg border border-line bg-page text-[11px] font-medium text-ink">
                                View
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Pagination */}
              {pagination && (pagination.totalPages ?? pagination.pages ?? 0) > 1 && (
                <div className="flex items-center justify-between bg-surface border border-line rounded-2xl px-4 py-3">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-line bg-page text-xs font-medium text-ink disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>
                  <span className="text-xs text-muted tabular-nums">
                    Page {page} of {Math.max(1, pagination.totalPages ?? pagination.pages ?? 1)}
                  </span>
                  <button
                    type="button"
                    disabled={page >= (pagination.totalPages ?? pagination.pages)}
                    onClick={() => setPage((p) => p + 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-line bg-page text-xs font-medium text-ink disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Bottom Banner */}
              <div className="bg-surface border border-line rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-muted">
                  Top contributors are featured across DevReview. Connect with builders and grow together.
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/users/explore")}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                >
                  <span>Explore Developers</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* Right Rail */}
            <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-6">
              {/* Your Ranking */}
              <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-accent" strokeWidth={1.75} />
                  <h2 className="text-sm font-semibold text-ink">Your Ranking</h2>
                </div>

                {myRankingLoading ? (
                  <SkeletonBox className="h-28 w-full rounded-xl" />
                ) : myRanking ? (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent font-semibold text-base flex items-center justify-center tabular-nums shrink-0">
                        #{myRanking.rank}
                      </div>
                      <div>
                        <p className="text-lg font-semibold text-ink tabular-nums leading-tight">
                          {myRanking.score} <span className="text-xs font-normal text-muted">pts</span>
                        </p>
                        <p className="text-[11px] text-muted">Current standing</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-page border border-line p-2.5">
                        <p className="text-[10px] text-muted">Projects</p>
                        <p className="text-xs font-semibold text-ink tabular-nums mt-0.5">
                          {myRanking.projectPoints ?? 0}
                        </p>
                      </div>
                      <div className="rounded-xl bg-page border border-line p-2.5">
                        <p className="text-[10px] text-muted">Reviews</p>
                        <p className="text-xs font-semibold text-ink tabular-nums mt-0.5">
                          {myRanking.reviewPoints ?? 0}
                        </p>
                      </div>
                      <div className="rounded-xl bg-page border border-line p-2.5">
                        <p className="text-[10px] text-muted">Likes</p>
                        <p className="text-xs font-semibold text-ink tabular-nums mt-0.5">
                          {myRanking.likePoints ?? 0}
                        </p>
                      </div>
                      <div className="rounded-xl bg-page border border-line p-2.5">
                        <p className="text-[10px] text-muted">Followers</p>
                        <p className="text-xs font-semibold text-ink tabular-nums mt-0.5">
                          {myRanking.followerPoints ?? 0}
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-muted leading-relaxed">
                    Publish a project or leave peer reviews to earn your first leaderboard rank.
                  </p>
                )}
              </section>

              {/* Community Stats */}
              <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-ink">Community Stats</h2>
                  <button
                    type="button"
                    onClick={() => router.push("/community")}
                    className="text-xs font-medium text-accent hover:underline cursor-pointer"
                  >
                    Community
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {communityStatCards.map((st) => {
                    const Icon = st.icon;
                    return (
                      <div
                        key={st.label}
                        className="p-2.5 rounded-xl bg-page border border-line flex items-center gap-2"
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${st.style}`}
                        >
                          <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-ink tabular-nums leading-tight">
                            {Number(st.value).toLocaleString()}
                          </p>
                          <p className="text-[10px] text-muted truncate">{st.label}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Climb the Ranks CTA */}
              <section className="bg-accent-soft border border-accent/20 rounded-2xl p-4 space-y-3">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-ink">Climb the Ranks</h3>
                  <p className="text-xs text-muted leading-relaxed">
                    Share new projects and review community builds to boost your score.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => router.push("/projects/create")}
                  className="w-full h-9 rounded-xl bg-accent text-accent-ink text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>New Project</span>
                </button>
              </section>
            </aside>
          </motion.div>
        )}
      </div>
    </div>
  );
}
