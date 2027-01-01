"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  MessageSquare,
  Compass,
  Users,
  LifeBuoy,
  Heart,
  FolderOpen,
  MessageCircle,
  AlertCircle,
  Flame,
  Trophy,
  Crown,
  Search,
  ArrowRight,
  Rocket,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getStats } from "@/services/statsApi";
import { getExploreProjects } from "@/services/getExploreProjectsApi";
import { getLeaderboard } from "@/services/leaderboardApi";
import { getProjectLikesCount, getProjectReviewsCount } from "@/utils/projectCounts";
import SupportModal from "./SupportModal";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

function formatRelativeTime(dateInput) {
  if (!dateInput) return "";
  const diffMs = Date.now() - new Date(dateInput).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateInput).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function Community() {
  const router = useRouter();
  const { user } = useAuth();

  const [supportOpen, setSupportOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [projects, setProjects] = useState([]);
  const [contributors, setContributors] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState(null);

  const loadCommunityData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsRes, projectsRes, leaderboardRes] = await Promise.allSettled([
        getStats(),
        getExploreProjects({ limit: 10 }),
        getLeaderboard(1, 5),
      ]);

      const statsOk = statsRes.status === "fulfilled" && statsRes.value?.success;
      const projectsOk = projectsRes.status === "fulfilled" && projectsRes.value?.projects;
      const leaderboardOk = leaderboardRes.status === "fulfilled" && leaderboardRes.value?.success;

      if (statsOk) {
        setStats({
          developers: statsRes.value.developers ?? 0,
          projects: statsRes.value.projects ?? 0,
          reviews: statsRes.value.reviews ?? 0,
          likes: statsRes.value.likes ?? 0,
        });
      }

      if (projectsOk) {
        setProjects(projectsRes.value.projects);
      }

      if (leaderboardOk) {
        setContributors(leaderboardRes.value.data || []);
      }

      if (!statsOk && !projectsOk && !leaderboardOk) {
        setError("Failed to load community data.");
      }
    } catch {
      setError("Failed to load community data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      loadCommunityData();
    }, 0);
    return () => clearTimeout(id);
  }, [loadCommunityData]);

  const trendingTopics = useMemo(() => {
    const counts = new Map();
    for (const p of projects) {
      for (const raw of p.techStack || []) {
        const t = String(raw).trim();
        if (!t) continue;
        counts.set(t, (counts.get(t) || 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return projects.filter((p) => {
      if (
        selectedTopic !== "All" &&
        !p.techStack?.some((t) => t.toLowerCase() === selectedTopic.toLowerCase())
      ) {
        return false;
      }
      if (q) {
        return (
          p.title?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.owner?.name?.toLowerCase().includes(q) ||
          p.techStack?.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [projects, selectedTopic, searchQuery]);

  const statItems = [
    {
      label: "Developers",
      value: stats?.developers ?? 0,
      icon: Users,
      style: "bg-accent-soft text-accent",
    },
    {
      label: "Projects",
      value: stats?.projects ?? 0,
      icon: FolderOpen,
      style: "bg-info/15 text-info",
    },
    {
      label: "Reviews",
      value: stats?.reviews ?? 0,
      icon: MessageCircle,
      style: "bg-star/15 text-star",
    },
    {
      label: "Likes",
      value: stats?.likes ?? 0,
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
              <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6 min-h-[176px] flex items-center justify-between gap-4">
                <div className="flex items-start gap-4 max-w-lg w-full">
                  <SkeletonBox className="w-12 h-12 shrink-0" rounded="rounded-2xl" />
                  <div className="space-y-2 flex-1">
                    <SkeletonBox className="h-6 w-48" />
                    <SkeletonBox className="h-4 w-72 max-w-full" />
                  </div>
                </div>
                <SkeletonBox className="h-9 w-28 shrink-0" rounded="rounded-xl" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-surface border border-line rounded-xl p-3.5 flex items-center gap-3">
                    <SkeletonBox className="w-9 h-9 shrink-0" rounded="rounded-xl" />
                    <div className="space-y-1.5 flex-1">
                      <SkeletonBox className="h-4 w-12" />
                      <SkeletonBox className="h-3 w-16" />
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-surface border border-line rounded-2xl p-4 flex flex-col sm:flex-row gap-4">
                    <SkeletonBox className="w-full sm:w-44 aspect-video shrink-0" rounded="rounded-xl" />
                    <div className="flex-1 space-y-2.5">
                      <SkeletonBox className="h-4 w-2/3" />
                      <SkeletonBox className="h-3 w-full" />
                      <SkeletonBox className="h-3 w-4/5" />
                      <div className="flex gap-1.5 pt-1">
                        <SkeletonBox className="h-5 w-14" rounded="rounded-md" />
                        <SkeletonBox className="h-5 w-16" rounded="rounded-md" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-3 space-y-4">
              <div className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <SkeletonBox className="h-4 w-32" />
                <div className="flex flex-wrap gap-1.5">
                  {[...Array(6)].map((_, i) => (
                    <SkeletonBox key={i} className="h-6 w-16" rounded="rounded-lg" />
                  ))}
                </div>
              </div>
              <div className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <SkeletonBox className="h-4 w-28" />
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <SkeletonBox className="w-8 h-8 shrink-0" rounded="rounded-full" />
                    <SkeletonBox className="h-3.5 flex-1" />
                  </div>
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
              onClick={loadCommunityData}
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
              <section className="relative rounded-2xl overflow-hidden border border-line bg-surface min-h-[176px] flex items-center">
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

                <div className="relative z-10 p-5 sm:p-6 md:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
                  <div className="flex items-start gap-4 max-w-lg">
                    <div className="w-12 h-12 rounded-2xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
                      <MessageCircle className="w-6 h-6" strokeWidth={1.75} />
                    </div>
                    <div className="space-y-1">
                      <h1 className="text-2xl sm:text-[26px] font-semibold tracking-tight text-ink leading-tight">
                        DevReview Community
                      </h1>
                      <p className="text-xs font-medium text-accent">
                        Connect · Share · Learn · Grow
                      </p>
                      <p className="text-xs sm:text-sm text-muted leading-relaxed">
                        A place for developers to showcase projects, exchange honest reviews, and grow together.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => router.push("/users/explore")}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-ink text-page dark:bg-accent dark:text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer shrink-0 self-start sm:self-center"
                  >
                    <span>Explore Developers</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                </div>
              </section>

              {/* 4 Live Platform Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {statItems.map((st) => {
                  const Icon = st.icon;
                  return (
                    <div
                      key={st.label}
                      className="bg-surface border border-line rounded-xl p-4 flex items-center gap-3"
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${st.style}`}
                      >
                        <Icon className="w-4 h-4" strokeWidth={1.75} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-lg font-semibold text-ink tabular-nums leading-tight">
                          {Number(st.value).toLocaleString()}
                        </p>
                        <p className="text-xs text-muted">{st.label}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Filter & Search Bar */}
              <div className="bg-surface border border-line rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() => setSelectedTopic("All")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      selectedTopic === "All"
                        ? "bg-accent text-accent-ink"
                        : "bg-surface-2 text-muted hover:text-ink"
                    }`}
                  >
                    All Showcase
                  </button>
                  {trendingTopics.map((topic) => {
                    const isActive =
                      selectedTopic.toLowerCase() === topic.name.toLowerCase();
                    return (
                      <button
                        key={topic.name}
                        type="button"
                        onClick={() =>
                          setSelectedTopic(isActive ? "All" : topic.name)
                        }
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          isActive
                            ? "bg-accent text-accent-ink"
                            : "bg-surface-2 text-muted hover:text-ink"
                        }`}
                      >
                        {topic.name}
                      </button>
                    );
                  })}
                </div>

                <div className="relative sm:w-64">
                  <Search
                    className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.75}
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search community"
                    aria-label="Search community"
                    className="w-full h-9 pl-8 pr-3 rounded-xl bg-page border border-line text-base sm:text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors"
                  />
                </div>
              </div>

              {/* Community Showcase Feed */}
              {filteredProjects.length === 0 ? (
                <div className="bg-surface border border-line rounded-2xl p-10 text-center space-y-2">
                  <Compass className="w-6 h-6 text-muted mx-auto" strokeWidth={1.5} />
                  <p className="text-sm font-semibold text-ink">
                    No matching community posts
                  </p>
                  <p className="text-xs text-muted">
                    Try clearing your search or topic filter.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredProjects.map((project) => {
                    const ownerName = project.owner?.name || "Developer";
                    const ownerUsername = project.owner?.username;
                    const avatar =
                      project.owner?.profileImage ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        ownerName
                      )}&background=0D7A82&color=fff`;

                    return (
                      <article
                        key={project._id}
                        onClick={() => router.push(`/projects/${project._id}`)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            router.push(`/projects/${project._id}`);
                          }
                        }}
                        className="bg-surface border border-line rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer group hover:border-accent/45 transition-colors"
                      >
                        <div className="flex-1 min-w-0 space-y-2">
                          <div className="flex items-center gap-2.5">
                            <Image
                              src={avatar}
                              alt={ownerName}
                              width={32}
                              height={32}
                              className="w-8 h-8 rounded-full object-cover ring-1 ring-line shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-ink truncate">
                                {ownerName}
                              </p>
                              <p className="text-[11px] text-muted truncate">
                                {ownerUsername ? `@${ownerUsername} · ` : ""}
                                {formatRelativeTime(project.createdAt)}
                              </p>
                            </div>
                          </div>

                          <div>
                            <h3 className="text-sm font-semibold text-ink group-hover:text-accent transition-colors truncate">
                              {project.title}
                            </h3>
                            <p className="text-xs text-muted leading-relaxed line-clamp-2 mt-0.5">
                              {project.description || "Check out this community build."}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted tabular-nums pt-1">
                            <span className="inline-flex items-center gap-1.5">
                              <MessageSquare className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                              {getProjectReviewsCount(project)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <Heart className="w-3.5 h-3.5 text-like" strokeWidth={1.75} />
                              {getProjectLikesCount(project)}
                            </span>
                            {project.techStack?.slice(0, 3).map((tech, idx) => (
                              <span
                                key={idx}
                                className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-accent-soft text-accent text-[11px] font-medium"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="relative w-full sm:w-44 aspect-video rounded-xl overflow-hidden border border-line bg-surface-2 shrink-0">
                          <Image
                            src={
                              project.thumbnail ||
                              "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80"
                            }
                            alt={project.title}
                            fill
                            sizes="(max-width: 640px) 100vw, 180px"
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Rail */}
            <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-6">
              {/* Trending Topics */}
              <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-accent" strokeWidth={1.75} />
                    <h2 className="text-sm font-semibold text-ink">
                      Trending Topics
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push("/projects/explore")}
                    className="text-xs font-medium text-accent hover:underline cursor-pointer"
                  >
                    View All
                  </button>
                </div>

                {trendingTopics.length === 0 ? (
                  <p className="text-xs text-muted">No topics indexed yet.</p>
                ) : (
                  <div className="space-y-2">
                    {trendingTopics.map((topic, idx) => (
                      <button
                        key={topic.name}
                        type="button"
                        onClick={() =>
                          setSelectedTopic(
                            selectedTopic === topic.name ? "All" : topic.name
                          )
                        }
                        className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-surface-2 transition-colors cursor-pointer text-left"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-5 h-5 rounded-md bg-surface-2 text-[11px] font-medium text-muted flex items-center justify-center shrink-0 tabular-nums">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-ink truncate">
                              {topic.name}
                            </p>
                            <p className="text-[11px] text-muted tabular-nums">
                              {topic.count} projects
                            </p>
                          </div>
                        </div>
                        <Flame className="w-3.5 h-3.5 text-star shrink-0" strokeWidth={1.75} />
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* Top Contributors */}
              <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-accent" strokeWidth={1.75} />
                    <h2 className="text-sm font-semibold text-ink">
                      Top Contributors
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push("/leaderboard")}
                    className="text-xs font-medium text-accent hover:underline cursor-pointer"
                  >
                    View All
                  </button>
                </div>

                {contributors.length === 0 ? (
                  <p className="text-xs text-muted">No contributors ranked yet.</p>
                ) : (
                  <div className="space-y-2">
                    {contributors.slice(0, 4).map((dev, idx) => {
                      const name = dev.user?.name || "Developer";
                      const username = dev.user?.username;
                      const avatar =
                        dev.user?.profileImage ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          name
                        )}&background=0D7A82&color=fff`;

                      return (
                        <div
                          key={dev._id || idx}
                          onClick={() => username && router.push(`/users/${username}`)}
                          role={username ? "button" : undefined}
                          tabIndex={username ? 0 : undefined}
                          onKeyDown={(e) => {
                            if (username && (e.key === "Enter" || e.key === " ")) {
                              e.preventDefault();
                              router.push(`/users/${username}`);
                            }
                          }}
                          className="flex items-center justify-between gap-2 p-2 rounded-xl hover:bg-surface-2 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Image
                              src={avatar}
                              alt={name}
                              width={32}
                              height={32}
                              className="w-8 h-8 rounded-full object-cover ring-1 ring-line shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-ink truncate">
                                {name}
                              </p>
                              <p className="text-[11px] text-muted tabular-nums">
                                {dev.score ?? 0} pts
                              </p>
                            </div>
                          </div>
                          <Crown className="w-3.5 h-3.5 text-star shrink-0" strokeWidth={1.75} />
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Community Pillars */}
              <section className="bg-surface border border-line rounded-2xl p-4 space-y-2.5">
                <h2 className="text-sm font-semibold text-ink">Community Pillars</h2>
                <div className="space-y-2 text-xs text-muted">
                  <div className="flex items-center gap-2">
                    <Rocket className="w-3.5 h-3.5 text-accent shrink-0" strokeWidth={1.75} />
                    <span>Showcase real builds</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-accent shrink-0" strokeWidth={1.75} />
                    <span>Give honest peer feedback</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-accent shrink-0" strokeWidth={1.75} />
                    <span>Learn &amp; improve together</span>
                  </div>
                </div>
              </section>

              {/* Support / Need Help CTA */}
              <section className="bg-accent-soft border border-accent/20 rounded-2xl p-4 space-y-3 text-center">
                <div className="w-10 h-10 rounded-xl bg-accent text-accent-ink flex items-center justify-center mx-auto">
                  <LifeBuoy className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-ink">Need Help?</h3>
                  <p className="text-xs text-muted mt-1 leading-relaxed">
                    Have a question, bug report, or feedback for the DevReview team?
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSupportOpen(true)}
                  className="w-full h-9 rounded-xl bg-accent text-accent-ink text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <span>Contact Support</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                </button>
              </section>
            </aside>
          </motion.div>
        )}
      </div>

      <SupportModal
        isOpen={supportOpen}
        onClose={() => setSupportOpen(false)}
        user={user}
      />
    </div>
  );
}
