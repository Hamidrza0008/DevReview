"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, MessageSquareText, Star } from "lucide-react";

function formatRelativeTime(dateInput) {
  if (!dateInput) return "";
  const diffMs = Date.now() - new Date(dateInput).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateInput).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function RecentFeedbackCard({ reviews = [] }) {
  const router = useRouter();
  const visibleReviews = reviews.slice(0, 3);

  return (
    <section className="bg-surface border border-line rounded-2xl p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <MessageSquareText className="w-4 h-4 text-accent" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-ink">Recent Feedback</h2>
        </div>
        <button
          type="button"
          onClick={() => router.push("/review")}
          className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline cursor-pointer"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {visibleReviews.length === 0 ? (
        <div className="flex-1 rounded-xl border border-dashed border-line bg-page/60 p-6 flex flex-col items-center justify-center text-center space-y-2">
          <Star className="w-6 h-6 text-muted" strokeWidth={1.5} />
          <p className="text-sm font-medium text-ink">No feedback received yet</p>
          <p className="text-xs text-muted max-w-xs">
            Reviews from other developers on your projects will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3 flex-1">
          {visibleReviews.map((item, idx) => {
            const reviewerName = item.user?.name || "Community Member";
            const reviewerHandle = item.user?.username ? `@${item.user.username}` : "";
            const initials = reviewerName.substring(0, 2).toUpperCase();
            const projectTitle = item.project?.title || "Project";

            return (
              <div
                key={item._id || idx}
                onClick={() => item.project?._id && router.push(`/projects/${item.project._id}`)}
                role={item.project?._id ? "button" : undefined}
                tabIndex={item.project?._id ? 0 : undefined}
                onKeyDown={(e) => {
                  if (item.project?._id && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    router.push(`/projects/${item.project._id}`);
                  }
                }}
                className={`p-3 rounded-xl border border-line bg-page/50 space-y-2 transition-colors ${
                  item.project?._id ? "cursor-pointer hover:border-accent/40" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-accent-soft text-accent text-xs font-semibold flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-semibold text-ink truncate">
                          {reviewerName}
                        </span>
                        {reviewerHandle && (
                          <span className="text-[11px] text-muted truncate">
                            {reviewerHandle}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, sIdx) => (
                            <Star
                              key={sIdx}
                              className={`w-3 h-3 ${
                                sIdx < (item.rating || 0)
                                  ? "text-star fill-star"
                                  : "text-line"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[11px] text-muted tabular-nums">
                          {(item.rating ?? 0).toFixed(1)}
                        </span>
                        {item.createdAt && (
                          <span className="text-[11px] text-muted">
                            · {formatRelativeTime(item.createdAt)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 rounded-md bg-accent-soft text-accent text-[11px] font-medium truncate max-w-[110px] shrink-0">
                    {projectTitle}
                  </span>
                </div>

                <p className="text-xs text-muted leading-relaxed line-clamp-2">
                  {item.review}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
