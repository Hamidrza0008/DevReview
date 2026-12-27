"use client";

import React from "react";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

export default function DashboardSkeleton() {
  return (
    <div className="space-y-4">
      {/* Row 1: Hero Banner */}
      <SkeletonBox className="h-44 w-full rounded-2xl" />

      {/* Row 2: 6 Stats Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <SkeletonBox key={i} className="h-20 rounded-xl" />
        ))}
      </div>

      {/* Row 3: Featured + Profile Completion + Rank */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
        <SkeletonBox className="md:col-span-2 lg:col-span-5 h-64 rounded-2xl" />
        <SkeletonBox className="lg:col-span-4 h-64 rounded-2xl" />
        <SkeletonBox className="lg:col-span-3 h-64 rounded-2xl" />
      </div>

      {/* Row 4: Feedback + Activity + Trending */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4">
        <SkeletonBox className="lg:col-span-4 h-72 rounded-2xl" />
        <SkeletonBox className="lg:col-span-4 h-72 rounded-2xl" />
        <SkeletonBox className="md:col-span-2 lg:col-span-4 h-72 rounded-2xl" />
      </div>

      {/* Row 5: Footer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <SkeletonBox className="lg:col-span-8 h-24 rounded-2xl" />
        <SkeletonBox className="lg:col-span-4 h-24 rounded-2xl" />
      </div>
    </div>
  );
}
