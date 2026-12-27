"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Bookmark, Code2, Heart, MessageSquare, Trash2 } from "lucide-react";
import { getProjectLikesCount, getProjectReviewsCount } from "@/utils/projectCounts";

export function SavedProjectsEmptyState() {
  const router = useRouter();

  return (
    <div className="bg-surface border border-dashed border-line rounded-2xl p-10 text-center space-y-3">
      <div className="w-11 h-11 bg-accent-soft text-accent rounded-xl flex items-center justify-center mx-auto">
        <Bookmark className="w-5 h-5" strokeWidth={1.75} />
      </div>
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-ink">No Saved Projects</h3>
        <p className="text-xs text-muted max-w-sm mx-auto leading-relaxed">
          Projects you bookmark while exploring will appear here for quick access.
        </p>
      </div>
      <button
        type="button"
        onClick={() => router.push("/projects/explore")}
        className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
      >
        Explore Projects
      </button>
    </div>
  );
}

export default function SavedProjectCard({ project, onRemove, onUnsave }) {
  const router = useRouter();
  const removeHandler = onRemove || onUnsave;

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
        {project.thumbnail ? (
          <Image
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            src={project.thumbnail}
            alt={project.title}
          />
        ) : (
          <div className="flex items-center justify-center h-full text-muted">
            <Code2 className="w-7 h-7 opacity-40" strokeWidth={1.5} />
          </div>
        )}

        <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-accent text-accent-ink text-[11px] font-medium">
          <Bookmark className="w-3 h-3 fill-current" strokeWidth={2} />
          <span>Saved</span>
        </span>
      </div>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3.5">
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-ink truncate group-hover:text-accent transition-colors">
            {project.title}
          </h3>
          <p className="text-xs text-muted leading-relaxed line-clamp-2">
            {project.description || "No description provided for this project."}
          </p>

          {(project.techStack || []).length > 0 && (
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
            <span className="inline-flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-like" strokeWidth={1.75} />
              {getProjectLikesCount(project)}
            </span>
            <span className="inline-flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
              {getProjectReviewsCount(project)}
            </span>
          </div>

          {removeHandler && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeHandler(e, project._id);
              }}
              aria-label={`Remove ${project.title} from saved`}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-danger hover:bg-danger/10 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
