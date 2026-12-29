"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Heart,
  MessageSquare,
  ArrowRight,
  ExternalLink,
  GitBranch,
  Pencil,
} from "lucide-react";
import { getProjectLikesCount, getProjectReviewsCount } from "@/utils/projectCounts";
import { getSafeExternalUrl } from "@/utils/safeUrl";

export default function MyProjectCard({ project, onLike }) {
  const router = useRouter();
  const likesCount = getProjectLikesCount(project);
  const reviewsCount = getProjectReviewsCount(project);
  const hasLive = Boolean(project.liveUrl && project.liveUrl.trim());
  const hasRepo = Boolean(project.githubUrl && project.githubUrl.trim());

  return (
    <article
      onClick={() => router.push(`/projects/${project._id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          router.push(`/projects/${project._id}`);
        }
      }}
      className="bg-surface border border-line rounded-2xl overflow-hidden flex flex-col justify-between h-full cursor-pointer group hover:border-accent/45 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {/* Thumbnail */}
      <div className="relative aspect-video w-full bg-surface-2 border-b border-line overflow-hidden">
        <Image
          src={
            project.thumbnail ||
            "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"
          }
          alt={project.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {hasLive && (
          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-accent text-accent-ink text-[11px] font-medium">
            Live
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3.5">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-semibold text-ink truncate group-hover:text-accent transition-colors">
              {project.title}
            </h3>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/projects/${project._id}/edit`);
              }}
              aria-label={`Edit ${project.title}`}
              title="Edit Project"
              className="w-7 h-7 rounded-lg border border-line bg-page flex items-center justify-center text-muted hover:text-ink hover:border-accent/40 transition-colors cursor-pointer shrink-0"
            >
              <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          <p className="text-xs text-muted leading-relaxed line-clamp-2">
            {project.description || "No description provided."}
          </p>

          {project.techStack?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {project.techStack.slice(0, 3).map((tech, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-accent-soft text-accent text-[11px] font-medium"
                >
                  {tech}
                </span>
              ))}
              {project.techStack.length > 3 && (
                <span className="px-2 py-0.5 rounded-md bg-surface-2 text-muted text-[11px]">
                  +{project.techStack.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-line">
          <div className="flex items-center gap-3 text-xs text-muted tabular-nums">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onLike(project._id);
              }}
              aria-label="Like project"
              className="inline-flex items-center gap-1.5 hover:text-like transition-colors cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 text-like" strokeWidth={1.75} />
              <span>{likesCount}</span>
            </button>

            <span className="inline-flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
              <span>{reviewsCount}</span>
            </span>

            {getSafeExternalUrl(project.githubUrl) && (
              <a
                href={getSafeExternalUrl(project.githubUrl)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                aria-label="GitHub repository"
                title="GitHub Repository"
                className="text-muted hover:text-ink transition-colors"
              >
                <GitBranch className="w-3.5 h-3.5" strokeWidth={1.75} />
              </a>
            )}
            {getSafeExternalUrl(project.liveUrl) && (
              <a
                href={getSafeExternalUrl(project.liveUrl)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                aria-label="Live demo"
                title="Live Demo"
                className="text-muted hover:text-accent transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
              </a>
            )}
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-medium text-accent group-hover:translate-x-0.5 transition-transform">
            <span>View Project</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
          </span>
        </div>
      </div>
    </article>
  );
}
