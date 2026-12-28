"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Flame,
  Code2,
  BarChart3,
  Plus,
} from "lucide-react";
import { getProjectLikesCount, getProjectReviewsCount } from "@/utils/projectCounts";

export default function ExploreRightRail({
  projects = [],
  stats = null,
  selectedCategory,
  onSelectTech,
}) {
  const router = useRouter();

  const trending = useMemo(() => {
    return [...projects]
      .sort((a, b) => {
        const scoreA = getProjectLikesCount(a) * 2 + getProjectReviewsCount(a) * 3;
        const scoreB = getProjectLikesCount(b) * 2 + getProjectReviewsCount(b) * 3;
        return scoreB - scoreA;
      })
      .slice(0, 5);
  }, [projects]);

  const topTechStacks = useMemo(() => {
    const counts = new Map();
    for (const project of projects) {
      for (const rawTech of project.techStack || []) {
        const tech = String(rawTech).trim();
        if (!tech) continue;
        counts.set(tech, (counts.get(tech) || 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([name, count]) => ({ name, count }));
  }, [projects]);

  const statRows = [
    { label: "Developers", value: stats?.totalUsers ?? stats?.developers ?? 0 },
    { label: "Projects", value: stats?.totalProjects ?? stats?.projects ?? 0 },
    { label: "Reviews", value: stats?.totalReviews ?? stats?.reviews ?? 0 },
    { label: "Likes", value: stats?.totalLikes ?? stats?.likes ?? 0 },
  ];

  return (
    <aside className="space-y-4 lg:sticky lg:top-6">
      {/* Trending Projects */}
      <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-accent" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-ink">Trending Projects</h2>
        </div>

        {trending.length === 0 ? (
          <p className="text-xs text-muted py-2">No trending projects yet.</p>
        ) : (
          <div className="space-y-2">
            {trending.map((project, idx) => (
              <div
                key={project._id || idx}
                onClick={() => router.push(`/projects/${project._id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    router.push(`/projects/${project._id}`);
                  }
                }}
                className="flex items-center justify-between gap-2.5 p-2 rounded-xl hover:bg-surface-2 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 h-5 rounded-md bg-surface-2 text-[11px] font-medium text-muted flex items-center justify-center shrink-0 tabular-nums">
                    {idx + 1}
                  </span>
                  <div className="relative w-9 h-9 rounded-lg overflow-hidden border border-line bg-surface-2 shrink-0">
                    <Image
                      src={
                        project.thumbnail ||
                        "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=200&q=80"
                      }
                      alt={project.title}
                      fill
                      sizes="36px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-ink truncate group-hover:text-accent transition-colors">
                      {project.title}
                    </p>
                    <p className="text-[11px] text-muted truncate tabular-nums">
                      {getProjectLikesCount(project)} likes · {getProjectReviewsCount(project)} reviews
                    </p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-md bg-accent-soft text-accent text-[10px] font-medium shrink-0">
                  View
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Top Tech Stacks */}
      <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-accent" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-ink">Top Tech Stacks</h2>
        </div>

        {topTechStacks.length === 0 ? (
          <p className="text-xs text-muted">Tags will appear as projects load.</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {topTechStacks.map((tech) => {
              const isSelected =
                selectedCategory.toLowerCase() === tech.name.toLowerCase();
              return (
                <button
                  key={tech.name}
                  type="button"
                  onClick={() => onSelectTech(isSelected ? "All" : tech.name)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-accent text-accent-ink border-accent font-medium"
                      : "bg-page border-line text-ink hover:border-accent/40"
                  }`}
                >
                  <span>{tech.name}</span>
                  <span
                    className={`text-[10px] tabular-nums ${
                      isSelected ? "text-accent-ink/80" : "text-muted"
                    }`}
                  >
                    {tech.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Platform Stats */}
      {stats && (
        <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-accent" strokeWidth={1.75} />
            <h2 className="text-sm font-semibold text-ink">Platform Stats</h2>
          </div>

          <div className="space-y-2">
            {statRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between text-xs py-1 border-b border-line last:border-b-0"
              >
                <span className="text-muted">{row.label}</span>
                <span className="font-semibold text-ink tabular-nums">
                  {Number(row.value).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Submit Project CTA */}
      <section className="relative rounded-2xl overflow-hidden border border-line bg-surface">
        <div className="relative h-28 w-full">
          <Image
            src="/assets/explore/submit-cta.jpg"
            alt="Submit your project"
            fill
            sizes="320px"
            className="object-cover object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06151C]/92 via-[#0B2029]/75 to-transparent" />
          <div className="relative z-10 p-4 h-full flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">Have a project?</h3>
              <p className="text-[11px] text-white/80 mt-0.5 max-w-[165px]">
                Share it with the community and get peer reviews.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => router.push("/projects/create")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Submit Project</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </aside>
  );
}
