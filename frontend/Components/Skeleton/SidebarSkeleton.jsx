"use client";

import React from "react";
import { motion } from "framer-motion";
import SkeletonBox from "./SkeletonBox";

const menuItems = [
  { name: "Dashboard", hasBadge: false },
  { name: "Explore Projects", hasBadge: false },
  { name: "Users", hasBadge: false },
  { name: "My Projects", hasBadge: false },
  { name: "Leaderboard", hasBadge: false },
  { name: "Messages", hasBadge: true },
  { name: "Reviews Received", hasBadge: false },
  { name: "Notifications", hasBadge: true },
  { name: "Saved Projects", hasBadge: false },
  { name: "Community", hasBadge: false },
  { name: "Profile", hasBadge: false },
];

const ACTIVE_INDEX = 0;

export default function SidebarSkeleton() {
  return (
    <motion.aside
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="w-64 bg-surface dark:bg-[#081216] border-r border-line dark:border-white/[0.08] fixed top-0 bottom-0 left-0 z-40 flex-col justify-between hidden md:flex"
    >
      {/* Header skeleton */}
      <div className="h-12 flex items-center justify-between px-3.5 border-b border-line dark:border-white/[0.07] shrink-0">
        <div className="flex items-center gap-2">
          <SkeletonBox className="w-7 h-7 rounded-lg" />
          <SkeletonBox className="w-22 h-4 rounded" />
        </div>
        <SkeletonBox className="w-7 h-7 rounded-lg" />
      </div>

      {/* Nav skeleton */}
      <nav className="px-3 py-2 space-y-0.5 flex-1">
        {menuItems.map((item, index) => {
          const isActive = index === ACTIVE_INDEX;
          return (
            <div
              key={item.name}
              className={`w-full h-8 flex items-center justify-between px-2.5 rounded-lg ${
                isActive ? "bg-accent/15 dark:bg-[#135E54]/40" : ""
              }`}
            >
              <div className="flex items-center gap-2.5">
                <SkeletonBox className="w-4 h-4 rounded" />
                <SkeletonBox
                  className={`h-3 rounded ${isActive ? "w-24" : "w-20"}`}
                />
              </div>
              {item.hasBadge && (
                <SkeletonBox className="w-4.5 h-4.5 rounded-full" />
              )}
            </div>
          );
        })}
      </nav>

      {/* Promo card skeleton */}
      <div className="px-3 pb-3 shrink-0">
        <SkeletonBox className="w-full h-[176px] rounded-xl" />
      </div>

      {/* Footer skeleton */}
      <div className="px-3 py-2.5 border-t border-line dark:border-white/[0.08] bg-surface dark:bg-[#081216] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <SkeletonBox className="w-8 h-8 rounded-full shrink-0" />
          <div className="flex flex-col gap-1">
            <SkeletonBox className="w-18 h-3 rounded" />
            <SkeletonBox className="w-22 h-2.5 rounded" />
          </div>
        </div>
        <div className="flex items-center gap-1">
          <SkeletonBox className="w-7 h-7 rounded-lg" />
          <SkeletonBox className="w-7 h-7 rounded-lg" />
        </div>
      </div>
    </motion.aside>
  );
}
