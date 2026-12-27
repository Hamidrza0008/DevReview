"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Trophy, ArrowUpRight } from "lucide-react";

export default function CommunityRankCard({ ranking }) {
  const router = useRouter();

  const hasRank = ranking && typeof ranking.rank === "number";

  return (
    <section
      onClick={() => router.push("/leaderboard")}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          router.push("/leaderboard");
        }
      }}
      className="bg-surface border border-line rounded-2xl p-5 flex flex-col justify-between gap-4 h-full cursor-pointer hover:border-accent/40 transition-colors group"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-accent" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-ink">Community Rank</h2>
        </div>
        <ArrowUpRight
          className="w-4 h-4 text-muted group-hover:text-accent transition-colors"
          strokeWidth={1.75}
        />
      </div>

      {hasRank ? (
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-3xl font-semibold text-ink tabular-nums leading-none">
              #{ranking.rank}
            </p>
            <p className="text-xs text-muted mt-1.5">
              Developer Leaderboard
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-accent-soft text-accent text-right">
            <p className="text-xs font-semibold tabular-nums">
              {ranking.score ?? 0} pts
            </p>
            <p className="text-[10px] opacity-80">Total score</p>
          </div>
        </div>
      ) : (
        <div>
          <p className="text-lg font-semibold text-ink">Unranked</p>
          <p className="text-xs text-muted mt-1 leading-relaxed">
            Share projects and review peers to climb the leaderboard.
          </p>
        </div>
      )}

      <div className="rounded-xl bg-page border border-line px-3.5 py-2.5">
        <p className="text-xs text-muted leading-relaxed">
          <span className="text-accent font-medium">Great developers</span> build
          great things. Keep shipping and helping peers.
        </p>
      </div>
    </section>
  );
}
