"use client";

import React, { useEffect, useState } from "react";
import { getSafeExternalUrl } from "@/utils/safeUrl";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  MessageSquare,
  ExternalLink,
  GitBranch,
  Globe,
  CheckCircle2,
  UserCheck,
  UserPlus,
  Calendar,
  Layers,
  Activity,
  AlertCircle,
  Code2,
  ArrowLeft,
  Star,
  X,
  MessageCircle,
  ChevronRight,
  Users,
} from "lucide-react";
import { getFollowers, getFollowing, getUserProfile } from "@/services/usersApi";
import { getProjectByUsername } from "@/services/getProjectsByUsernameApi";
import { toggleLikes } from "@/services/toggleLikesApi";
import { toggleFollow } from "@/services/followApi";
import { useAuth } from "@/context/AuthContext";
import { formatSkill } from "@/utils/formatSkill";
import { getProjectLikesCount, getProjectReviewsCount } from "@/utils/projectCounts";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

export default function UserProfile() {
  const router = useRouter();
  const { username } = useParams();
  const { user: authUser } = useAuth();

  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("projects");

  const [stats, setStats] = useState({
    totalLikes: 0,
    totalProjects: 0,
    totalReviews: 0,
  });

  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [followLoading, setFollowLoading] = useState(false);
  const [activity, setActivity] = useState([]);
  const [connectionsModal, setConnectionsModal] = useState(null);
  const [connections, setConnections] = useState([]);
  const [connectionsLoading, setConnectionsLoading] = useState(false);
  const [connectionsLoadingMore, setConnectionsLoadingMore] = useState(false);
  const [connectionsHasMore, setConnectionsHasMore] = useState(false);
  const [connectionsNextCursor, setConnectionsNextCursor] = useState(null);

  useEffect(() => {
    const abortController = new AbortController();

    const fetchProfileData = async () => {
      setLoading(true);
      setError(null);

      try {
        const [userRes, projectsRes] = await Promise.all([
          getUserProfile(username, { signal: abortController.signal }),
          getProjectByUsername(username, { signal: abortController.signal }),
        ]);

        if (!abortController.signal.aborted) {
          if (!userRes?.user) {
            setError("User not found.");
            return;
          }

          setUser(userRes.user);
          setStats({
            totalLikes: userRes.totalLikes || 0,
            totalProjects: userRes.totalProjects || 0,
            totalReviews: userRes.totalReviews || 0,
          });
          setIsFollowing(Boolean(userRes.isFollowing));
          setFollowersCount(userRes.followersCount || 0);
          setFollowingCount(userRes.followingCount || 0);
          setActivity(userRes.activity || []);
          setProjects(projectsRes?.projects || []);
        }
      } catch {
        if (!abortController.signal.aborted) {
          setError("Failed to load profile data.");
        }
      } finally {
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    };

    if (username) {
      fetchProfileData();
    }

    return () => abortController.abort();
  }, [username]);

  useEffect(() => {
    if (!connectionsModal) return;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setConnectionsModal(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [connectionsModal]);

  const handleLikeButton = async (e, projectId) => {
    e.stopPropagation();
    const previousProjects = [...projects];

    setProjects((current) =>
      current.map((p) => {
        if (p._id === projectId) {
          const hasLiked =
            p.isLiked || (p.likes && p.likes.includes(authUser?._id));
          const currentCount = getProjectLikesCount(p);
          return {
            ...p,
            isLiked: !hasLiked,
            likesCount: Math.max(0, currentCount + (hasLiked ? -1 : 1)),
            likes: hasLiked
              ? (p.likes || []).filter(
                  (id) => id !== authUser?._id && id !== "temp-like"
                )
              : [...(p.likes || []), authUser?._id || "temp-like"],
          };
        }
        return p;
      })
    );

    try {
      const res = await toggleLikes(projectId);
      if (!res?.success) {
        setProjects(previousProjects);
        return;
      }
      const freshProjects = await getProjectByUsername(username);
      if (freshProjects?.projects) setProjects(freshProjects.projects);
    } catch {
      setProjects(previousProjects);
    }
  };

  const openConnections = async (type) => {
    setConnectionsModal(type);
    setConnectionsLoading(true);
    setConnections([]);
    setConnectionsHasMore(false);
    setConnectionsNextCursor(null);
    try {
      const res =
        type === "followers"
          ? await getFollowers(username)
          : await getFollowing(username);
      if (res?.success) {
        const list = res[type] || [];
        setConnections(list);
        setConnectionsHasMore(Boolean(res.hasMore));
        setConnectionsNextCursor(res.nextCursor || list[list.length - 1]?._id || null);
      }
    } finally {
      setConnectionsLoading(false);
    }
  };

  const loadMoreConnections = async () => {
    if (!connectionsModal || !connectionsHasMore || connectionsLoadingMore) return;
    setConnectionsLoadingMore(true);
    try {
      const params = connectionsNextCursor ? { before: connectionsNextCursor } : {};
      const res =
        connectionsModal === "followers"
          ? await getFollowers(username, params)
          : await getFollowing(username, params);
      if (res?.success) {
        const list = res[connectionsModal] || [];
        setConnections((prev) => {
          const seen = new Set(prev.map((u) => u._id));
          return [...prev, ...list.filter((u) => !seen.has(u._id))];
        });
        setConnectionsHasMore(Boolean(res.hasMore));
        setConnectionsNextCursor(res.nextCursor || list[list.length - 1]?._id || null);
      }
    } finally {
      setConnectionsLoadingMore(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!authUser) {
      router.push("/auth/login");
      return;
    }
    if (followLoading) return;

    const previousIsFollowing = isFollowing;
    const previousFollowersCount = followersCount;

    setFollowLoading(true);
    setIsFollowing(!previousIsFollowing);
    setFollowersCount(
      previousIsFollowing
        ? Math.max(0, previousFollowersCount - 1)
        : previousFollowersCount + 1
    );

    try {
      const res = await toggleFollow(username);
      if (!res?.success) throw new Error("Follow request failed");
      setIsFollowing(res.isFollowing);
      setFollowersCount(res.followersCount);
    } catch {
      setIsFollowing(previousIsFollowing);
      setFollowersCount(previousFollowersCount);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleMessageButton = () => {
    if (!authUser) {
      router.push("/auth/login");
      return;
    }
    router.push(`/messages/user/${user._id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-page p-4 sm:p-6 max-w-[1440px] mx-auto space-y-5">
        <div className="bg-surface border border-line rounded-2xl overflow-hidden">
          <SkeletonBox className="h-28 w-full" rounded="rounded-none" />
          <div className="p-5 sm:p-6 -mt-9 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <SkeletonBox className="w-20 h-20 ring-4 ring-surface shrink-0" rounded="rounded-2xl" />
              <div className="space-y-2 pb-1">
                <SkeletonBox className="h-5 w-40" />
                <SkeletonBox className="h-3.5 w-28" />
              </div>
            </div>
            <div className="flex gap-2">
              <SkeletonBox className="h-9 w-24" rounded="rounded-xl" />
              <SkeletonBox className="h-9 w-24" rounded="rounded-xl" />
            </div>
          </div>
        </div>
        <div className="bg-surface border border-line rounded-xl p-2 flex gap-2">
          {[...Array(3)].map((_, i) => (
            <SkeletonBox key={i} className="h-8 w-24" rounded="rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <SkeletonBox className="aspect-video w-full" rounded="rounded-xl" />
                <SkeletonBox className="h-4 w-3/4" />
                <SkeletonBox className="h-3 w-full" />
              </div>
            ))}
          </div>
          <div className="lg:col-span-3 bg-surface border border-line rounded-2xl p-4 space-y-3">
            <SkeletonBox className="h-4 w-24" />
            <div className="flex flex-wrap gap-1.5">
              {[...Array(6)].map((_, i) => (
                <SkeletonBox key={i} className="h-6 w-16" rounded="rounded-lg" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-page flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-xl bg-danger/10 text-danger flex items-center justify-center mb-4">
          <AlertCircle className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <h2 className="text-base font-semibold text-ink mb-1">
          {error || "Developer not found"}
        </h2>
        <p className="text-xs text-muted mb-5">
          This developer profile could not be loaded.
        </p>
        <button
          type="button"
          onClick={() => router.push("/users/explore")}
          className="px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium cursor-pointer"
        >
          Back to Developers
        </button>
      </div>
    );
  }

  const isOwnProfile = authUser?._id === user._id;
  const joinedDate = user.createdAt
    ? `Joined ${new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })}`
    : "Member";

  const avatarSrc =
    user.profileImage ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user.name || "U"
    )}&background=0D7A82&color=fff`;

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased">
      <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-4">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-muted"
        >
          <button
            type="button"
            onClick={() => router.push("/users/explore")}
            className="inline-flex items-center gap-1 hover:text-ink transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Developers</span>
          </button>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-medium text-ink truncate">@{user.username}</span>
        </nav>

        {/* Header Card */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="relative rounded-2xl overflow-hidden border border-line bg-surface p-5 sm:p-6 space-y-5"
        >
          <div className="absolute inset-0 pointer-events-none select-none opacity-45">
            <Image
              src="/assets/dashboard/light/hero-banner.jpg"
              alt=""
              fill
              sizes="(max-width: 1280px) 100vw, 1300px"
              className="object-cover object-[right_64%] dark:hidden"
            />
            <Image
              src="/assets/dashboard/dark/hero-banner.jpg"
              alt=""
              fill
              sizes="(max-width: 1280px) 100vw, 1300px"
              className="object-cover object-[right_64%] hidden dark:block"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-surface from-30% via-surface/85 via-55% to-surface/20" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-5 min-w-0 flex-1">
              <Image
                src={avatarSrc}
                alt={user.name || "Developer"}
                width={84}
                height={84}
                className="w-20 h-20 rounded-full object-cover ring-2 ring-surface border border-line shrink-0"
              />

              <div className="space-y-1.5 min-w-0 w-full">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight">
                    {user.name}
                  </h1>
                  {user.isVerified && (
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" strokeWidth={2} />
                  )}
                </div>

                <p className="text-xs text-muted">@{user.username}</p>

                <div className="flex flex-wrap items-center gap-3 text-xs text-muted pt-0.5">
                  <span className="font-medium text-ink">
                    {user.role || "Developer"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                    {joinedDate}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-muted leading-relaxed max-w-2xl pt-0.5">
                  {user.bio || "Building projects and collaborating on DevReview."}
                </p>
              </div>
            </div>

            {!isOwnProfile && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={followLoading}
                  onClick={handleFollowToggle}
                  className={`h-9 px-4 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${
                    isFollowing
                      ? "bg-surface border border-line text-ink hover:border-danger/40 hover:text-danger"
                      : "bg-accent text-accent-ink hover:opacity-90"
                  }`}
                >
                  {isFollowing ? (
                    <>
                      <UserCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Follow</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleMessageButton}
                  className="h-9 px-4 rounded-xl bg-surface border border-line text-xs font-medium text-ink hover:border-accent/40 hover:text-accent inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Message</span>
                </button>
              </div>
            )}
          </div>

          {/* 5 Stat Pills */}
          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-1">
            <div className="bg-page/90 border border-line rounded-xl p-3">
              <p className="text-base font-semibold text-ink tabular-nums">
                {stats.totalProjects}
              </p>
              <p className="text-[11px] text-muted">Projects</p>
            </div>
            <div className="bg-page/90 border border-line rounded-xl p-3">
              <p className="text-base font-semibold text-ink tabular-nums">
                {stats.totalReviews}
              </p>
              <p className="text-[11px] text-muted">Reviews</p>
            </div>
            <div className="bg-page/90 border border-line rounded-xl p-3">
              <p className="text-base font-semibold text-ink tabular-nums">
                {stats.totalLikes}
              </p>
              <p className="text-[11px] text-muted">Likes</p>
            </div>
            <button
              type="button"
              onClick={() => openConnections("followers")}
              className="bg-page/90 border border-line rounded-xl p-3 text-left hover:border-accent/40 transition-colors cursor-pointer"
            >
              <p className="text-base font-semibold text-ink tabular-nums">
                {followersCount}
              </p>
              <p className="text-[11px] text-muted">Followers</p>
            </button>
            <button
              type="button"
              onClick={() => openConnections("following")}
              className="bg-page/90 border border-line rounded-xl p-3 text-left hover:border-accent/40 transition-colors cursor-pointer"
            >
              <p className="text-base font-semibold text-ink tabular-nums">
                {followingCount}
              </p>
              <p className="text-[11px] text-muted">Following</p>
            </button>
          </div>
        </motion.section>

        {/* Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab("projects")}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === "projects"
                ? "bg-accent text-accent-ink"
                : "bg-surface border border-line text-muted hover:text-ink"
            }`}
          >
            <Layers className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Projects ({projects.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("activity")}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === "activity"
                ? "bg-accent text-accent-ink"
                : "bg-surface border border-line text-muted hover:text-ink"
            }`}
          >
            <Activity className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Activity</span>
          </button>
        </div>

        {/* Content + Right Rail */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-9">
            {activeTab === "projects" ? (
              projects.length === 0 ? (
                <div className="bg-surface border border-line rounded-2xl p-10 text-center space-y-2">
                  <Code2 className="w-6 h-6 text-muted mx-auto" strokeWidth={1.5} />
                  <p className="text-sm font-semibold text-ink">No public projects yet</p>
                  <p className="text-xs text-muted">
                    {user.name} hasn&apos;t published any projects yet.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
                  {projects.map((project) => (
                    <article
                      key={project._id}
                      onClick={() => router.push(`/projects/${project._id}`)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.target !== e.currentTarget) return;
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          router.push(`/projects/${project._id}`);
                        }
                      }}
                      className="bg-surface border border-line rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer group hover:border-accent/45 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <div className="relative aspect-video w-full bg-surface-2 border-b border-line overflow-hidden">
                        <Image
                          src={
                            project.thumbnail ||
                            "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"
                          }
                          alt={project.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-1.5">
                          <h3 className="text-sm font-semibold text-ink truncate group-hover:text-accent transition-colors">
                            {project.title}
                          </h3>
                          <p className="text-xs text-muted line-clamp-2 leading-relaxed">
                            {project.description}
                          </p>
                          {project.techStack?.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {project.techStack.slice(0, 3).map((t, i) => (
                                <span
                                  key={i}
                                  className="px-2 py-0.5 rounded-md bg-accent-soft text-accent text-[11px] font-medium"
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between pt-2.5 border-t border-line text-xs text-muted tabular-nums">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={(e) => handleLikeButton(e, project._id)}
                              className="inline-flex items-center gap-1 hover:text-like cursor-pointer"
                            >
                              <Heart className="w-3.5 h-3.5 text-like" strokeWidth={1.75} />
                              {getProjectLikesCount(project)}
                            </button>
                            <span className="inline-flex items-center gap-1">
                              <MessageSquare className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                              {getProjectReviewsCount(project)}
                            </span>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-muted group-hover:text-accent" />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )
            ) : (
              <section className="bg-surface border border-line rounded-2xl p-5 space-y-3">
                <h2 className="text-sm font-semibold text-ink">Recent Activity</h2>
                {activity.length === 0 ? (
                  <p className="text-xs text-muted py-6 text-center">
                    No recent activity recorded.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {activity.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 py-2 border-b border-line last:border-b-0 text-xs"
                      >
                        <span className="text-ink">
                          {item.type === "project"
                            ? `Published project "${item.project?.title || "Untitled"}"`
                            : item.type === "review"
                              ? `Reviewed "${item.project?.title || "a project"}"${item.rating ? ` (${item.rating}★)` : ""}`
                              : item.message || item.title || "Community activity"}
                        </span>
                        {item.createdAt && (
                          <span className="text-muted tabular-nums shrink-0">
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Right Rail */}
          <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-6">
            {/* Skills */}
            <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
              <h2 className="text-sm font-semibold text-ink">Skills</h2>
              {Array.isArray(user.skills) && user.skills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {user.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-accent-soft text-accent text-xs font-medium"
                    >
                      {formatSkill(skill)}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted">No skills listed.</p>
              )}
            </section>

            {/* Social Links */}
            {(getSafeExternalUrl(user.githubUrl) || getSafeExternalUrl(user.portfolioUrl)) && (
              <section className="bg-surface border border-line rounded-2xl p-4 space-y-2.5">
                <h2 className="text-sm font-semibold text-ink">Links</h2>
                {getSafeExternalUrl(user.githubUrl) && (
                  <a
                    href={getSafeExternalUrl(user.githubUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-9 px-3 rounded-xl bg-page border border-line text-xs font-medium text-ink hover:border-accent/40 hover:text-accent flex items-center gap-2 transition-colors"
                  >
                    <GitBranch className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                    <span className="truncate">GitHub Profile</span>
                  </a>
                )}
                {getSafeExternalUrl(user.portfolioUrl) && (
                  <a
                    href={getSafeExternalUrl(user.portfolioUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-9 px-3 rounded-xl bg-page border border-line text-xs font-medium text-ink hover:border-accent/40 hover:text-accent flex items-center gap-2 transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                    <span className="truncate">Portfolio Website</span>
                  </a>
                )}
              </section>
            )}
          </aside>
        </div>
      </div>

      {/* Connections Modal */}
      <AnimatePresence>
        {connectionsModal && (
          <div
            onClick={() => setConnectionsModal(null)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setConnectionsModal(null);
            }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="connections-modal-title"
              tabIndex={-1}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-surface border border-line rounded-2xl w-full max-w-md max-h-[75vh] flex flex-col overflow-hidden shadow-xl focus:outline-none"
            >
              <div className="px-4 py-3 border-b border-line flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-accent" />
                  <h3 id="connections-modal-title" className="text-sm font-semibold text-ink capitalize">
                    {connectionsModal}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setConnectionsModal(null)}
                  aria-label="Close modal"
                  className="w-7 h-7 rounded-lg text-muted hover:text-ink hover:bg-surface-2 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
                {connectionsLoading ? (
                  <p className="text-xs text-muted text-center py-8">Loading...</p>
                ) : connections.length === 0 ? (
                  <p className="text-xs text-muted text-center py-8">
                    No {connectionsModal} yet.
                  </p>
                ) : (
                  connections.map((person) => (
                    <button
                      key={person._id}
                      type="button"
                      onClick={() => {
                        setConnectionsModal(null);
                        if (person.username) router.push(`/users/${person.username}`);
                      }}
                      className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-surface-2 transition-colors text-left cursor-pointer"
                    >
                      <Image
                        src={
                          person.profileImage ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            person.name || "U"
                          )}&background=0D7A82&color=fff`
                        }
                        alt={person.name || "User"}
                        width={36}
                        height={36}
                        className="w-9 h-9 rounded-full object-cover ring-1 ring-line shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-ink truncate">
                          {person.name}
                        </p>
                        {person.username && (
                          <p className="text-[11px] text-muted truncate">
                            @{person.username}
                          </p>
                        )}
                      </div>
                    </button>
                  ))
                )}
                {!connectionsLoading && connectionsHasMore && (
                  <div className="pt-2 flex justify-center">
                    <button
                      type="button"
                      onClick={loadMoreConnections}
                      disabled={connectionsLoadingMore}
                      className="px-3.5 py-1.5 rounded-lg border border-line bg-page text-xs font-medium text-ink hover:border-accent/40 disabled:opacity-50 cursor-pointer"
                    >
                      {connectionsLoadingMore ? "Loading..." : "Load more"}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
