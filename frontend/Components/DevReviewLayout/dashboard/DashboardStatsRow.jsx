"use client";

import React from "react";
import {
  FolderGit2,
  Heart,
  Star,
  MessageSquare,
  Users,
  UserPlus,
} from "lucide-react";

export default function DashboardStatsRow({ stats, user }) {
  const items = [
    {
      label: "Projects",
      value: stats?.totalProjects ?? 0,
      icon: FolderGit2,
      iconBg: "bg-accent-soft text-accent",
    },
    {
      label: "Likes",
      value: stats?.totalLikes ?? 0,
      icon: Heart,
      iconBg: "bg-like/10 text-like",
    },
    {
      label: "Reviews Received",
      value: stats?.totalReceivedReviews ?? 0,
      icon: Star,
      iconBg: "bg-star/15 text-star",
    },
    {
      label: "Reviews Given",
      value: stats?.totalGivenReviews ?? 0,
      icon: MessageSquare,
      iconBg: "bg-accent-soft text-accent",
    },
    {
      label: "Followers",
      value: user?.followers?.length ?? 0,
      icon: Users,
      iconBg: "bg-info/15 text-info",
    },
    {
      label: "Following",
      value: user?.following?.length ?? 0,
      icon: UserPlus,
      iconBg: "bg-like/10 text-like",
    },
  ];

  return (
    <section
      aria-label="Account statistics"
      className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="bg-surface border border-line rounded-xl p-4 flex items-center gap-3.5 transition-colors hover:border-accent/35"
          >
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="text-xl font-semibold text-ink tabular-nums leading-tight">
                {item.value}
              </p>
              <p className="text-xs text-muted truncate mt-0.5">{item.label}</p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
