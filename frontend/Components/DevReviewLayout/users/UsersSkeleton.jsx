"use client";

import React from "react";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

export default function UsersSkeleton() {
  return (
    <div className="space-y-4">
      <SkeletonBox className="h-48 w-full rounded-2xl" />
      <SkeletonBox className="h-16 w-full rounded-2xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <SkeletonBox key={i} className="h-64 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
