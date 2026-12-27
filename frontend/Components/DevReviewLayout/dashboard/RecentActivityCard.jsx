"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Activity, ArrowRight, Heart, MessageSquare, UserPlus } from "lucide-react";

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

function getActivityMeta(notif) {
  const actor = notif.sender?.name || notif.sender?.username || "A developer";
  const target = notif.project?.title || "";

  switch (notif.type) {
    case "like":
      return {
        icon: Heart,
        iconClass: "bg-like/10 text-like",
        title: `${actor} liked your project`,
        subtitle: target || "Project",
        href: notif.project?._id ? `/projects/${notif.project._id}` : "/notifications",
      };
    case "review":
      return {
        icon: MessageSquare,
        iconClass: "bg-accent-soft text-accent",
        title: `${actor} left a review`,
        subtitle: target || "Project",
        href: notif.project?._id ? `/projects/${notif.project._id}` : "/review",
      };
    case "follow":
      return {
        icon: UserPlus,
        iconClass: "bg-info/15 text-info",
        title: `${actor} started following you`,
        subtitle: notif.sender?.username ? `@${notif.sender.username}` : "New follower",
        href: notif.sender?.username ? `/users/${notif.sender.username}` : "/notifications",
      };
    default:
      return {
        icon: Activity,
        iconClass: "bg-surface-2 text-muted",
        title: notif.message || `${actor} interacted with your work`,
        subtitle: target || "Activity",
        href: "/notifications",
      };
  }
}

export default function RecentActivityCard({ notifications = [] }) {
  const router = useRouter();
  const visible = notifications.slice(0, 5);

  return (
    <section className="bg-surface border border-line rounded-2xl p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-accent" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-ink">Recent Activity</h2>
        </div>
        <button
          type="button"
          onClick={() => router.push("/notifications")}
          className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline cursor-pointer"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="flex-1 rounded-xl border border-dashed border-line bg-page/60 p-6 flex flex-col items-center justify-center text-center space-y-2">
          <Activity className="w-6 h-6 text-muted" strokeWidth={1.5} />
          <p className="text-sm font-medium text-ink">No recent activity</p>
          <p className="text-xs text-muted max-w-xs">
            Likes, new followers, and project reviews will show up in this timeline.
          </p>
        </div>
      ) : (
        <div className="relative space-y-3.5 flex-1">
          {/* Vertical timeline spine */}
          <div className="absolute left-3.5 top-2 bottom-2 w-px bg-line pointer-events-none" />

          {visible.map((notif, idx) => {
            const meta = getActivityMeta(notif);
            const Icon = meta.icon;

            return (
              <div
                key={notif._id || idx}
                onClick={() => router.push(meta.href)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    router.push(meta.href);
                  }
                }}
                className="relative flex items-start justify-between gap-3 cursor-pointer group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center shrink-0 ring-4 ring-surface ${meta.iconClass}`}
                  >
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-xs font-medium text-ink truncate group-hover:text-accent transition-colors">
                      {meta.title}
                    </p>
                    <p className="text-[11px] text-accent truncate mt-0.5">
                      {meta.subtitle}
                    </p>
                  </div>
                </div>

                <span className="text-[11px] text-muted shrink-0 pt-0.5 tabular-nums">
                  {formatRelativeTime(notif.createdAt)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
