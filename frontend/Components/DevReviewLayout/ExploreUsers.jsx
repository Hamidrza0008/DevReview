"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AlertCircle, Users2, RotateCcw, ArrowRight, Layers } from "lucide-react";
import { getAllUsers } from "@/services/usersApi";
import { toggleFollow as followUnfollowUser } from "@/services/followApi";
import { getStats } from "@/services/statsApi";

import UsersHero from "./users/UsersHero";
import UsersFilters from "./users/UsersFilters";
import UserCard from "./users/UserCard";
import UsersSkeleton from "./users/UsersSkeleton";

const PAGE_SIZE = 20;

export default function ExploreUsers() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);

  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState("most_projects");

  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(searchQuery), 200);
    return () => clearTimeout(id);
  }, [searchQuery]);
  const [followLoadingIds, setFollowLoadingIds] = useState({});

  const isMountedRef = useRef(true);
  const bottomSentinelRef = useRef(null);
  const isLoadingMoreRef = useRef(false);

  const fetchUsersList = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError(null);
      const res = await getAllUsers({ limit: PAGE_SIZE });
      if (!isMountedRef.current) return;
      if (res?.users) {
        setUsers(res.users);
        setHasMore(Boolean(res.hasMore));
      } else if (res?.success === false) {
        setError(res.message || "Failed to load developers.");
      }
    } catch {
      if (!isMountedRef.current) return;
      setError("Failed to load developers. Please try again later.");
    } finally {
      if (isMountedRef.current && showLoader) setLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (isLoadingMoreRef.current || !hasMore) return;
    isLoadingMoreRef.current = true;
    setLoadingMore(true);

    const cursor = users[users.length - 1]?._id;
    try {
      const res = await getAllUsers({ limit: PAGE_SIZE, before: cursor });
      if (!isMountedRef.current) return;
      if (res?.users) {
        setUsers((prev) => {
          const existingIds = new Set(prev.map((u) => u._id));
          const newUsers = res.users.filter((u) => !existingIds.has(u._id));
          if (newUsers.length === 0) return prev;
          return [...prev, ...newUsers];
        });
        setHasMore(Boolean(res.hasMore));
      }
    } catch {
      // silent
    } finally {
      setLoadingMore(false);
      isLoadingMoreRef.current = false;
    }
  }, [users, hasMore]);

  useEffect(() => {
    isMountedRef.current = true;
    const id = setTimeout(() => {
      if (isMountedRef.current) fetchUsersList();
    }, 0);
    getStats()
      .then((res) => {
        if (isMountedRef.current && res) setStats(res);
      })
      .catch(() => {});

    return () => {
      clearTimeout(id);
      isMountedRef.current = false;
    };
  }, [fetchUsersList]);

  useEffect(() => {
    if (loading || !hasMore) return;
    const sentinel = bottomSentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoadingMoreRef.current && hasMore) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loading, hasMore, loadMore]);

  const handleToggleFollow = async (devId, devUsername) => {
    if (followLoadingIds[devId] || !devUsername) return;

    const target = users.find((u) => u._id === devId);
    if (!target) return;

    const previousIsFollowing = Boolean(target.isFollowing);
    const previousFollowersCount = target.followersCount ?? target.followers?.length ?? 0;

    setFollowLoadingIds((prev) => ({ ...prev, [devId]: true }));
    setUsers((prev) =>
      prev.map((u) =>
        u._id === devId
          ? {
              ...u,
              isFollowing: !previousIsFollowing,
              followersCount: previousIsFollowing
                ? Math.max(0, previousFollowersCount - 1)
                : previousFollowersCount + 1,
            }
          : u
      )
    );

    try {
      const res = await followUnfollowUser(devUsername);
      if (!res?.success) throw new Error("Follow request failed");
      setUsers((prev) =>
        prev.map((u) =>
          u._id === devId
            ? { ...u, isFollowing: res.isFollowing, followersCount: res.followersCount }
            : u
        )
      );
    } catch {
      setUsers((prev) =>
        prev.map((u) =>
          u._id === devId
            ? { ...u, isFollowing: previousIsFollowing, followersCount: previousFollowersCount }
            : u
        )
      );
    } finally {
      setFollowLoadingIds((prev) => ({ ...prev, [devId]: false }));
    }
  };

  const filteredDevelopers = useMemo(() => {
    const query = debouncedSearch.toLowerCase().trim();

    return users
      .filter((dev) => {
        if (activeTab === "following" && !dev.isFollowing) return false;
        if (activeTab === "top" && (dev.totalProjects ?? dev.projects?.length ?? 0) === 0 && (dev.followersCount ?? 0) === 0) {
          return false;
        }

        const devSkills = dev.skills || [];
        const matchesSearch =
          !query ||
          dev.name?.toLowerCase().includes(query) ||
          dev.username?.toLowerCase().includes(query) ||
          dev.role?.toLowerCase().includes(query) ||
          dev.bio?.toLowerCase().includes(query) ||
          devSkills.some((s) => s.toLowerCase().includes(query));

        return matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "newest") {
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        }
        if (sortBy === "top_rated") {
          return (b.totalReviews ?? b.reviews?.length ?? 0) - (a.totalReviews ?? a.reviews?.length ?? 0);
        }
        return (b.totalProjects ?? b.projects?.length ?? 0) - (a.totalProjects ?? a.projects?.length ?? 0);
      });
  }, [users, activeTab, debouncedSearch, sortBy]);

  const handleClearAll = () => {
    setActiveTab("all");
    setSearchQuery("");
    setSortBy("most_projects");
  };

  const hasActiveFilters =
    activeTab !== "all" ||
    searchQuery.trim() !== "" ||
    sortBy !== "most_projects";

  const totalProjects = useMemo(
    () =>
      stats?.projects ??
      stats?.totalProjects ??
      users.reduce((sum, u) => sum + (u.totalProjects || 0), 0),
    [stats, users]
  );
  const totalReviews = useMemo(
    () =>
      stats?.reviews ??
      stats?.totalReviews ??
      users.reduce((sum, u) => sum + (u.totalReviews || 0), 0),
    [stats, users]
  );

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased">
      <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
        {loading ? (
          <UsersSkeleton />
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
              onClick={() => fetchUsersList(true)}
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
            <UsersHero
              totalUsers={stats?.developers ?? stats?.totalUsers ?? users.length}
              totalProjects={totalProjects}
              totalReviews={totalReviews}
            />

            <UsersFilters
              activeTab={activeTab}
              onTabChange={setActiveTab}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              sortBy={sortBy}
              onSortChange={setSortBy}
              hasActiveFilters={hasActiveFilters}
              onClearAll={handleClearAll}
              resultCount={filteredDevelopers.length}
            />

            {filteredDevelopers.length === 0 ? (
              <div className="bg-surface border border-line rounded-2xl p-10 text-center space-y-3">
                <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center mx-auto">
                  <Users2 className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-ink">
                    No matching developers found
                  </h3>
                  <p className="text-xs text-muted max-w-sm mx-auto">
                    Try clearing your search or tab filters to discover more builders.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Reset Filters</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-stretch">
                {filteredDevelopers.map((dev) => (
                  <UserCard
                    key={dev._id}
                    dev={dev}
                    onToggleFollow={handleToggleFollow}
                    followLoading={Boolean(followLoadingIds[dev._id])}
                  />
                ))}
              </div>
            )}

            {/* Bottom Community Projects CTA */}
            <div className="bg-surface border border-line rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-ink">
                    Explore Community Projects
                  </h3>
                  <p className="text-xs text-muted mt-0.5">
                    Browse projects built by these developers and share constructive feedback.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => router.push("/projects/explore")}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer shrink-0"
              >
                <span>Explore Projects</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>

            {/* Infinite scroll sentinel */}
            <div ref={bottomSentinelRef} className="py-2 flex justify-center">
              {loadingMore && (
                <span className="text-xs text-muted">Loading more developers...</span>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
