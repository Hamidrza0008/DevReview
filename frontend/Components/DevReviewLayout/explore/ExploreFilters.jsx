"use client";

import React from "react";
import { Search, RotateCcw, ArrowUpDown } from "lucide-react";

export const EXPLORE_CATEGORIES = [
  "All",
  "Full Stack",
  "Frontend",
  "Backend",
  "MERN",
  "React",
  "Next.js",
  "Node.js",
  "TypeScript",
  "Tailwind",
];

export const SORT_OPTIONS = [
  { value: "latest", label: "Latest" },
  { value: "most_liked", label: "Most Liked" },
  { value: "most_reviewed", label: "Most Reviewed" },
];

export default function ExploreFilters({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  onClearFilters,
  resultCount,
}) {
  const hasActiveFilter =
    searchQuery.trim() !== "" || selectedCategory !== "All" || sortBy !== "latest";

  return (
    <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {EXPLORE_CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                isActive
                  ? "bg-accent text-accent-ink"
                  : "bg-surface-2 text-muted hover:text-ink"
              }`}
            >
              {category === "All" ? "All Projects" : category}
            </button>
          );
        })}
      </div>

      {/* Search + Sort + Clear */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.75}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search projects by name, tech stack, or description"
            aria-label="Search projects"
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
              aria-label="Sort projects"
              className="h-9 pl-8 pr-7 rounded-xl bg-page border border-line text-base sm:text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent cursor-pointer"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Sort: {opt.label}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={onClearFilters}
              className="h-9 px-3 rounded-xl bg-surface-2 border border-line text-xs font-medium text-muted hover:text-ink inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Clear</span>
            </button>
          )}

          <span className="hidden md:inline-flex text-xs text-muted tabular-nums pl-1">
            {resultCount} shown
          </span>
        </div>
      </div>
    </section>
  );
}
