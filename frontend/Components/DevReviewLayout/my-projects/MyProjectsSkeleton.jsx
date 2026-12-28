"use client";

import React from "react";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

export default function MyProjectsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-9 space-y-4">
        <SkeletonBox className="h-44 w-full rounded-2xl" />
        <SkeletonBox className="h-16 w-full rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <SkeletonBox key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      </div>
      <div className="lg:col-span-3 space-y-4">
        <SkeletonBox className="h-48 w-full rounded-2xl" />
        <SkeletonBox className="h-44 w-full rounded-2xl" />
        <SkeletonBox className="h-40 w-full rounded-2xl" />
      </div>
    </div>
  );
}
