"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Users } from "lucide-react";

export default function CommunityFooterCards() {
  const router = useRouter();

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      {/* Join the Community Banner */}
      <div className="lg:col-span-8 bg-surface border border-line rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-ink">Join the Community</h2>
            <p className="text-xs text-muted mt-0.5 leading-relaxed">
              Connect with developers, share your work, get honest reviews, and grow together.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => router.push("/users/explore")}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-ink text-page dark:bg-accent dark:text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer shrink-0"
        >
          <span>Explore Users</span>
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
        </button>
      </div>

      {/* Quote Card */}
      <div className="lg:col-span-4 relative rounded-2xl overflow-hidden border border-line bg-surface min-h-[104px] flex items-center">
        <Image
          src="/assets/dashboard/quote-card.jpg"
          alt="Mountain vista at sunrise"
          fill
          sizes="(max-width: 1024px) 100vw, 400px"
          className="object-cover object-right opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07151A]/90 via-[#0A1D22]/65 to-transparent" />
        <div className="relative z-10 p-5 max-w-[260px]">
          <p className="text-xs font-medium text-white leading-relaxed">
            &ldquo;Small steps every day lead to big results.&rdquo;
          </p>
          <p className="text-[11px] text-white/75 mt-1">DevReview Community</p>
        </div>
      </div>
    </section>
  );
}
