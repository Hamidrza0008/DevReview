"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Heart,
  MessageSquare,
  Bookmark,
  ArrowRight,
  ExternalLink,
  GitBranch,
} from "lucide-react";
import { getProjectLikesCount, getProjectReviewsCount } from "@/utils/projectCounts";
import { getSafeExternalUrl } from "@/utils/safeUrl";

export default function ExploreProjectCard({
  project,
  onLike,
  onSave,
}) {
  const router = useRouter();
  const ownerName = project.owner?.name || "Developer";
  const ownerUsername = project.owner?.username;
  const ownerAvatar =
    project.owner?.profileImage ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(ownerName)}&background=0D7A82&color=fff`;

  const likesCount = getProjectLikesCount(project);
  const reviewsCount = getProjectReviewsCount(project);

  return (
    <article
      onClick={() => router.push(`/projects/${project._id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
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

        {/* Bookmark button */}
        <button
          type="button"
          onClick={(e) => onSave(e, project._id)}
          aria-label={project.isSaved ? "Remove bookmark" : "Save project"}
          title={project.isSaved ? "Saved" : "Save project"}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
            project.isSaved
              ? "bg-accent text-accent-ink border-accent"
              : "bg-surface/90 text-ink border-line hover:bg-surface"
          }`}
        >
          <Bookmark
            className={`w-4 h-4 ${project.isSaved ? "fill-current" : ""}`}
            strokeWidth={1.75}
          />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3.5">
        <div className="space-y-2.5">
          {/* Author Row */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (ownerUsername) router.push(`/users/${ownerUsername}`);
              }}
              className="flex items-center gap-2 min-w-0 text-left hover:opacity-85 transition-opacity cursor-pointer"
            >
              <Image
                src={ownerAvatar}
                alt={ownerName}
                width={28}
                height={28}
                className="w-7 h-7 rounded-full object-cover ring-1 ring-line shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-ink truncate leading-tight">
                  {ownerName}
                </p>
                {ownerUsername && (
                  <p className="text-[11px] text-muted truncate leading-tight">
                    @{ownerUsername}
                  </p>
                )}
              </div>
            </button>

            <div className="flex items-center gap-1 shrink-0">
              {getSafeExternalUrl(project.githubUrl) && (
                <a
                  href={getSafeExternalUrl(project.githubUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  aria-label="GitHub repository"
                  title="GitHub Repository"
                  className="w-7 h-7 rounded-lg border border-line bg-page flex items-center justify-center text-muted hover:text-ink transition-colors"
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
                  className="w-7 h-7 rounded-lg border border-line bg-page flex items-center justify-center text-muted hover:text-accent transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                </a>
              )}
            </div>
          </div>

          {/* Title & Description */}
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-ink truncate group-hover:text-accent transition-colors">
              {project.title}
            </h3>
            <p className="text-xs text-muted leading-relaxed line-clamp-2">
              {project.description || "No description provided."}
            </p>
          </div>

          {/* Tech Stack Tags */}
          {project.techStack?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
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
              onClick={(e) => onLike(e, project._id)}
              aria-label={project.isLiked ? "Unlike project" : "Like project"}
              className={`inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                project.isLiked ? "text-like font-medium" : "hover:text-like"
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${project.isLiked ? "fill-current" : ""}`}
                strokeWidth={1.75}
              />
              <span>{likesCount}</span>
            </button>

            <span className="inline-flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
              <span>{reviewsCount}</span>
            </span>
          </div>

          <span className="w-7 h-7 rounded-lg bg-accent-soft text-accent flex items-center justify-center group-hover:bg-accent group-hover:text-accent-ink transition-colors">
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
          </span>
        </div>
      </div>
    </article>
  );
}
