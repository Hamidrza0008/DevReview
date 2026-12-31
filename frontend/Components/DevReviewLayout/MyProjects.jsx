"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AlertCircle, FolderGit2, Plus, RotateCcw } from "lucide-react";
import { getMyProjects } from "@/services/getMyProjectsApi";
import { toggleLikes } from "@/services/toggleLikesApi";

import MyProjectsHero from "./my-projects/MyProjectsHero";
import MyProjectsFilters from "./my-projects/MyProjectsFilters";
import MyProjectCard from "./my-projects/MyProjectCard";
import MyProjectsRightRail from "./my-projects/MyProjectsRightRail";
import MyProjectsSkeleton from "./my-projects/MyProjectsSkeleton";

export default function MyProjects() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [projects, setProjects] = useState([]);
  const [retrying, setRetrying] = useState(false);

  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTech, setSelectedTech] = useState("All");

  const fetchProjects = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      const res = await getMyProjects();
      if (res && res.projects) {
        setProjects(res.projects);
        setError(null);
      } else {
        setError("Failed to load projects.");
      }
    } catch {
      setError("Failed to load projects. Please try again.");
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      fetchProjects(true);
    }, 0);
    return () => clearTimeout(id);
  }, [fetchProjects]);

  const handleRetry = async () => {
    setRetrying(true);
    await fetchProjects(true);
    setRetrying(false);
  };

  const handleLike = async (id) => {
    await toggleLikes(id);
    fetchProjects(false);
  };

  const counts = useMemo(() => {
    return {
      all: projects.length,
      live: projects.filter((p) => Boolean(p.liveUrl?.trim())).length,
      repo: projects.filter((p) => Boolean(p.githubUrl?.trim())).length,
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return projects.filter((p) => {
      if (activeTab === "live" && !p.liveUrl?.trim()) return false;
      if (activeTab === "repo" && !p.githubUrl?.trim()) return false;

      if (
        selectedTech !== "All" &&
        !p.techStack?.some((t) => t.toLowerCase() === selectedTech.toLowerCase())
      ) {
        return false;
      }

      if (query) {
        const matches =
          p.title?.toLowerCase().includes(query) ||
          p.description?.toLowerCase().includes(query) ||
          p.techStack?.some((t) => t.toLowerCase().includes(query));
        if (!matches) return false;
      }

      return true;
    });
  }, [projects, activeTab, selectedTech, searchQuery]);

  const handleClearFilters = () => {
    setActiveTab("all");
    setSearchQuery("");
    setSelectedTech("All");
  };

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased">
      <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
        {loading ? (
          <MyProjectsSkeleton />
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
              onClick={handleRetry}
              disabled={retrying}
              className="px-4 py-2 bg-accent text-accent-ink text-xs font-medium rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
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
              <MyProjectsHero />

              <MyProjectsFilters
                activeTab={activeTab}
                onTabChange={setActiveTab}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedTech={selectedTech}
                onClearFilters={handleClearFilters}
                counts={counts}
              />

              {projects.length === 0 ? (
                <div className="bg-surface border border-dashed border-line rounded-2xl p-10 text-center space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center mx-auto">
                    <FolderGit2 className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-ink">
                      No projects published yet
                    </h3>
                    <p className="text-xs text-muted max-w-sm mx-auto">
                      Upload your first project to showcase your work and get peer reviews.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push("/projects/create")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>Upload Project</span>
                  </button>
                </div>
              ) : filteredProjects.length === 0 ? (
                <div className="bg-surface border border-line rounded-2xl p-10 text-center space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center mx-auto">
                    <FolderGit2 className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-ink">
                      No matching projects
                    </h3>
                    <p className="text-xs text-muted max-w-sm mx-auto">
                      Clear your search or technology filter to view all your projects.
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
                  {filteredProjects.map((project) => (
                    <MyProjectCard
                      key={project._id}
                      project={project}
                      onLike={handleLike}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Right Rail */}
            <div className="lg:col-span-3">
              <MyProjectsRightRail
                projects={projects}
                selectedTech={selectedTech}
                onSelectTech={setSelectedTech}
              />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
