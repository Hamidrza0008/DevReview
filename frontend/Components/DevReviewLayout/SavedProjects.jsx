"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Bookmark,
  Search,
  RotateCcw,
  ArrowRight,
  Code2,
} from "lucide-react";
import SavedProjectCard, {
  SavedProjectsEmptyState,
} from "@/Components/DevReviewLayout/SavedProjectCard";
import { getSavedProjects, toggleSaveProject } from "@/services/savedProjectsApi";
import { ConfirmDialog, ErrorAlert } from "@/Components/shared";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";
import { useToast } from "@/context/ToastContext";

export default function SavedProjects() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [savedProjects, setSavedProjects] = useState([]);
  const [retrying, setRetrying] = useState(false);
  const [projectToRemove, setProjectToRemove] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);

  const [selectedTech, setSelectedTech] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchSavedProjects = useCallback(async () => {
    try {
      const res = await getSavedProjects();
      if (res?.success) {
        setSavedProjects(res.savedProjects || []);
        setError(null);
      } else {
        setError(res?.message || "Failed to load saved projects.");
      }
    } catch {
      setError("Failed to load saved projects. Please try again.");
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      await fetchSavedProjects();
      setLoading(false);
    };
    load();
  }, [fetchSavedProjects]);

  const handleRetry = async () => {
    setRetrying(true);
    await fetchSavedProjects();
    setRetrying(false);
  };

  const handleRemove = (event, projectId) => {
    event.stopPropagation();
    setProjectToRemove(projectId);
  };

  const confirmRemove = async () => {
    if (!projectToRemove || isRemoving) return;
    setIsRemoving(true);
    const targetId = projectToRemove;
    const previousProjects = savedProjects;
    setSavedProjects((projects) =>
      projects.filter((project) => project._id !== targetId)
    );

    try {
      const res = await toggleSaveProject(targetId);
      if (!res?.success || res.saved !== false) {
        setSavedProjects(previousProjects);
        showToast("error", res?.message || "Failed to remove project from saved.");
      }
    } catch {
      setSavedProjects(previousProjects);
      showToast("error", "Failed to remove project from saved.");
    } finally {
      setProjectToRemove(null);
      setIsRemoving(false);
    }
  };

  const topTechs = useMemo(() => {
    const counts = new Map();
    for (const p of savedProjects) {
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
  }, [savedProjects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return savedProjects.filter((p) => {
      if (
        selectedTech !== "All" &&
        !p.techStack?.some((t) => t.toLowerCase() === selectedTech.toLowerCase())
      ) {
        return false;
      }
      if (q) {
        return (
          p.title?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.techStack?.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [savedProjects, selectedTech, searchQuery]);

  if (loading) {
    return (
      <div className="min-h-screen bg-page p-4 sm:p-6 max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-9 space-y-4">
            <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6 flex items-center gap-3.5">
              <SkeletonBox className="w-11 h-11 shrink-0" rounded="rounded-xl" />
              <div className="space-y-1.5 flex-1">
                <SkeletonBox className="h-5 w-36" />
                <SkeletonBox className="h-3 w-64 max-w-full" />
              </div>
            </div>
            <div className="bg-surface border border-line rounded-2xl p-3.5 flex gap-3">
              <SkeletonBox className="h-9 flex-1" rounded="rounded-xl" />
              <SkeletonBox className="h-9 w-28" rounded="rounded-xl" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-surface border border-line rounded-2xl overflow-hidden flex flex-col">
                  <SkeletonBox className="aspect-video w-full" rounded="rounded-none" />
                  <div className="p-4 space-y-3">
                    <SkeletonBox className="h-4 w-3/4" />
                    <SkeletonBox className="h-3 w-full" />
                    <div className="flex gap-1.5">
                      <SkeletonBox className="h-5 w-14" rounded="rounded-md" />
                      <SkeletonBox className="h-5 w-16" rounded="rounded-md" />
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-line">
                      <SkeletonBox className="h-3.5 w-20" />
                      <SkeletonBox className="h-6 w-16" rounded="rounded-lg" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-surface border border-line rounded-2xl p-4 space-y-3">
              <SkeletonBox className="h-4 w-28" />
              <div className="grid grid-cols-2 gap-2.5">
                <SkeletonBox className="h-16" rounded="rounded-xl" />
                <SkeletonBox className="h-16" rounded="rounded-xl" />
              </div>
            </div>
            <div className="bg-surface border border-line rounded-2xl p-4 space-y-2.5">
              <SkeletonBox className="h-4 w-24" />
              <div className="flex flex-wrap gap-1.5">
                {[...Array(5)].map((_, i) => (
                  <SkeletonBox key={i} className="h-6 w-16" rounded="rounded-lg" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-page p-4 sm:p-6 flex items-center justify-center">
        <ErrorAlert
          message={error}
          onRetry={handleRetry}
          retryLabel={retrying ? "Retrying..." : "Retry"}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased">
      <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          {/* Main Column */}
          <div className="lg:col-span-9 space-y-4">
            {/* Header Banner */}
            <header className="relative rounded-2xl overflow-hidden border border-line bg-surface p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="absolute inset-0 pointer-events-none select-none opacity-45">
                <Image
                  src="/assets/dashboard/light/hero-banner.jpg"
                  alt=""
                  fill
                  sizes="(max-width: 1280px) 100vw, 1100px"
                  className="object-cover object-[right_64%] dark:hidden"
                />
                <Image
                  src="/assets/dashboard/dark/hero-banner.jpg"
                  alt=""
                  fill
                  sizes="(max-width: 1280px) 100vw, 1100px"
                  className="object-cover object-[right_64%] hidden dark:block"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-surface from-25% via-surface/80 via-45% to-transparent to-65%" />
              </div>

              <div className="relative z-10 flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
                  <Bookmark className="w-5 h-5 fill-current" strokeWidth={1.75} />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-ink tracking-tight">
                    Saved Projects
                  </h1>
                  <p className="text-xs text-muted mt-0.5">
                    All your bookmarked projects and reference builds in one place.
                  </p>
                </div>
              </div>

              <span className="relative z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface border border-line text-xs font-medium text-ink shrink-0 self-start sm:self-center tabular-nums">
                <Bookmark className="w-3.5 h-3.5 text-accent fill-current" />
                <span>{savedProjects.length} Saved</span>
              </span>
            </header>

            {/* Filter & Search Bar */}
            {savedProjects.length > 0 && (
              <div className="bg-surface border border-line rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() => setSelectedTech("All")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      selectedTech === "All"
                        ? "bg-accent text-accent-ink"
                        : "bg-surface-2 text-muted hover:text-ink"
                    }`}
                  >
                    All ({savedProjects.length})
                  </button>
                  {topTechs.map((t) => {
                    const isActive =
                      selectedTech.toLowerCase() === t.name.toLowerCase();
                    return (
                      <button
                        key={t.name}
                        type="button"
                        onClick={() => setSelectedTech(isActive ? "All" : t.name)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          isActive
                            ? "bg-accent text-accent-ink"
                            : "bg-surface-2 text-muted hover:text-ink"
                        }`}
                      >
                        {t.name} ({t.count})
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 sm:w-64">
                  <div className="relative flex-1">
                    <Search
                      className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      strokeWidth={1.75}
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search in saved"
                      aria-label="Search saved projects"
                      className="w-full h-9 pl-8 pr-3 rounded-xl bg-page border border-line text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors"
                    />
                  </div>
                  {(selectedTech !== "All" || searchQuery.trim() !== "") && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTech("All");
                        setSearchQuery("");
                      }}
                      aria-label="Clear filters"
                      className="w-9 h-9 rounded-xl bg-surface-2 border border-line text-muted hover:text-ink flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Grid */}
            {savedProjects.length === 0 ? (
              <SavedProjectsEmptyState />
            ) : filteredProjects.length === 0 ? (
              <div className="bg-surface border border-line rounded-2xl p-10 text-center space-y-2.5">
                <p className="text-sm font-semibold text-ink">
                  No matching saved projects
                </p>
                <p className="text-xs text-muted">
                  Clear your search or tech filter to see all saved projects.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTech("All");
                    setSearchQuery("");
                  }}
                  className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Reset Filters</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
                {filteredProjects.map((project) => (
                  <SavedProjectCard
                    key={project._id}
                    project={project}
                    onRemove={handleRemove}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Rail */}
          <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-6">
            {/* Summary */}
            <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-accent" strokeWidth={1.75} />
                <h2 className="text-sm font-semibold text-ink">
                  Saved Summary
                </h2>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-page border border-line">
                <div>
                  <p className="text-xl font-semibold text-ink tabular-nums leading-none">
                    {savedProjects.length}
                  </p>
                  <p className="text-[11px] text-muted mt-1">Total Saved</p>
                </div>
                <div className="w-9 h-9 rounded-lg bg-accent-soft text-accent flex items-center justify-center">
                  <Bookmark className="w-4 h-4 fill-current" strokeWidth={1.75} />
                </div>
              </div>

              {topTechs.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {topTechs.map((tech) => (
                    <div
                      key={tech.name}
                      className="flex items-center justify-between text-xs py-1 border-b border-line last:border-b-0"
                    >
                      <span className="text-muted flex items-center gap-2">
                        <Code2 className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                        {tech.name}
                      </span>
                      <span className="font-semibold text-ink tabular-nums">
                        {tech.count}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Pro Tip CTA */}
            <section className="relative rounded-2xl overflow-hidden border border-line bg-surface min-h-[180px] flex flex-col justify-end">
              <Image
                src="/assets/notifications/stay-connected.jpg"
                alt="Explore more projects"
                fill
                sizes="320px"
                className="object-cover object-right-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/85 to-transparent dark:from-surface dark:via-surface/85 dark:to-surface/20" />
              <div className="relative z-10 p-4 space-y-2.5">
                <div>
                  <h3 className="text-sm font-semibold text-ink">Pro Tip</h3>
                  <p className="text-xs text-muted mt-0.5 leading-relaxed max-w-[200px]">
                    Keep exploring and bookmark inspiring projects for reference.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => router.push("/projects/explore")}
                  className="w-full h-9 rounded-xl bg-ink text-page dark:bg-accent dark:text-accent-ink text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <span>Explore Projects</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                </button>
              </div>
            </section>
          </aside>
        </motion.div>

        <ConfirmDialog
          isOpen={!!projectToRemove}
          onClose={() => setProjectToRemove(null)}
          onConfirm={confirmRemove}
          title="Remove from saved?"
          message="This project will be removed from your saved list. You can always save it again later."
          confirmLabel="Remove"
          variant="danger"
        />
      </div>
    </div>
  );
}
