"use client";

import { useEffect, useState } from "react";
import {
  LayoutGrid,
  Compass,
  FolderGit2,
  Bookmark,
  Star,
  MessageSquare,
  Users,
  Bell,
  Trophy,
  User,
} from "lucide-react";
import { getUnreadCountApi } from "@/services/conversationsApis";
import { getUnreadNotificationCountApi } from "@/services/getNotificationsApi";
import { getUnreadReviewCountApi } from "@/services/reviewApis";

export const menuItems = [
  { name: "Dashboard", shortLabel: "Home", icon: LayoutGrid, path: "/dashboard" },
  { name: "Explore Projects", shortLabel: "Explore", icon: Compass, path: "/projects/explore" },
  { name: "Users", shortLabel: "Users", icon: User, path: "/users/explore" },
  { name: "My Projects", shortLabel: "Projects", icon: FolderGit2, path: "/projects/my" },
  { name: "Leaderboard", shortLabel: "Ranks", icon: Trophy, path: "/leaderboard" },
  { name: "Messages", shortLabel: "Chat", icon: MessageSquare, path: "/messages" },
  { name: "Reviews Received", shortLabel: "Reviews", icon: Star, path: "/review" },
  { name: "Notifications", shortLabel: "Alerts", icon: Bell, path: "/notifications" },
  { name: "Saved Projects", shortLabel: "Saved", icon: Bookmark, path: "/projects/saved" },
  { name: "Community", shortLabel: "Community", icon: Users, path: "/community" },
  { name: "Profile", shortLabel: "Profile", icon: User, path: "/profile/my" },
];

export const PRIMARY_MOBILE_PATHS = [
  "/dashboard",
  "/projects/explore",
  "/messages",
  "/notifications",
];

export function isMenuActive(item, pathname) {
  switch (item.name) {
    case "Dashboard":
      return pathname === "/dashboard";
    case "Explore Projects":
      return (
        pathname === "/projects" ||
        pathname === "/projects/explore" ||
        pathname === "/projects/create" ||
        (pathname.startsWith("/projects/") &&
          !pathname.startsWith("/projects/my") &&
          !pathname.startsWith("/projects/saved"))
      );
    case "My Projects":
      return pathname.startsWith("/projects/my");
    case "Users":
      return pathname.startsWith("/users");
    case "Profile":
      return pathname.startsWith("/profile");
    case "Saved Projects":
      return pathname.startsWith("/projects/saved");
    case "Reviews Received":
      return pathname.startsWith("/review");
    case "Messages":
      return pathname.startsWith("/messages");
    case "Community":
      return pathname.startsWith("/community");
    case "Notifications":
      return pathname.startsWith("/notifications");
    case "Leaderboard":
      return pathname.startsWith("/leaderboard");
    default:
      return pathname === item.path;
  }
}

let cachedUnreadCounts = {
  unreadCount: 0,
  notificationUnreadCount: 0,
  reviewUnreadCount: 0,
};
let lastFetchKey = null;
let lastFetchTime = 0;
let inFlightUnreadPromise = null;
const unreadListeners = new Set();

function notifyUnreadListeners(nextCounts) {
  cachedUnreadCounts = nextCounts;
  unreadListeners.forEach((listener) => listener(nextCounts));
}

function fetchUnreadCountsShared(pathname) {
  const now = Date.now();
  if (inFlightUnreadPromise && lastFetchKey === pathname) {
    return inFlightUnreadPromise;
  }
  if (lastFetchKey === pathname && now - lastFetchTime < 2000) {
    return Promise.resolve(cachedUnreadCounts);
  }

  lastFetchKey = pathname;
  lastFetchTime = now;

  inFlightUnreadPromise = Promise.allSettled([
    getUnreadCountApi(),
    getUnreadNotificationCountApi(),
    getUnreadReviewCountApi(),
  ])
    .then(([chatRes, notifRes, reviewRes]) => {
      const next = { ...cachedUnreadCounts };
      if (chatRes.status === "fulfilled" && chatRes.value?.success && chatRes.value?.data) {
        next.unreadCount = chatRes.value.data.totalUnread;
      }
      if (notifRes.status === "fulfilled" && notifRes.value?.success && notifRes.value?.data) {
        next.notificationUnreadCount = notifRes.value.data.unreadCount;
      }
      if (reviewRes.status === "fulfilled" && reviewRes.value?.success && reviewRes.value?.data) {
        next.reviewUnreadCount = reviewRes.value.data.unreadCount;
      }
      notifyUnreadListeners(next);
      return next;
    })
    .catch(() => cachedUnreadCounts)
    .finally(() => {
      inFlightUnreadPromise = null;
    });

  return inFlightUnreadPromise;
}

export function useUnreadCounts(pathname) {
  const [counts, setCounts] = useState(cachedUnreadCounts);

  useEffect(() => {
    unreadListeners.add(setCounts);
    fetchUnreadCountsShared(pathname);
    return () => {
      unreadListeners.delete(setCounts);
    };
  }, [pathname]);

  return counts;
}
