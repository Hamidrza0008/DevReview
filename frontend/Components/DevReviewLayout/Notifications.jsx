"use client";

import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Bell,
  Check,
  CheckCheck,
  Heart,
  MessageSquareText,
  UserPlus,
  AlertCircle,
  Filter,
  BarChart3,
  ArrowRight,
  Compass,
} from "lucide-react";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/services/getNotificationsApi";
import { ConfirmDialog } from "@/Components/shared";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

const PAGE_SIZE = 20;

const typeStyles = {
  like: {
    icon: Heart,
    color: "text-like",
    bg: "bg-like/10",
    label: "Like",
    message: "liked your project",
  },
  review: {
    icon: MessageSquareText,
    color: "text-accent",
    bg: "bg-accent-soft",
    label: "Review",
    message: "reviewed your project",
  },
  follow: {
    icon: UserPlus,
    color: "text-info",
    bg: "bg-info/15",
    label: "Follow",
    message: "started following you",
  },
};

function formatTime(date) {
  const seconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  );
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function NotificationRow({ item, onRead }) {
  const router = useRouter();
  const style = typeStyles[item.type];
  if (!style) return null;

  const Icon = style.icon;
  const name = item.sender?.name || "A developer";
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const destination =
    item.type === "follow"
      ? item.sender?.username && `/users/${item.sender.username}`
      : item.project?._id && `/projects/${item.project._id}`;

  const openNotification = async () => {
    if (!item.isRead) await onRead(item._id);
    if (destination) router.push(destination);
  };

  return (
    <article
      onClick={openNotification}
      onKeyDown={(e) => {
        if (destination && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          openNotification();
        }
      }}
      role={destination ? "link" : undefined}
      tabIndex={destination ? 0 : undefined}
      className={`relative flex items-center justify-between gap-3.5 p-3.5 sm:p-4 rounded-xl border transition-colors group ${
        destination
          ? "cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          : ""
      } ${
        !item.isRead
          ? "bg-accent-soft/30 border-accent/25 border-l-2 border-l-accent"
          : "bg-surface border-line hover:border-accent/35"
      }`}
    >
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        {/* Avatar + Type Badge */}
        <div className="relative shrink-0">
          {item.sender?.profileImage ? (
            <Image
              src={item.sender.profileImage}
              alt={name}
              width={40}
              height={40}
              className="w-10 h-10 rounded-full object-cover ring-1 ring-line"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-accent-soft border border-line flex items-center justify-center text-xs font-semibold text-accent">
              {initials}
            </div>
          )}
          <span
            className={`absolute -right-1 -bottom-1 w-5 h-5 rounded-full ${style.bg} ${style.color} ring-2 ring-surface flex items-center justify-center`}
          >
            <Icon
              className={`w-3 h-3 ${item.type === "like" ? "fill-current" : ""}`}
              strokeWidth={1.75}
            />
          </span>
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-muted leading-snug">
            <span className="font-semibold text-ink group-hover:text-accent transition-colors">
              {name}
            </span>{" "}
            {style.message}{" "}
            {item.project?.title && (
              <span className="font-medium text-ink">{item.project.title}</span>
            )}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[11px] text-muted tabular-nums">
              {formatTime(item.createdAt)}
            </span>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${style.bg} ${style.color}`}
            >
              {style.label}
            </span>
          </div>
        </div>
      </div>

      {/* Status Indicator */}
      <div className="shrink-0 flex items-center gap-2">
        {!item.isRead ? (
          <span
            aria-label="Unread"
            className="w-2 h-2 rounded-full bg-accent"
          />
        ) : (
          <Check className="w-4 h-4 text-muted/60" strokeWidth={1.75} />
        )}
      </div>
    </article>
  );
}

export default function Notifications() {
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("All");
  const [hasMore, setHasMore] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [showReadAllConfirm, setShowReadAllConfirm] = useState(false);

  const bottomSentinelRef = useRef(null);
  const isLoadingMoreRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await getNotifications({ limit: PAGE_SIZE });
      if (!isMountedRef.current) return;
      if (response?.success && Array.isArray(response.notifications)) {
        setNotifications(response.notifications);
        setHasMore(Boolean(response.hasMore));
        setError(null);
      } else {
        setError("Failed to load notifications.");
      }
    } catch {
      if (isMountedRef.current) {
        setError("Failed to load notifications. Please try again.");
      }
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await fetchNotifications();
      if (isMountedRef.current) setLoading(false);
    };
    load();
  }, [fetchNotifications]);

  const handleRetry = async () => {
    setRetrying(true);
    await fetchNotifications();
    setRetrying(false);
  };

  const loadMore = useCallback(async () => {
    if (isLoadingMoreRef.current || !hasMore) return;
    isLoadingMoreRef.current = true;
    setLoadingMore(true);
    setError(null);

    const cursor = notifications[notifications.length - 1]?._id;
    try {
      const response = await getNotifications({ limit: PAGE_SIZE, before: cursor });
      if (!isMountedRef.current) return;
      if (response?.success && Array.isArray(response.notifications)) {
        setNotifications((prev) => {
          const existingIds = new Set(prev.map((n) => n._id));
          const newItems = response.notifications.filter((n) => !existingIds.has(n._id));
          if (newItems.length === 0) return prev;
          return [...prev, ...newItems];
        });
        setHasMore(Boolean(response.hasMore));
      }
    } catch {
      if (isMountedRef.current) setError("Failed to load more notifications.");
    } finally {
      if (isMountedRef.current) setLoadingMore(false);
      isLoadingMoreRef.current = false;
    }
  }, [notifications, hasMore]);

  useEffect(() => {
    if (loading || !hasMore) return;
    const sentinel = bottomSentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoadingMoreRef.current && hasMore) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loading, hasMore, loadMore]);

  const counts = useMemo(() => {
    const unread = notifications.filter((n) => !n.isRead).length;
    const likes = notifications.filter((n) => n.type === "like").length;
    const reviews = notifications.filter((n) => n.type === "review").length;
    const follows = notifications.filter((n) => n.type === "follow").length;
    return {
      All: notifications.length,
      Unread: unread,
      Likes: likes,
      Reviews: reviews,
      Follows: follows,
    };
  }, [notifications]);

  const filtered = useMemo(() => {
    switch (filter) {
      case "Unread":
        return notifications.filter((n) => !n.isRead);
      case "Likes":
        return notifications.filter((n) => n.type === "like");
      case "Reviews":
        return notifications.filter((n) => n.type === "review");
      case "Follows":
        return notifications.filter((n) => n.type === "follow");
      default:
        return notifications;
    }
  }, [filter, notifications]);

  const handleRead = async (id) => {
    setNotifications((items) =>
      items.map((item) => (item._id === id ? { ...item, isRead: true } : item))
    );
    try {
      const res = await markNotificationRead(id);
      if (!res?.success) throw new Error();
    } catch {
      setNotifications((items) =>
        items.map((item) => (item._id === id ? { ...item, isRead: false } : item))
      );
      setError("Failed to mark notification as read.");
    }
  };

  const handleReadAll = async () => {
    const previous = notifications;
    setNotifications((items) => items.map((item) => ({ ...item, isRead: true })));
    try {
      const res = await markAllNotificationsRead();
      if (!res?.success) throw new Error();
    } catch {
      setNotifications(previous);
      setError("Failed to mark all notifications as read.");
    }
  };

  const readRate =
    counts.All > 0
      ? Math.round(((counts.All - counts.Unread) / counts.All) * 100)
      : 100;
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (readRate / 100) * circumference;

  const filterTabs = [
    { key: "All", label: "All", icon: Bell, iconColor: "text-accent" },
    { key: "Unread", label: "Unread", icon: Check, iconColor: "text-accent" },
    { key: "Likes", label: "Likes", icon: Heart, iconColor: "text-like" },
    { key: "Reviews", label: "Reviews", icon: MessageSquareText, iconColor: "text-accent" },
    { key: "Follows", label: "Follows", icon: UserPlus, iconColor: "text-info" },
  ];

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased">
      <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-9 space-y-4">
              <div className="bg-surface border border-line rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3.5">
                    <SkeletonBox className="w-11 h-11 shrink-0" rounded="rounded-xl" />
                    <div className="space-y-1.5">
                      <SkeletonBox className="h-5 w-32" />
                      <SkeletonBox className="h-3 w-56" />
                    </div>
                  </div>
                  <SkeletonBox className="h-8 w-28" rounded="rounded-xl" />
                </div>
                <div className="flex gap-2 overflow-hidden">
                  {[...Array(5)].map((_, i) => (
                    <SkeletonBox key={i} className="h-8 w-20 shrink-0" rounded="rounded-lg" />
                  ))}
                </div>
              </div>
              <div className="space-y-2.5">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-surface border border-line rounded-xl p-3.5 flex items-center gap-3">
                    <SkeletonBox className="w-9 h-9 shrink-0" rounded="rounded-full" />
                    <div className="space-y-1.5 flex-1">
                      <SkeletonBox className="h-3.5 w-3/4" />
                      <SkeletonBox className="h-3 w-1/3" />
                    </div>
                    <SkeletonBox className="w-5 h-5 shrink-0" rounded="rounded-full" />
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-3 space-y-4">
              <div className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <SkeletonBox className="h-4 w-28" />
                <div className="flex items-center gap-4 py-2">
                  <SkeletonBox className="w-16 h-16 shrink-0" rounded="rounded-full" />
                  <div className="space-y-1.5 flex-1">
                    <SkeletonBox className="h-4 w-20" />
                    <SkeletonBox className="h-3 w-24" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <SkeletonBox className="h-14" rounded="rounded-xl" />
                  <SkeletonBox className="h-14" rounded="rounded-xl" />
                </div>
              </div>
              <div className="bg-surface border border-line rounded-2xl p-4 space-y-2.5">
                <SkeletonBox className="h-4 w-28" />
                <SkeletonBox className="h-3 w-full" />
                <SkeletonBox className="h-9 w-full" rounded="rounded-xl" />
              </div>
            </div>
          </div>
        ) : error && notifications.length === 0 ? (
          <div className="py-20 text-center">
            <div className="w-12 h-12 bg-danger/10 rounded-xl flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6 text-danger" strokeWidth={1.75} />
            </div>
            <h2 className="text-base font-semibold text-ink mb-1">
              Something went wrong
            </h2>
            <p className="text-xs text-muted mb-5">{error}</p>
            <button
              type="button"
              onClick={handleRetry}
              disabled={retrying}
              className="px-4 py-2 bg-accent text-accent-ink text-xs font-medium rounded-xl hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {retrying ? "Retrying..." : "Try Again"}
            </button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
          >
            {/* Main Column */}
            <div className="lg:col-span-9 space-y-4">
              {/* Header Card */}
              <header className="bg-surface border border-line rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="relative w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center shrink-0">
                      <Bell className="w-5 h-5" strokeWidth={1.75} />
                      {counts.Unread > 0 && (
                        <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-like text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                          {counts.Unread}
                        </span>
                      )}
                    </div>
                    <div>
                      <h1 className="text-xl font-semibold text-ink tracking-tight">
                        Notifications
                      </h1>
                      <p className="text-xs text-muted mt-0.5">
                        Stay updated with your latest project likes, reviews, and followers.
                      </p>
                    </div>
                  </div>

                  {counts.Unread > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowReadAllConfirm(true)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent-soft text-accent text-xs font-medium hover:bg-accent hover:text-accent-ink transition-colors cursor-pointer shrink-0"
                    >
                      <CheckCheck className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Mark all as read</span>
                    </button>
                  )}
                </div>

                {/* Filter Pills */}
                <div
                  className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-line"
                  role="tablist"
                  aria-label="Notification filters"
                >
                  {filterTabs.map((tab) => {
                    const isActive = filter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setFilter(tab.key)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1.5 ${
                          isActive
                            ? "bg-accent text-accent-ink"
                            : "bg-surface-2 text-muted hover:text-ink"
                        }`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`text-[11px] tabular-nums ${
                            isActive ? "text-accent-ink/80" : "text-muted"
                          }`}
                        >
                          {counts[tab.key]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </header>

              {/* Feed */}
              {filtered.length === 0 ? (
                <div className="bg-surface border border-line rounded-2xl p-10 text-center space-y-2.5">
                  <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center mx-auto">
                    <CheckCheck className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <h2 className="text-sm font-semibold text-ink">
                    {filter === "All"
                      ? "No notifications yet"
                      : `No ${filter.toLowerCase()} notifications`}
                  </h2>
                  <p className="text-xs text-muted max-w-sm mx-auto">
                    {filter === "All"
                      ? "Your new project and community activity will appear here."
                      : "Switch back to All to see your complete notification history."}
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filtered.map((item) => (
                    <NotificationRow
                      key={item._id}
                      item={item}
                      onRead={handleRead}
                    />
                  ))}
                </div>
              )}

              <div ref={bottomSentinelRef} className="h-1" />

              {loadingMore && (
                <div className="flex justify-center py-3">
                  <p className="text-xs text-muted">Loading more notifications...</p>
                </div>
              )}

              {error && notifications.length > 0 && (
                <div className="flex justify-center py-3">
                  <p className="text-xs text-danger">{error}</p>
                  <button
                    type="button"
                    onClick={loadMore}
                    className="ml-2 text-xs font-medium text-accent hover:underline cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              {!hasMore && notifications.length > 0 && filter === "All" && (
                <div className="py-3 text-center">
                  <p className="text-xs text-muted">
                    You&apos;ve reached the end of your notifications.
                  </p>
                </div>
              )}
            </div>

            {/* Right Rail */}
            <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-6">
              {/* Quick Filter List */}
              <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-accent" strokeWidth={1.75} />
                  <h2 className="text-sm font-semibold text-ink">
                    Notification Filters
                  </h2>
                </div>

                <div className="space-y-1">
                  {filterTabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = filter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setFilter(tab.key)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors cursor-pointer ${
                          isActive
                            ? "bg-accent-soft text-accent font-medium"
                            : "text-ink hover:bg-surface-2"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon
                            className={`w-4 h-4 ${
                              isActive ? "text-accent" : tab.iconColor
                            }`}
                            strokeWidth={1.75}
                          />
                          <span>{tab.label}</span>
                        </span>
                        <span className="tabular-nums text-[11px] text-muted">
                          {counts[tab.key]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Summary Ring */}
              <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-accent" strokeWidth={1.75} />
                  <h2 className="text-sm font-semibold text-ink">
                    Notification Summary
                  </h2>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-2">
                    <div>
                      <p className="text-lg font-semibold text-ink tabular-nums leading-none">
                        {counts.All}
                      </p>
                      <p className="text-[11px] text-muted mt-0.5">Total</p>
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-accent tabular-nums leading-none">
                        {counts.Unread}
                      </p>
                      <p className="text-[11px] text-muted mt-0.5">Unread</p>
                    </div>
                  </div>

                  <div className="relative w-20 h-20 flex items-center justify-center shrink-0">
                    <svg className="w-20 h-20 -rotate-90" viewBox="0 0 72 72">
                      <circle
                        cx="36"
                        cy="36"
                        r={radius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="7"
                        className="text-surface-2"
                      />
                      <circle
                        cx="36"
                        cy="36"
                        r={radius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        className="text-accent transition-[stroke-dashoffset] duration-500"
                      />
                    </svg>
                    <span className="absolute text-xs font-semibold text-ink tabular-nums">
                      {readRate}%
                    </span>
                  </div>
                </div>
              </section>

              {/* Stay Connected CTA */}
              <section className="relative rounded-2xl overflow-hidden border border-line bg-surface min-h-[180px] flex flex-col justify-end">
                <Image
                  src="/assets/notifications/stay-connected.jpg"
                  alt="Stay Connected"
                  fill
                  sizes="320px"
                  className="object-cover object-right-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/85 to-transparent dark:from-surface dark:via-surface/85 dark:to-surface/20" />
                <div className="relative z-10 p-4 space-y-2.5">
                  <div>
                    <h3 className="text-sm font-semibold text-ink">Stay Connected</h3>
                    <p className="text-xs text-muted mt-0.5 leading-relaxed max-w-[200px]">
                      Discover trending projects and engage with fellow developers.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push("/projects/explore")}
                    className="w-full h-9 rounded-xl bg-ink text-page dark:bg-accent dark:text-accent-ink text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <span>Explore Projects</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                </div>
              </section>
            </aside>
          </motion.div>
        )}

        <ConfirmDialog
          isOpen={showReadAllConfirm}
          onClose={() => setShowReadAllConfirm(false)}
          onConfirm={handleReadAll}
          title="Mark all as read?"
          message="This will mark all unread notifications as read. You won't see unread indicators anymore."
          confirmLabel="Mark all read"
          variant="default"
        />
      </div>
    </div>
  );
}
