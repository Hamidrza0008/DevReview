"use client";

import React from "react";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

export default function ExploreSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-9 space-y-4">
        {/* Hero Banner */}
        <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-h-[168px]">
          <div className="space-y-2.5 max-w-md w-full">
            <SkeletonBox className="h-5 w-28" rounded="rounded-full" />
            <SkeletonBox className="h-7 w-56" />
            <SkeletonBox className="h-4 w-72 max-w-full" />
          </div>
          <SkeletonBox className="h-9 w-32 shrink-0" rounded="rounded-xl" />
        </div>

        {/* Filter Bar */}
        <div className="bg-surface border border-line rounded-2xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <SkeletonBox className="h-10 flex-1" rounded="rounded-xl" />
            <SkeletonBox className="h-10 w-36" rounded="rounded-xl" />
          </div>
          <div className="flex gap-2 overflow-hidden">
            {[...Array(5)].map((_, i) => (
              <SkeletonBox key={i} className="h-7 w-20 shrink-0" rounded="rounded-lg" />
            ))}
          </div>
        </div>

        {/* Project Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="bg-surface border border-line rounded-2xl overflow-hidden flex flex-col"
            >
              <SkeletonBox className="aspect-video w-full" rounded="rounded-none" />
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <SkeletonBox className="w-7 h-7 shrink-0" rounded="rounded-full" />
                    <div className="space-y-1 flex-1">
                      <SkeletonBox className="h-3 w-24" />
                      <SkeletonBox className="h-2.5 w-16" />
                    </div>
                  </div>
                  <SkeletonBox className="h-4 w-3/4" />
                  <SkeletonBox className="h-3 w-full" />
                  <SkeletonBox className="h-3 w-5/6" />
                  <div className="flex gap-1.5 pt-1">
                    <SkeletonBox className="h-5 w-14" rounded="rounded-md" />
                    <SkeletonBox className="h-5 w-16" rounded="rounded-md" />
                    <SkeletonBox className="h-5 w-12" rounded="rounded-md" />
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-line">
                  <div className="flex gap-3">
                    <SkeletonBox className="h-3.5 w-10" />
                    <SkeletonBox className="h-3.5 w-10" />
                  </div>
                  <SkeletonBox className="h-7 w-7" rounded="rounded-lg" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Rail */}
      <div className="lg:col-span-3 space-y-4">
        <div className="bg-surface border border-line rounded-2xl p-4 space-y-3">
          <SkeletonBox className="h-4 w-32" />
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center gap-2.5">
              <SkeletonBox className="w-9 h-9 shrink-0" rounded="rounded-lg" />
              <div className="space-y-1 flex-1">
                <SkeletonBox className="h-3.5 w-3/4" />
                <SkeletonBox className="h-2.5 w-1/2" />
              </div>
            </div>
          ))}
        </div>
        <div className="bg-surface border border-line rounded-2xl p-4 space-y-3">
          <SkeletonBox className="h-4 w-28" />
          <div className="flex flex-wrap gap-1.5">
            {[...Array(6)].map((_, i) => (
              <SkeletonBox key={i} className="h-6 w-16" rounded="rounded-lg" />
            ))}
          </div>
        </div>
        <div className="bg-surface border border-line rounded-2xl p-4 grid grid-cols-2 gap-2.5">
          {[...Array(4)].map((_, i) => (
            <SkeletonBox key={i} className="h-14 w-full" rounded="rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
