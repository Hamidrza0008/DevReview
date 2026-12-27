"use client";

import React from "react";
import Image from "next/image";

export default function MyProjectsHero() {
  return (
    <section className="relative rounded-2xl overflow-hidden border border-line bg-surface min-h-[168px] flex items-center">
      <div className="absolute inset-0 pointer-events-none select-none">
        <Image
          src="/assets/dashboard/light/hero-banner.jpg"
          alt=""
          fill
          priority
          quality={95}
          sizes="(max-width: 1280px) 100vw, 1100px"
          className="object-cover object-[right_64%] dark:hidden"
        />
        <Image
          src="/assets/dashboard/dark/hero-banner.jpg"
          alt=""
          fill
          priority
          quality={95}
          sizes="(max-width: 1280px) 100vw, 1100px"
          className="object-cover object-[right_64%] hidden dark:block"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-surface from-15% via-surface/70 via-35% to-transparent to-55% dark:from-surface dark:from-15% dark:via-surface/70 dark:via-35% dark:to-transparent dark:to-55%" />
      </div>

      <div className="relative z-10 p-5 sm:p-6 md:p-7 flex items-center justify-between gap-6 w-full">
        <div className="space-y-2.5 max-w-lg">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-accent-soft text-accent text-xs font-medium">
            Your Projects
          </span>
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-ink leading-tight">
            My Projects
          </h1>
          <p className="text-sm text-muted leading-relaxed">
            Build something great. Share your work, get feedback, and grow with the community.
          </p>
        </div>

        <blockquote className="hidden xl:block max-w-[200px] text-xs text-ink/80 dark:text-white/85 leading-relaxed mr-36">
          &ldquo;Small steps deliver big results.&rdquo;
          <footer className="mt-1 text-[11px] font-medium text-muted">
            DevReview
          </footer>
        </blockquote>
      </div>
    </section>
  );
}
