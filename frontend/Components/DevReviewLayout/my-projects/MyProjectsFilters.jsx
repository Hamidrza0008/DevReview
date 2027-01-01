"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Search, Plus, RotateCcw } from "lucide-react";

export default function MyProjectsFilters({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  selectedTech,
  onClearFilters,
  counts,
}) {
  const router = useRouter();

  const tabs = [
    { value: "all", label: "All Projects", count: counts.all },
    { value: "live", label: "Live Demo", count: counts.live },
    { value: "repo", label: "Open Source", count: counts.repo },
  ];

  const hasFilter =
    activeTab !== "all" || searchQuery.trim() !== "" || selectedTech !== "All";

  return (
    <section className="bg-surface border border-line rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => onTabChange(tab.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1.5 ${
                isActive
                  ? "bg-accent text-accent-ink"
                  : "bg-surface-2 text-muted hover:text-ink"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[11px] tabular-nums ${
                  isActive ? "text-accent-ink/80" : "text-muted"
                }`}
              >
                ({tab.count})
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 lg:max-w-md">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search your projects"
            aria-label="Search your projects"
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-page border border-line text-base sm:text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasFilter && (
            <button
              type="button"
              onClick={onClearFilters}
              className="h-9 px-3 rounded-xl bg-surface-2 border border-line text-xs font-medium text-muted hover:text-ink inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Clear</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => router.push("/projects/create")}
            className="h-9 px-3.5 rounded-xl bg-accent text-accent-ink text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Project</span>
          </button>
        </div>
      </div>
    </section>
  );
}
