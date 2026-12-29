"use client";

import React from "react";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

export default function UsersSkeleton() {
  return (
    <div className="space-y-4">
      {/* Hero */}
      <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 min-h-[168px]">
        <div className="space-y-2.5 max-w-md w-full">
          <SkeletonBox className="h-5 w-28" rounded="rounded-full" />
          <SkeletonBox className="h-7 w-52" />
          <SkeletonBox className="h-4 w-72 max-w-full" />
        </div>
        <div className="grid grid-cols-3 gap-2.5 shrink-0">
          {[...Array(3)].map((_, i) => (
            <SkeletonBox key={i} className="h-16 w-20" rounded="rounded-xl" />
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-surface border border-line rounded-2xl p-3.5 flex flex-col sm:flex-row gap-3">
        <div className="flex gap-2">
          <SkeletonBox className="h-8 w-16" rounded="rounded-lg" />
          <SkeletonBox className="h-8 w-24" rounded="rounded-lg" />
          <SkeletonBox className="h-8 w-20" rounded="rounded-lg" />
        </div>
        <SkeletonBox className="h-8 flex-1" rounded="rounded-xl" />
      </div>

      {/* User Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="bg-surface border border-line rounded-2xl p-4 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <SkeletonBox className="w-11 h-11 shrink-0" rounded="rounded-full" />
                <div className="space-y-1.5 flex-1 min-w-0">
                  <SkeletonBox className="h-4 w-3/4" />
                  <SkeletonBox className="h-3 w-1/2" />
                </div>
              </div>
              <SkeletonBox className="h-3 w-full" />
              <SkeletonBox className="h-3 w-5/6" />
              <div className="flex gap-1.5">
                <SkeletonBox className="h-5 w-14" rounded="rounded-md" />
                <SkeletonBox className="h-5 w-16" rounded="rounded-md" />
              </div>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-line">
              <SkeletonBox className="h-3.5 w-20" />
              <SkeletonBox className="h-8 w-20" rounded="rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
