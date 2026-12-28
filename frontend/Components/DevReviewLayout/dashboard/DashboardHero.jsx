"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Calendar, Code2, Plus, ArrowRight } from "lucide-react";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatToday() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function DashboardHero({ user }) {
  const router = useRouter();
  const firstName = user?.name?.split(" ")[0] || user?.username || "Developer";
  const roleLabel = user?.role || "Full Stack Developer";
  const bioText =
    user?.bio || "Keep building, keep sharing, and get real feedback from peers.";

  return (
    <section className="relative rounded-2xl overflow-hidden border border-line bg-surface min-h-[196px]">
      {/* Light & Dark theme HD hero artworks */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <Image
          src="/assets/dashboard/light/hero-banner.jpg"
          alt=""
          fill
          priority
          quality={95}
          sizes="(max-width: 1280px) 100vw, 1400px"
          className="object-cover object-[right_64%] dark:hidden"
        />
        <Image
          src="/assets/dashboard/dark/hero-banner.jpg"
          alt=""
          fill
          priority
          quality={95}
          sizes="(max-width: 1280px) 100vw, 1400px"
          className="object-cover object-[right_64%] hidden dark:block"
        />
        {/* Left-focused scrim: keeps left text crisp while keeping skyline & developer 100% vibrant */}
        <div className="absolute inset-0 bg-gradient-to-r from-surface from-15% via-surface/70 via-35% to-transparent to-55% dark:from-surface dark:from-15% dark:via-surface/70 dark:via-35% dark:to-transparent dark:to-55%" />
      </div>

      <div className="relative z-10 p-5 sm:p-6 md:p-7 flex flex-col lg:flex-row lg:items-start justify-between gap-5">
        <div className="space-y-3 max-w-lg">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-accent-soft text-accent text-xs font-medium">
            Developer Workspace
          </span>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-ink leading-tight">
              {getGreeting()}, {firstName}
            </h1>
            <p className="text-sm text-muted leading-relaxed line-clamp-2">
              {bioText}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface/95 border border-line text-xs text-ink font-medium">
              <Calendar className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
              <span>{formatToday()}</span>
              <span className="px-1.5 py-0.5 rounded-md bg-accent-soft text-accent text-[10px] font-medium">
                Today
              </span>
            </span>

            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface/95 border border-line text-xs text-ink font-medium">
              <Code2 className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
              <span>{roleLabel}</span>
            </span>
          </div>
        </div>

        <div className="flex items-start gap-6 shrink-0">
          <blockquote className="hidden xl:block max-w-[200px] text-xs text-ink/80 dark:text-white/85 leading-relaxed pt-2">
            &ldquo;The best developers are lifelong learners.&rdquo;
            <footer className="mt-1 text-[11px] font-medium text-muted">
              Keep building
            </footer>
          </blockquote>

          <button
            type="button"
            onClick={() => router.push("/projects/create")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ink text-page dark:bg-accent dark:text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
            <span>New Project</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>
    </section>
  );
}
