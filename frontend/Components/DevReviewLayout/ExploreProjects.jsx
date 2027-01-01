"use client";

import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Compass, RotateCcw } from "lucide-react";
import { getExploreProjects } from "@/services/getExploreProjectsApi";
import { toggleLikes } from "@/services/toggleLikesApi";
import { getStats } from "@/services/statsApi";
import { toggleSaveProject } from "@/services/savedProjectsApi";
import { getProjectLikesCount, getProjectReviewsCount } from "@/utils/projectCounts";

import ExploreHero from "./explore/ExploreHero";
import ExploreFilters from "./explore/ExploreFilters";
import ExploreProjectCard from "./explore/ExploreProjectCard";
import ExploreRightRail from "./explore/ExploreRightRail";
import ExploreSkeleton from "./explore/ExploreSkeleton";

const PAGE_SIZE = 20;

export default function ExploreProjects() {
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("latest");

  const isMountedRef = useRef(true);
  const bottomSentinelRef = useRef(null);
  const isLoadingMoreRef = useRef(false);
  const likingIdsRef = useRef(new Set());
  const savingIdsRef = useRef(new Set());

  const fetchProjects = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    setError(null);
    try {
      const res = await getExploreProjects({ limit: PAGE_SIZE });
      if (!isMountedRef.current) return;
      if (res?.projects) {
        setProjects(res.projects);
        setHasMore(Boolean(res.hasMore));
      } else if (res?.success === false) {
        setError(res.message || "Failed to load projects.");
      }
    } catch {
      if (!isMountedRef.current) return;
      setError("Failed to load projects. Please check your connection or try again.");
    } finally {
      if (isMountedRef.current && showLoader) setLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (isLoadingMoreRef.current || !hasMore) return;
    isLoadingMoreRef.current = true;
    setLoadingMore(true);
    setLoadMoreError(false);

    const cursor = projects[projects.length - 1]?._id;
    try {
      const res = await getExploreProjects({ limit: PAGE_SIZE, before: cursor });
      if (!isMountedRef.current) return;
      if (res?.projects) {
        setProjects((prev) => {
          const existingIds = new Set(prev.map((p) => p._id));
          const newProjects = res.projects.filter((p) => !existingIds.has(p._id));
          if (newProjects.length === 0) return prev;
          return [...prev, ...newProjects];
        });
        setHasMore(Boolean(res.hasMore));
      } else if (res?.success === false) {
        setLoadMoreError(true);
      }
    } catch {
      if (isMountedRef.current) setLoadMoreError(true);
    } finally {
      if (isMountedRef.current) {
        setLoadingMore(false);
      }
      isLoadingMoreRef.current = false;
    }
  }, [projects, hasMore]);

  useEffect(() => {
    isMountedRef.current = true;
    const id = setTimeout(() => {
      if (!isMountedRef.current) return;
      try {
        const params = new URLSearchParams(window.location.search);
        const q = params.get("q");
        if (q) setSearchQuery(q);
      } catch {
        // ignore
      }
      fetchProjects();
    }, 0);

    getStats()
      .then((res) => {
        if (isMountedRef.current && res?.success) setStats(res);
      })
      .catch(() => {});

    return () => {
      clearTimeout(id);
      isMountedRef.current = false;
    };
  }, [fetchProjects]);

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

  const handleLike = async (e, projectId) => {
    e.stopPropagation();
    if (likingIdsRef.current.has(projectId)) return;
    likingIdsRef.current.add(projectId);

    let wasLiked = false;
    setProjects((current) =>
      current.map((p) => {
        if (p._id === projectId) {
          wasLiked = Boolean(p.isLiked);
          const currentCount = getProjectLikesCount(p);
          return {
            ...p,
            isLiked: !wasLiked,
            likesCount: Math.max(0, currentCount + (wasLiked ? -1 : 1)),
            likes: wasLiked
              ? (p.likes || []).slice(0, -1)
              : [...(p.likes || []), "temp-like"],
          };
        }
        return p;
      })
    );

    const revertLike = () => {
      setProjects((current) =>
        current.map((p) => {
          if (p._id !== projectId) return p;
          const currentCount = getProjectLikesCount(p);
          return {
            ...p,
            isLiked: wasLiked,
            likesCount: Math.max(0, currentCount + (wasLiked ? 1 : -1)),
            likes: wasLiked
              ? [...(p.likes || []), "temp-like"]
              : (p.likes || []).slice(0, -1),
          };
        })
      );
    };

    try {
      const res = await toggleLikes(projectId);
      if (!res?.success) {
        revertLike();
      }
    } catch {
      revertLike();
    } finally {
      likingIdsRef.current.delete(projectId);
    }
  };

  const handleSave = async (e, projectId) => {
    e.stopPropagation();
    if (savingIdsRef.current.has(projectId)) return;
    savingIdsRef.current.add(projectId);

    let wasSaved = false;
    setProjects((current) =>
      current.map((p) => {
        if (p._id === projectId) {
          wasSaved = Boolean(p.isSaved);
          return { ...p, isSaved: !wasSaved };
        }
        return p;
      })
    );

    try {
      const res = await toggleSaveProject(projectId);
      if (!res?.success) {
        setProjects((current) =>
          current.map((p) => (p._id === projectId ? { ...p, isSaved: wasSaved } : p))
        );
      }
    } catch {
      setProjects((current) =>
        current.map((p) => (p._id === projectId ? { ...p, isSaved: wasSaved } : p))
      );
    } finally {
      savingIdsRef.current.delete(projectId);
    }
  };

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    const filtered = projects.filter((project) => {
      const matchesSearch =
        !query ||
        project.title?.toLowerCase().includes(query) ||
        project.description?.toLowerCase().includes(query) ||
        project.owner?.name?.toLowerCase().includes(query) ||
        project.owner?.username?.toLowerCase().includes(query) ||
        project.techStack?.some((tech) => tech.toLowerCase().includes(query));

      const matchesCategory =
        selectedCategory === "All" ||
        project.techStack?.some(
          (tech) => tech.toLowerCase() === selectedCategory.toLowerCase()
        );

      return matchesSearch && matchesCategory;
    });

    if (sortBy === "most_liked") {
      return [...filtered].sort(
        (a, b) => getProjectLikesCount(b) - getProjectLikesCount(a)
      );
    }
    if (sortBy === "most_reviewed") {
      return [...filtered].sort(
        (a, b) => getProjectReviewsCount(b) - getProjectReviewsCount(a)
      );
    }
    return filtered;
  }, [projects, searchQuery, selectedCategory, sortBy]);

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSortBy("latest");
  };

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased">
      <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
        {loading ? (
          <ExploreSkeleton />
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
              onClick={() => fetchProjects(true)}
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
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
          >
            {/* Main Column */}
            <div className="lg:col-span-9 space-y-4">
              <ExploreHero />

              <ExploreFilters
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                sortBy={sortBy}
                onSortChange={setSortBy}
                onClearFilters={handleClearFilters}
                resultCount={filteredAndSorted.length}
              />

              {filteredAndSorted.length === 0 ? (
                <div className="bg-surface border border-line rounded-2xl p-10 text-center space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center mx-auto">
                    <Compass className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-ink">
                      No matching projects found
                    </h3>
                    <p className="text-xs text-muted max-w-sm mx-auto">
                      Try adjusting your search query or clearing the selected category filter.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Reset Filters</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
                  {filteredAndSorted.map((project) => (
                    <ExploreProjectCard
                      key={project._id}
                      project={project}
                      onLike={handleLike}
                      onSave={handleSave}
                    />
                  ))}
                </div>
              )}

              {/* Infinite scroll sentinel */}
              <div ref={bottomSentinelRef} className="py-2 flex justify-center">
                {loadingMore ? (
                  <span className="text-xs text-muted">Loading more projects...</span>
                ) : loadMoreError ? (
                  <button
                    type="button"
                    onClick={loadMore}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-surface border border-line text-xs font-medium text-ink hover:border-accent/40 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-accent" />
                    <span>Failed to load more — Retry</span>
                  </button>
                ) : null}
              </div>
            </div>

            {/* Right Sidebar Rail */}
            <div className="lg:col-span-3">
              <ExploreRightRail
                projects={projects}
                stats={stats}
                selectedCategory={selectedCategory}
                onSelectTech={setSelectedCategory}
              />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
