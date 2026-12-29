"use client";

import React from "react";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

export default function MyProjectsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-9 space-y-4">
        {/* Hero */}
        <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-h-[168px]">
          <div className="space-y-2.5 max-w-md w-full">
            <SkeletonBox className="h-5 w-24" rounded="rounded-full" />
            <SkeletonBox className="h-7 w-48" />
            <SkeletonBox className="h-4 w-64 max-w-full" />
          </div>
          <SkeletonBox className="h-9 w-32 shrink-0" rounded="rounded-xl" />
        </div>

        {/* Filter Bar */}
        <div className="bg-surface border border-line rounded-2xl p-3.5 flex flex-col sm:flex-row gap-3">
          <div className="flex gap-2">
            <SkeletonBox className="h-8 w-16" rounded="rounded-lg" />
            <SkeletonBox className="h-8 w-20" rounded="rounded-lg" />
          </div>
          <SkeletonBox className="h-8 flex-1" rounded="rounded-xl" />
        </div>

        {/* My Project Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="bg-surface border border-line rounded-2xl overflow-hidden flex flex-col"
            >
              <SkeletonBox className="aspect-video w-full" rounded="rounded-none" />
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <SkeletonBox className="h-4 w-3/4" />
                    <SkeletonBox className="w-7 h-7 shrink-0" rounded="rounded-lg" />
                  </div>
                  <SkeletonBox className="h-3 w-full" />
                  <SkeletonBox className="h-3 w-4/5" />
                  <div className="flex gap-1.5 pt-1">
                    <SkeletonBox className="h-5 w-14" rounded="rounded-md" />
                    <SkeletonBox className="h-5 w-16" rounded="rounded-md" />
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-line">
                  <div className="flex gap-3">
                    <SkeletonBox className="h-3.5 w-10" />
                    <SkeletonBox className="h-3.5 w-10" />
                  </div>
                  <SkeletonBox className="h-3.5 w-12" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Rail */}
      <div className="lg:col-span-3 space-y-4">
        <div className="bg-surface border border-line rounded-2xl p-4 grid grid-cols-2 gap-2.5">
          {[...Array(4)].map((_, i) => (
            <SkeletonBox key={i} className="h-14 w-full" rounded="rounded-xl" />
          ))}
        </div>
        <div className="bg-surface border border-line rounded-2xl p-4 space-y-2.5">
          <SkeletonBox className="h-4 w-28" />
          <div className="flex flex-wrap gap-1.5">
            {[...Array(6)].map((_, i) => (
              <SkeletonBox key={i} className="h-6 w-16" rounded="rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
