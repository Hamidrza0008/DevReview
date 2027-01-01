"use client";

import { getConversationsApi } from "@/services/conversationsApis";
import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";
import { useAuth } from "@/context/AuthContext";
import {
  MessageSquare,
  Search,
  SquarePen,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

export default function ConversationList({
  collapsed = false,
  canCollapse = false,
  onToggleCollapse,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user: authUser } = useAuth();

  const [conversations, setConversations] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState("all");
  const lastPathnameRef = useRef(pathname);

  const fetchConversations = async () => {
    try {
      const res = await getConversationsApi({ limit: 20 });
      if (res?.success && res.data) {
        setConversations(res.data);
        setHasMore(Boolean(res.hasMore));
        setError(false);
      } else {
        setError(true);
      }
    } catch {
      setError(true);
    }
  };

  const loadMoreConversations = async () => {
    if (loadingMore || !hasMore || !conversations?.length) return;
    const before = conversations[conversations.length - 1]?.lastMessageAt;
    if (!before) return;
    setLoadingMore(true);
    try {
      const res = await getConversationsApi({ limit: 20, before });
      if (res?.success && Array.isArray(res.data)) {
        setConversations((prev) => {
          const existingIds = new Set((prev || []).map((c) => c._id));
          const next = res.data.filter((c) => !existingIds.has(c._id));
          return [...(prev || []), ...next];
        });
        setHasMore(Boolean(res.hasMore));
      }
    } catch {
      // silent
    } finally {
      setLoadingMore(false);
    }
  };

  const handleRetry = async () => {
    setRetrying(true);
    await fetchConversations();
    setRetrying(false);
  };

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!cancelled) {
        await fetchConversations();
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const loaded = conversations !== null;

  useEffect(() => {
    if (!loaded) return;
    if (lastPathnameRef.current === pathname) return;
    lastPathnameRef.current = pathname;
    let cancelled = false;
    const refetch = async () => {
      try {
        const res = await getConversationsApi({ limit: 20 });
        if (!cancelled && res?.success && res.data) {
          setConversations(res.data);
          setHasMore(Boolean(res.hasMore));
        }
      } catch {
        // silent
      }
    };
    refetch();
    return () => {
      cancelled = true;
    };
  }, [pathname, loaded]);

  useEffect(() => {
    if (!loaded) return;
    let cancelled = false;
    const refresh = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await getConversationsApi({ limit: 20 });
        if (!cancelled && res?.success && res.data) {
          setConversations(res.data);
          setHasMore(Boolean(res.hasMore));
        }
      } catch {
        // silent
      }
    };
    const interval = setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      cancelled = true;
      clearInterval(interval);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [loaded]);

  const getOtherParticipant = useCallback(
    (conversation) => {
      if (!authUser) return null;
      return conversation.participants?.find((p) => p._id !== authUser._id);
    },
    [authUser]
  );

  const getInitials = (name) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return "now";
    if (diffMin < 60) return `${diffMin}m`;
    if (diffHr < 24) return `${diffHr}h`;
    if (diffDay < 7) return `${diffDay}d`;
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  const list = useMemo(() => conversations || [], [conversations]);

  const unreadTotal = useMemo(
    () => list.filter((c) => (c.unreadCount || 0) > 0).length,
    [list]
  );

  const filteredList = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    return list.filter((conversation) => {
      if (filterTab === "unread" && !(conversation.unreadCount > 0)) {
        return false;
      }
      if (!query) return true;
      const other = getOtherParticipant(conversation);
      const name = other?.name?.toLowerCase() || "";
      const username = other?.username?.toLowerCase() || "";
      return name.includes(query) || username.includes(query);
    });
  }, [list, searchQuery, filterTab, getOtherParticipant]);

  return (
    <div className="flex flex-col h-full w-full border-r border-line bg-surface">
      {/* Header */}
      <div
        className={`border-b border-line ${
          collapsed ? "p-2.5 flex flex-col items-center gap-2" : "px-3.5 pt-3.5 pb-3 space-y-2.5"
        }`}
      >
        <div className={`flex items-center ${collapsed ? "justify-center" : "justify-between gap-2"}`}>
          {!collapsed && (
            <h1 className="text-base font-semibold text-ink tracking-tight">Messages</h1>
          )}

          <div className="flex items-center gap-1">
            {!collapsed && (
              <button
                type="button"
                onClick={() => router.push("/users/explore")}
                title="New conversation"
                aria-label="Start new conversation"
                className="w-7 h-7 rounded-lg bg-page border border-line text-muted hover:text-accent hover:border-accent/40 flex items-center justify-center transition-colors cursor-pointer"
              >
                <SquarePen className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            )}
            {canCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title={collapsed ? "Expand contacts" : "Collapse contacts"}
                aria-label={collapsed ? "Expand contacts" : "Collapse contacts"}
                className="hidden md:flex w-7 h-7 rounded-lg bg-page border border-line text-muted hover:text-ink hover:border-accent/40 items-center justify-center transition-colors cursor-pointer"
              >
                {collapsed ? (
                  <PanelLeftOpen className="w-3.5 h-3.5" strokeWidth={1.75} />
                ) : (
                  <PanelLeftClose className="w-3.5 h-3.5" strokeWidth={1.75} />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        {!collapsed && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterTab("all")}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                filterTab === "all"
                  ? "bg-accent text-accent-ink"
                  : "bg-surface-2 text-muted hover:text-ink"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilterTab("unread")}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1 ${
                filterTab === "unread"
                  ? "bg-accent text-accent-ink"
                  : "bg-surface-2 text-muted hover:text-ink"
              }`}
            >
              <span>Unread</span>
              {unreadTotal > 0 && (
                <span className="tabular-nums text-[11px] opacity-80">
                  ({unreadTotal})
                </span>
              )}
            </button>
          </div>
        )}

        {/* Search */}
        {!collapsed && loaded && !error && list.length > 0 && (
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations"
              aria-label="Search conversations"
              className="w-full h-8 pl-8 pr-3 rounded-xl bg-page border border-line text-xs text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors"
            />
          </div>
        )}
      </div>

      {/* List */}
      <div
        className="flex-1 overflow-y-auto custom-scrollbar"
        role="list"
        aria-label="Conversations"
      >
        {!loaded && (
          <div className="p-4 space-y-3" role="status" aria-label="Loading conversations">
            {[...Array(6)].map((_, idx) => (
              <div key={idx} className="flex items-center gap-3 p-2">
                <SkeletonBox className="w-10 h-10 shrink-0" rounded="rounded-full" />
                <div className="flex-1 space-y-2">
                  <SkeletonBox className="h-3.5 w-28" />
                  <SkeletonBox className="h-3 w-40" />
                </div>
              </div>
            ))}
          </div>
        )}

        {loaded && error && (
          <div className="p-8 text-center space-y-3" role="alert" aria-label="Error loading conversations">
            <p className="text-xs text-danger font-medium">Failed to load conversations.</p>
            <button
              type="button"
              onClick={handleRetry}
              disabled={retrying}
              className="text-xs text-accent font-medium hover:underline disabled:opacity-50 cursor-pointer"
            >
              {retrying ? "Retrying..." : "Retry"}
            </button>
          </div>
        )}

        {loaded && !error && filteredList.length === 0 && (
          <div className="p-8 text-center flex flex-col items-center justify-center h-64" role="status" aria-label="No conversations">
            <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center mb-3">
              <MessageSquare className="w-5 h-5" strokeWidth={1.75} />
            </div>
            {searchQuery.trim() || filterTab === "unread" ? (
              <>
                <p className="text-sm font-semibold text-ink mb-1">No conversations found</p>
                <p className="text-xs text-muted max-w-[210px] mb-4 leading-relaxed">
                  {filterTab === "unread"
                    ? "You are all caught up on unread messages."
                    : `No matches for "${searchQuery}".`}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setFilterTab("all");
                  }}
                  className="text-xs font-medium text-accent hover:underline cursor-pointer"
                >
                  Show all conversations
                </button>
              </>
            ) : (
              <>
                <p className="text-sm font-semibold text-ink mb-1">No conversations yet</p>
                <p className="text-xs text-muted max-w-[210px] mb-4 leading-relaxed">
                  Connect and message developers directly from their profiles.
                </p>
                <button
                  type="button"
                  onClick={() => router.push("/users/explore")}
                  className="text-xs font-medium text-accent hover:underline cursor-pointer"
                >
                  Explore Developers
                </button>
              </>
            )}
          </div>
        )}

        {filteredList.map((conversation) => {
          const other = getOtherParticipant(conversation);
          const isSelected = pathname === `/messages/${conversation._id}`;
          return (
            <div
              key={conversation._id}
              role="listitem"
              tabIndex={0}
              onClick={() => {
                setConversations((prev) =>
                  prev
                    ? prev.map((c) =>
                        c._id === conversation._id ? { ...c, unreadCount: 0 } : c
                      )
                    : prev
                );
                router.push(`/messages/${conversation._id}`);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setConversations((prev) =>
                    prev
                      ? prev.map((c) =>
                          c._id === conversation._id ? { ...c, unreadCount: 0 } : c
                        )
                      : prev
                  );
                  router.push(`/messages/${conversation._id}`);
                }
              }}
              title={collapsed ? other?.name || "Unknown" : undefined}
              className={`w-full flex items-center border-b border-line/60 cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                collapsed ? "justify-center px-2 py-2.5" : "gap-2.5 px-3.5 py-2.5"
              } ${
                isSelected
                  ? "bg-accent-soft/70 border-l-2 border-l-accent"
                  : "hover:bg-surface-2"
              }`}
            >
              <div className="relative shrink-0">
                <div className="w-9 h-9 rounded-full bg-accent-soft border border-line flex items-center justify-center text-xs font-semibold text-accent overflow-hidden">
                  {other?.profileImage ? (
                    <img
                      src={other.profileImage}
                      alt={other.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getInitials(other?.name)
                  )}
                </div>
                {collapsed && conversation.unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-like ring-2 ring-surface" />
                )}
              </div>

              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-ink truncate">
                      {other?.name || "Unknown"}
                    </p>
                    <span className="text-[11px] text-muted shrink-0 tabular-nums">
                      {formatTime(conversation.lastMessageAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-xs text-muted truncate">
                      {conversation.lastMessage || "No messages yet"}
                    </p>
                    {conversation.unreadCount > 0 && (
                      <span className="shrink-0 min-w-[18px] h-[18px] px-1.5 rounded-full bg-like text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                        {conversation.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {hasMore && !collapsed && (
          <div className="p-3 flex justify-center border-b border-line/60">
            <button
              type="button"
              onClick={loadMoreConversations}
              disabled={loadingMore}
              className="px-3 py-1.5 rounded-lg border border-line bg-page text-xs font-medium text-ink hover:border-accent/40 disabled:opacity-50 cursor-pointer"
            >
              {loadingMore ? "Loading..." : "Load more"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
