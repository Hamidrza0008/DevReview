"use client";

import React from "react";
import { Search, ArrowUpDown, RotateCcw } from "lucide-react";

export const USER_TABS = [
  { value: "all", label: "All Users" },
  { value: "top", label: "Top Creators" },
  { value: "following", label: "Following" },
];

export const USER_SORT_OPTIONS = [
  { value: "most_projects", label: "Most Projects" },
  { value: "top_rated", label: "Top Reviewed" },
  { value: "newest", label: "Newest" },
];

export default function UsersFilters({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onClearAll,
  resultCount,
}) {
  return (
    <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {USER_TABS.map((tab) => {
            const isActive = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => onTabChange(tab.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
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

        {/* Search + Sort + Clear */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 lg:max-w-lg">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search users by name, skills, or role"
              aria-label="Search developers"
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-page border border-line text-base sm:text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex items-center">
              <ArrowUpDown
                className="w-3.5 h-3.5 text-muted absolute left-2.5 pointer-events-none"
                strokeWidth={1.75}
              />
              <select
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value)}
                aria-label="Sort developers"
                className="h-9 pl-8 pr-7 rounded-xl bg-page border border-line text-base sm:text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent cursor-pointer"
              >
                {USER_SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    Sort: {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearAll}
                className="h-9 px-3 rounded-xl bg-surface-2 border border-line text-xs font-medium text-muted hover:text-ink inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Clear</span>
              </button>
            )}

            <span className="hidden xl:inline-flex text-xs text-muted tabular-nums">
              {resultCount}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
