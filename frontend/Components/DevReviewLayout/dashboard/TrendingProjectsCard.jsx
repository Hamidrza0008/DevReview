"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Compass, Flame } from "lucide-react";
import { getProjectLikesCount, getProjectReviewsCount } from "@/utils/projectCounts";

export default function TrendingProjectsCard({ projects = [] }) {
  const router = useRouter();
  const visible = projects.slice(0, 4);

  return (
    <section className="bg-surface border border-line rounded-2xl p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-accent" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-ink">Trending Projects</h2>
        </div>
        <button
          type="button"
          onClick={() => router.push("/projects/explore")}
          className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline cursor-pointer"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-page/60 p-5 text-center space-y-2">
          <Compass className="w-5 h-5 text-muted mx-auto" strokeWidth={1.5} />
          <p className="text-xs text-muted">No community projects found yet.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visible.map((project, idx) => (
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
  );
}
