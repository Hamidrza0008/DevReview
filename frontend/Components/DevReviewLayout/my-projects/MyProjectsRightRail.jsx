"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  FolderGit2,
  Globe,
  Heart,
  MessageSquare,
  Zap,
  Plus,
  Compass,
  Bookmark,
  Star,
  Code2,
  ArrowRight,
} from "lucide-react";
import { getProjectLikesCount, getProjectReviewsCount } from "@/utils/projectCounts";

export default function MyProjectsRightRail({
  projects = [],
  selectedTech,
  onSelectTech,
}) {
  const router = useRouter();

  const stats = useMemo(() => {
    const liveCount = projects.filter((p) => p.liveUrl?.trim()).length;
    const totalLikes = projects.reduce((sum, p) => sum + getProjectLikesCount(p), 0);
    const totalReviews = projects.reduce((sum, p) => sum + getProjectReviewsCount(p), 0);
    return [
      { label: "Total Projects", value: projects.length, icon: FolderGit2 },
      { label: "Live Demos", value: liveCount, icon: Globe },
      { label: "Total Likes", value: totalLikes, icon: Heart },
      { label: "Reviews Received", value: totalReviews, icon: MessageSquare },
    ];
  }, [projects]);

  const topTechs = useMemo(() => {
    const counts = new Map();
    for (const project of projects) {
      for (const raw of project.techStack || []) {
        const t = String(raw).trim();
        if (!t) continue;
        counts.set(t, (counts.get(t) || 0) + 1);
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({ name, count }));
  }, [projects]);

  const quickActions = [
    { label: "Create New Project", icon: Plus, href: "/projects/create" },
    { label: "Explore Projects", icon: Compass, href: "/projects/explore" },
    { label: "Saved Projects", icon: Bookmark, href: "/projects/saved" },
    { label: "Get Feedback", icon: Star, href: "/review" },
  ];

  return (
    <aside className="space-y-4 lg:sticky lg:top-6">
      {/* Project Stats */}
      <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <FolderGit2 className="w-4 h-4 text-accent" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-ink">Project Stats</h2>
        </div>

        <div className="space-y-2.5">
          {stats.map((st) => {
            const Icon = st.icon;
            return (
              <div key={st.label} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-accent-soft text-accent flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink tabular-nums leading-tight">
                    {st.value}
                  </p>
                  <p className="text-[11px] text-muted">{st.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quick Actions */}
      <section className="bg-surface border border-line rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center gap-2 mb-1">
          <Zap className="w-4 h-4 text-accent" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-ink">Quick Actions</h2>
        </div>

        <div className="space-y-1.5">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.label}
                type="button"
                onClick={() => router.push(act.href)}
                className="w-full h-9 px-3 rounded-xl bg-page border border-line text-xs font-medium text-ink hover:border-accent/40 hover:text-accent flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Icon className="w-3.5 h-3.5 text-muted" strokeWidth={1.75} />
                <span className="truncate">{act.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Top Technologies */}
      <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-accent" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-ink">Top Technologies</h2>
        </div>

        {topTechs.length === 0 ? (
          <p className="text-xs text-muted">No technologies indexed yet.</p>
        ) : (
          <div className="space-y-1.5">
            {topTechs.map((tech) => {
              const isSelected =
                selectedTech.toLowerCase() === tech.name.toLowerCase();
              return (
                <button
                  key={tech.name}
                  type="button"
                  onClick={() => onSelectTech(isSelected ? "All" : tech.name)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-accent text-accent-ink font-medium"
                      : "text-ink hover:bg-surface-2"
                  }`}
                >
                  <span className="truncate">{tech.name}</span>
                  <span
                    className={`tabular-nums text-[11px] ${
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

      {/* Quote CTA Card */}
      <section
        onClick={() => router.push("/projects/create")}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            router.push("/projects/create");
          }
        }}
        className="relative h-28 rounded-2xl overflow-hidden border border-line cursor-pointer group"
      >
        <Image
          src="/assets/dashboard/quote-card.jpg"
          alt="Keep building"
          fill
          sizes="320px"
          className="object-cover object-right transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06151C]/90 via-[#0B2029]/65 to-transparent" />
        <div className="relative z-10 p-4 h-full flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-white leading-snug">
              Keep building,
              <br />
              keep growing
            </p>
          </div>
          <span className="w-7 h-7 rounded-full bg-accent text-accent-ink flex items-center justify-center shrink-0">
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
          </span>
        </div>
      </section>
    </aside>
  );
}
