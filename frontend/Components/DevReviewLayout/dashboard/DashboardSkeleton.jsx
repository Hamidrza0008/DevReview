"use client";

import React from "react";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

export default function DashboardSkeleton() {
  return (
    <div className="space-y-4">
      {/* Row 1: Hero Banner */}
      <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-h-[176px]">
        <div className="space-y-3 max-w-md w-full">
          <SkeletonBox className="h-5 w-28" rounded="rounded-full" />
          <SkeletonBox className="h-7 w-64 max-w-full" />
          <SkeletonBox className="h-4 w-80 max-w-full" />
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <SkeletonBox className="h-9 w-28" rounded="rounded-xl" />
          <SkeletonBox className="h-9 w-24" rounded="rounded-xl" />
        </div>
      </div>

      {/* Row 2: 6 Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="bg-surface border border-line rounded-xl p-3.5 flex items-center gap-3"
          >
            <SkeletonBox className="w-9 h-9 shrink-0" rounded="rounded-xl" />
            <div className="space-y-1.5 flex-1 min-w-0">
              <SkeletonBox className="h-4 w-10" />
              <SkeletonBox className="h-3 w-16" />
            </div>
          </div>
        ))}
      </div>

      {/* Row 3: Featured + Profile Completion + Rank */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
        {/* Featured Project Card */}
        <div className="md:col-span-2 lg:col-span-5 bg-surface border border-line rounded-2xl p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <SkeletonBox className="h-4 w-32" />
            <SkeletonBox className="h-5 w-16" rounded="rounded-full" />
          </div>
          <SkeletonBox className="aspect-video w-full" rounded="rounded-xl" />
          <SkeletonBox className="h-4 w-3/4" />
          <SkeletonBox className="h-3 w-full" />
          <div className="flex items-center justify-between pt-2 border-t border-line">
            <div className="flex gap-3">
              <SkeletonBox className="h-3.5 w-10" />
              <SkeletonBox className="h-3.5 w-10" />
            </div>
            <SkeletonBox className="h-7 w-20" rounded="rounded-lg" />
          </div>
        </div>

        {/* Profile Completion Card */}
        <div className="lg:col-span-4 bg-surface border border-line rounded-2xl p-4 space-y-3.5">
          <div className="flex items-center justify-between">
            <SkeletonBox className="h-4 w-36" />
            <SkeletonBox className="h-5 w-12" rounded="rounded-full" />
          </div>
          <SkeletonBox className="h-2.5 w-full" rounded="rounded-full" />
          <div className="space-y-2.5 pt-1">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <SkeletonBox className="w-4 h-4 shrink-0" rounded="rounded-full" />
                <SkeletonBox className="h-3.5 flex-1" />
              </div>
            ))}
          </div>
        </div>

        {/* Rank Card */}
        <div className="lg:col-span-3 bg-surface border border-line rounded-2xl p-4 space-y-4">
          <SkeletonBox className="h-4 w-28" />
          <div className="flex items-center gap-3">
            <SkeletonBox className="w-12 h-12 shrink-0" rounded="rounded-xl" />
            <div className="space-y-1.5 flex-1">
              <SkeletonBox className="h-5 w-20" />
              <SkeletonBox className="h-3 w-24" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-2">
            <SkeletonBox className="h-14 w-full" rounded="rounded-xl" />
            <SkeletonBox className="h-14 w-full" rounded="rounded-xl" />
          </div>
        </div>
      </div>

      {/* Row 4: Feedback + Activity + Trending */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
        {[...Array(3)].map((_, col) => (
          <div
            key={col}
            className={`${
              col === 2 ? "md:col-span-2 lg:col-span-4" : "lg:col-span-4"
            } bg-surface border border-line rounded-2xl p-4 space-y-3`}
          >
            <div className="flex items-center justify-between pb-2 border-b border-line">
              <SkeletonBox className="h-4 w-32" />
              <SkeletonBox className="h-3 w-12" />
            </div>
            {[...Array(3)].map((__, row) => (
              <div key={row} className="flex items-start gap-3 py-1.5">
                <SkeletonBox className="w-8 h-8 shrink-0" rounded="rounded-full" />
                <div className="space-y-1.5 flex-1">
                  <SkeletonBox className="h-3.5 w-3/4" />
                  <SkeletonBox className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Row 5: Footer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 bg-surface border border-line rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <SkeletonBox className="h-4 w-48" />
            <SkeletonBox className="h-3 w-72 max-w-full" />
          </div>
          <SkeletonBox className="h-9 w-28 shrink-0" rounded="rounded-xl" />
        </div>
        <div className="lg:col-span-4 bg-surface border border-line rounded-2xl p-4 space-y-2">
          <SkeletonBox className="h-3.5 w-full" />
          <SkeletonBox className="h-3.5 w-2/3" />
        </div>
      </div>
    </div>
  );
}
