"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  FolderGit2,
  Heart,
  MessageSquare,
  Plus,
} from "lucide-react";
import { getProjectLikesCount, getProjectReviewsCount } from "@/utils/projectCounts";

export default function FeaturedProjectCard({ projects = [] }) {
  const router = useRouter();
  const featured = projects[0] || null;

  return (
    <section className="bg-surface border border-line rounded-2xl p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <FolderGit2 className="w-4 h-4 text-accent" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-ink">Featured Project</h2>
        </div>
        <button
          type="button"
          onClick={() => router.push("/projects/my")}
          className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline cursor-pointer"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {!featured ? (
        <div className="flex-1 rounded-xl border border-dashed border-line bg-page/60 p-6 flex flex-col items-center justify-center text-center space-y-3">
          <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center">
            <FolderGit2 className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-ink">No projects published yet</p>
            <p className="text-xs text-muted max-w-xs">
              Share your first project to showcase your stack and receive peer feedback.
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/projects/create")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Create Project</span>
          </button>
        </div>
      ) : (
        <div
          onClick={() => router.push(`/projects/${featured._id}`)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              router.push(`/projects/${featured._id}`);
            }
          }}
          className="flex-1 rounded-xl border border-line bg-page/50 p-4 flex flex-col sm:flex-row gap-4 cursor-pointer group hover:border-accent/40 transition-colors"
        >
          <div className="relative w-full sm:w-52 aspect-video sm:aspect-auto sm:h-40 rounded-lg overflow-hidden border border-line bg-surface-2 shrink-0">
            <Image
              src={
                featured.thumbnail ||
                "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"
              }
              alt={featured.title}
              fill
              sizes="(max-width: 640px) 100vw, 220px"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </div>

          <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-semibold text-ink truncate group-hover:text-accent transition-colors">
                  {featured.title}
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-accent-soft text-accent text-[11px] font-medium">
                  Latest
                </span>
              </div>

              <p className="text-xs text-muted leading-relaxed line-clamp-2">
                {featured.description || "Explore project details, architecture, and community reviews."}
              </p>

              {featured.techStack?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {featured.techStack.slice(0, 4).map((tech, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-surface border border-line text-[11px] text-muted font-medium"
                    >
                      {tech}
                    </span>
                  ))}
                  {featured.techStack.length > 4 && (
                    <span className="px-2 py-0.5 rounded-md bg-surface border border-line text-[11px] text-muted">
                      +{featured.techStack.length - 4}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-line">
              <div className="flex items-center gap-4 text-xs text-muted tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-like" strokeWidth={1.75} />
                  {getProjectLikesCount(featured)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                  {getProjectReviewsCount(featured)}
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-accent-ink text-xs font-medium">
                <span>View Project</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
