"use client";

import React from "react";
import Image from "next/image";
import { Users2, Layers, MessageSquare } from "lucide-react";

export default function UsersHero({ totalUsers = 0, totalProjects = 0, totalReviews = 0 }) {
  const highlights = [
    { label: "Developers", value: totalUsers, icon: Users2 },
    { label: "Projects Shared", value: totalProjects, icon: Layers },
    { label: "Reviews Given", value: totalReviews, icon: MessageSquare },
  ];

  return (
    <section className="relative rounded-2xl overflow-hidden border border-line bg-surface min-h-[188px] flex items-center">
      <div className="absolute inset-0 pointer-events-none select-none">
        <Image
          src="/assets/users/light/hero-banner.jpg"
          alt=""
          fill
          priority
          quality={95}
          sizes="(max-width: 1280px) 100vw, 1100px"
          className="object-cover object-[right_62%] dark:hidden"
        />
        <Image
          src="/assets/users/dark/hero-banner.jpg"
          alt=""
          fill
          priority
          quality={95}
          sizes="(max-width: 1280px) 100vw, 1100px"
          className="object-cover object-[right_62%] hidden dark:block"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-surface from-15% via-surface/70 via-35% to-transparent to-55% dark:from-surface dark:from-15% dark:via-surface/70 dark:via-35% dark:to-transparent dark:to-55%" />
      </div>

      <div className="relative z-10 p-5 sm:p-6 md:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 w-full">
        <div className="space-y-3 max-w-xl">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-accent-soft text-accent text-xs font-medium">
            Developer Community
          </span>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-ink leading-tight">
              Discover Amazing Developers
            </h1>
            <p className="text-sm text-muted leading-relaxed">
              Connect with builders, explore their projects, and exchange honest code reviews.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-surface/90 border border-line flex items-center justify-center text-accent">
                    <Icon className="w-4 h-4" strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink tabular-nums leading-none">
                      {Number(item.value).toLocaleString()}
                    </p>
                    <p className="text-[11px] text-muted mt-0.5">{item.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <blockquote className="hidden xl:block max-w-[200px] text-xs text-ink/80 dark:text-white/85 leading-relaxed mr-36">
          &ldquo;Great developers build great things.&rdquo;
          <footer className="mt-1 text-[11px] font-medium text-muted">
            DevReview
          </footer>
        </blockquote>
      </div>
    </section>
  );
}
