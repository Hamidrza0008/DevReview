"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Send,
  MessageSquare,
  Users,
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  CheckCheck,
  User as UserIcon,
  Compass,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  sendMessageApi,
  getMessagesApi,
  getConversationsApi,
  getUserByIdApi,
  markConversationAsReadApi,
} from "@/services/conversationsApis";
import { formatSkill } from "@/utils/formatSkill";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

const PAGE_SIZE = 30;

export default function Chat({ receiverId, conversationId }) {
  const router = useRouter();
  const { user: authUser } = useAuth();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [sendError, setSendError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [receiver, setReceiver] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [isNearBottom, setIsNearBottom] = useState(true);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const containerRef = useRef(null);
  const topSentinelRef = useRef(null);
  const isLoadingMoreRef = useRef(false);
  const preserveScrollRef = useRef(false);
  const activeConversationIdRef = useRef(conversationId);

  useEffect(() => {
    activeConversationIdRef.current = conversationId;
    isLoadingMoreRef.current = false;
  }, [conversationId]);

  const adjustTextareaHeight = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    const maxHeight = 120;
    textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
  }, []);

  useEffect(() => {
    adjustTextareaHeight();
  }, [text, adjustTextareaHeight]);

  const scrollToBottom = useCallback((behavior = "instant") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  }, []);

  useEffect(() => {
    if (!conversationId && !receiverId) return;
    let cancelled = false;

    const init = async () => {
      setLoading(true);
      setError(null);
      setSendError(null);
      setHasMore(true);
      setMessages([]);
      isLoadingMoreRef.current = false;

      try {
        if (conversationId) {
          let foundConv = null;
          let beforeCursor;
          for (let pageIdx = 0; pageIdx < 10; pageIdx++) {
            const convRes = await getConversationsApi({
              limit: 50,
              ...(beforeCursor ? { before: beforeCursor } : {}),
            });
            if (cancelled) return;
            const list = convRes?.success && Array.isArray(convRes.data) ? convRes.data : [];
            foundConv = list.find((c) => c._id === conversationId);
            if (foundConv || list.length < 50 || !convRes?.hasMore) break;
            beforeCursor = list[list.length - 1]?.lastMessageAt;
            if (!beforeCursor) break;
          }
          if (foundConv) {
            const other = foundConv.participants?.find(
              (p) => p._id !== authUser?._id
            );
            if (other) setReceiver(other);
          }

          const msgRes = await getMessagesApi(conversationId, { limit: PAGE_SIZE });
          if (cancelled) return;
          if (msgRes?.success && msgRes.data) {
            setMessages(msgRes.data.messages);
            setHasMore(msgRes.data.hasMore);
            if (!foundConv) {
              const otherSender = msgRes.data.messages.find(
                (m) => m.sender?._id && m.sender._id !== authUser?._id
              )?.sender;
              if (otherSender) setReceiver(otherSender);
            }
          } else {
            setError(msgRes?.message || "Failed to load chat.");
          }

          await markConversationAsReadApi(conversationId);
        } else if (receiverId) {
          const userRes = await getUserByIdApi(receiverId);
          if (cancelled) return;
          if (userRes?.success && userRes.data) {
            setReceiver(userRes.data);
          } else {
            setError(userRes?.message || "Failed to load user.");
          }
        }
      } catch {
        if (!cancelled) setError("Failed to load chat.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    init();
    return () => {
      cancelled = true;
    };
  }, [conversationId, receiverId, authUser?._id, retryCount]);

  useEffect(() => {
    if (loading) return;

    if (preserveScrollRef.current) {
      preserveScrollRef.current = false;
      return;
    }

    if (isNearBottom) {
      scrollToBottom("instant");
    }
  }, [messages, loading, isNearBottom, scrollToBottom]);

  useEffect(() => {
    if (loading || !conversationId) return;

    const container = containerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
      setIsNearBottom(distanceFromBottom < 100);
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => container.removeEventListener("scroll", handleScroll);
  }, [loading, conversationId]);

  const loadOlderMessages = useCallback(async () => {
    if (isLoadingMoreRef.current || !hasMore || !conversationId) return;

    const requestConversationId = conversationId;
    isLoadingMoreRef.current = true;
    setLoadingMore(true);

    const oldestMessage = messages[0];
    const cursor = oldestMessage?._id;

    try {
      const res = await getMessagesApi(requestConversationId, {
        limit: PAGE_SIZE,
        before: cursor,
      });

      if (activeConversationIdRef.current !== requestConversationId) {
        return;
      }

      if (res?.success && res.data) {
        const { messages: olderMessages, hasMore: more } = res.data;

        if (olderMessages.length > 0) {
          preserveScrollRef.current = true;

          setMessages((prev) => {
            const existingIds = new Set(prev.map((m) => m._id));
            const newMessages = olderMessages.filter((m) => !existingIds.has(m._id));

            if (newMessages.length === 0) return prev;

            const container = containerRef.current;
            const previousScrollHeight = container?.scrollHeight ?? 0;

            requestAnimationFrame(() => {
              if (container) {
                const newScrollHeight = container.scrollHeight;
                container.scrollTop += newScrollHeight - previousScrollHeight;
              }
            });

            return [...newMessages, ...prev];
          });
        }

        setHasMore(more);
      }
    } catch {
      if (activeConversationIdRef.current === requestConversationId) {
        setError("Failed to load older messages.");
      }
    } finally {
      if (activeConversationIdRef.current === requestConversationId) {
        setLoadingMore(false);
        isLoadingMoreRef.current = false;
      }
    }
  }, [conversationId, messages, hasMore]);

  useEffect(() => {
    if (loading || !conversationId || !hasMore) return;

    const sentinel = topSentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && !isLoadingMoreRef.current && hasMore) {
          loadOlderMessages();
        }
      },
      { root: containerRef.current, threshold: 0.1 }
    );

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [loading, conversationId, hasMore, loadOlderMessages]);

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setSendError(null);
    try {
      const targetReceiverId = receiverId || receiver?._id;
      const res = await sendMessageApi(targetReceiverId, trimmed);

      if (res?.success && res.data) {
        const newMessage = {
          _id: res.data.message._id,
          conversationId: res.data.conversationId,
          sender: {
            _id: authUser._id,
            name: authUser.name,
            username: authUser.username,
            profileImage: authUser.profileImage,
          },
          text: trimmed,
          isRead: false,
          createdAt: res.data.message.createdAt,
          updatedAt: res.data.message.updatedAt,
        };

        setMessages((prev) => [...prev, newMessage]);
        setText("");
        setIsNearBottom(true);
        requestAnimationFrame(() => scrollToBottom("smooth"));
        if (textareaRef.current) {
          textareaRef.current.style.height = "auto";
        }

        if (!conversationId && res.data.conversationId) {
          router.replace(`/messages/${res.data.conversationId}`);
        }
      } else {
        setSendError(res?.message || "Failed to send message.");
      }
    } catch {
      setSendError("Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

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
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  if (!conversationId && !receiverId) {
    return (
      <div
        className="flex flex-col h-full flex-1 min-w-0 items-center justify-center p-8 text-center bg-page/40"
        role="status"
        aria-label="No conversation selected"
      >
        <div className="w-14 h-14 rounded-2xl bg-accent-soft text-accent flex items-center justify-center mb-4">
          <MessageSquare className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <h3 className="text-base font-semibold text-ink mb-1">Your Messages</h3>
        <p className="text-xs text-muted max-w-sm mb-5 leading-relaxed">
          Select a conversation from the left to start chatting, or browse developer profiles to connect and collaborate.
        </p>
        <button
          type="button"
          onClick={() => router.push("/users/explore")}
          className="inline-flex items-center gap-2 px-4 py-2 bg-accent text-accent-ink rounded-xl text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
        >
          <Users className="w-4 h-4" strokeWidth={1.75} />
          <span>Explore Developers</span>
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col h-full flex-1 min-w-0" role="status" aria-label="Loading chat">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-line bg-surface">
          <SkeletonBox className="w-9 h-9 shrink-0" rounded="rounded-full" />
          <div className="space-y-1.5">
            <SkeletonBox className="h-3.5 w-28" />
            <SkeletonBox className="h-3 w-20" />
          </div>
        </div>
        <div className="flex-1 p-4 space-y-3 overflow-hidden">
          <div className="flex justify-start">
            <SkeletonBox className="h-10 w-52" rounded="rounded-2xl" />
          </div>
          <div className="flex justify-end">
            <SkeletonBox className="h-12 w-64" rounded="rounded-2xl" />
          </div>
          <div className="flex justify-start">
            <SkeletonBox className="h-14 w-60" rounded="rounded-2xl" />
          </div>
          <div className="flex justify-end">
            <SkeletonBox className="h-10 w-44" rounded="rounded-2xl" />
          </div>
        </div>
        <div className="p-3 border-t border-line bg-surface flex items-center gap-2">
          <SkeletonBox className="h-10 flex-1" rounded="rounded-xl" />
          <SkeletonBox className="w-10 h-10 shrink-0" rounded="rounded-xl" />
        </div>
      </div>
    );
  }

  if (error && messages.length === 0) {
    return (
      <div className="flex flex-col h-full flex-1 min-w-0" role="alert" aria-label="Error loading chat">
        <div className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-line bg-surface">
          <button
            type="button"
            onClick={() => router.push("/messages")}
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-2 transition-colors cursor-pointer"
            aria-label="Back to conversations"
          >
            <ArrowLeft className="w-4 h-4 text-ink" strokeWidth={1.75} />
          </button>
          <span className="text-sm font-medium text-ink">Messages</span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="text-xs text-danger font-medium">{error}</p>
          <button
            type="button"
            onClick={() => setRetryCount((c) => c + 1)}
            className="px-3.5 py-1.5 rounded-lg bg-accent text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-1 min-w-0">
      {/* Center Chat Stream */}
      <div className="flex flex-col h-full flex-1 min-w-0 bg-page/40">
        {/* Chat Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-line bg-surface">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => router.push("/messages")}
              className="md:hidden shrink-0 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-surface-2 transition-colors cursor-pointer"
              aria-label="Back to conversations"
            >
              <ArrowLeft className="w-4 h-4 text-ink" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              onClick={() => receiver?.username && router.push(`/users/${receiver.username}`)}
              className="relative shrink-0 cursor-pointer"
            >
              <div className="w-9 h-9 rounded-full bg-accent-soft border border-line flex items-center justify-center text-xs font-semibold text-accent overflow-hidden">
                {receiver?.profileImage ? (
                  <img
                    src={receiver.profileImage}
                    alt={receiver.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  getInitials(receiver?.name)
                )}
              </div>
            </button>

            <button
              type="button"
              onClick={() => receiver?.username && router.push(`/users/${receiver.username}`)}
              className="min-w-0 text-left cursor-pointer"
            >
              <p className="text-sm font-semibold text-ink truncate hover:text-accent transition-colors leading-tight">
                {receiver?.name || "Unknown"}
              </p>
              <p className="text-[11px] text-muted truncate mt-0.5">
                {receiver?.role || (receiver?.username ? `@${receiver.username}` : "")}
              </p>
            </button>
          </div>

          {receiver?.username && (
            <button
              type="button"
              onClick={() => router.push(`/users/${receiver.username}`)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line bg-page text-xs font-medium text-ink hover:border-accent/40 hover:text-accent transition-colors cursor-pointer shrink-0"
            >
              <span>Profile</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          )}
        </div>

        {/* Messages Log */}
        <div
          ref={containerRef}
          className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3"
          role="log"
          aria-label="Chat messages"
          aria-live="polite"
        >
          <div ref={topSentinelRef} className="h-1" />

          {loadingMore && (
            <div className="flex justify-center py-2" role="status" aria-label="Loading older messages">
              <p className="text-xs text-muted">Loading older messages...</p>
            </div>
          )}

          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-64 text-center p-6" role="status" aria-label="No messages yet">
              <div className="w-11 h-11 rounded-xl bg-accent-soft text-accent flex items-center justify-center mb-3">
                <MessageSquare className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <p className="text-sm font-semibold text-ink mb-1">Start a conversation</p>
              <p className="text-xs text-muted max-w-xs">
                Send your first message to begin collaborating.
              </p>
            </div>
          )}

          {messages.map((message) => {
            const isMe = message.sender?._id === authUser?._id;
            return (
              <div
                key={message._id}
                className={`flex items-end gap-2 ${isMe ? "justify-end" : "justify-start"}`}
              >
                {!isMe && (
                  <div className="w-7 h-7 rounded-full bg-accent-soft border border-line flex items-center justify-center text-[10px] font-semibold text-accent overflow-hidden shrink-0">
                    {receiver?.profileImage ? (
                      <img
                        src={receiver.profileImage}
                        alt={receiver.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      getInitials(receiver?.name)
                    )}
                  </div>
                )}

                <div
                  className={`max-w-[75%] sm:max-w-[65%] px-3.5 py-2.5 rounded-2xl text-[13px] leading-relaxed ${
                    isMe
                      ? "bg-accent text-accent-ink rounded-br-sm"
                      : "bg-surface text-ink border border-line rounded-bl-sm"
                  }`}
                >
                  <p className="whitespace-pre-wrap break-words">{message.text}</p>
                  <div
                    className={`flex items-center justify-end gap-1 mt-1 text-[10px] tabular-nums ${
                      isMe ? "text-accent-ink/75" : "text-muted"
                    }`}
                  >
                    <span>{formatTime(message.createdAt)}</span>
                    {isMe && <CheckCheck className="w-3 h-3" strokeWidth={2} />}
                  </div>
                </div>
              </div>
            );
          })}

          <div ref={messagesEndRef} className="h-1" />
        </div>

        {!isNearBottom && messages.length > 0 && (
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setIsNearBottom(true);
                scrollToBottom("smooth");
              }}
              aria-label="Jump to latest messages"
              className="absolute -top-12 right-4 z-10 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-surface border border-line shadow-md text-xs font-medium text-ink hover:border-accent/40 cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5 text-accent" />
              <span>Latest</span>
            </button>
          </div>
        )}

        {error && messages.length > 0 && (
          <div className="px-4 py-2 text-xs text-danger bg-danger/5 border-t border-danger/20" role="alert">
            {error}
          </div>
        )}

        {/* Composer */}
        {sendError && (
          <div role="alert" className="px-4 py-1.5 text-xs text-danger bg-danger/10 border-t border-danger/20 flex items-center justify-between gap-2">
            <span>{sendError}</span>
            <button
              type="button"
              onClick={handleSend}
              disabled={sending || !text.trim()}
              className="px-2.5 py-0.5 rounded-md bg-danger/15 hover:bg-danger/25 text-danger font-semibold cursor-pointer disabled:opacity-50"
            >
              Retry
            </button>
          </div>
        )}
        <div className="p-3 border-t border-line bg-surface safe-area-bottom space-y-1">
          <div className="flex items-end gap-2">
            <textarea
              ref={textareaRef}
              placeholder="Type a message"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (sendError) setSendError(null);
              }}
              onKeyDown={handleKeyDown}
              rows={1}
              aria-label="Type a message"
              className="flex-1 px-3.5 py-2.5 text-base md:text-sm rounded-xl bg-page border border-line text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent resize-none max-h-[120px] overflow-y-auto"
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={sending || !text.trim()}
              className="w-10 h-10 shrink-0 rounded-xl bg-accent text-accent-ink flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
          <p className="hidden sm:block text-[10px] text-muted px-1">
            Enter to send · Shift+Enter for new line
          </p>
        </div>
      </div>

      {/* Right Receiver Profile Rail */}
      {receiver && (
        <aside className="hidden xl:flex w-72 shrink-0 border-l border-line bg-surface flex-col justify-between overflow-y-auto no-scrollbar">
          <div>
            {/* Mini Banner + Avatar */}
            <div className="relative h-24 w-full bg-surface-2">
              <Image
                src="/assets/dashboard/light/hero-banner.jpg"
                alt=""
                fill
                sizes="288px"
                className="object-cover object-right dark:hidden"
              />
              <Image
                src="/assets/dashboard/dark/hero-banner.jpg"
                alt=""
                fill
                sizes="288px"
                className="object-cover object-right hidden dark:block"
              />
              <div className="absolute -bottom-6 left-4 w-12 h-12 rounded-full bg-accent-soft border-2 border-surface flex items-center justify-center text-sm font-semibold text-accent overflow-hidden">
                {receiver.profileImage ? (
                  <img
                    src={receiver.profileImage}
                    alt={receiver.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  getInitials(receiver.name)
                )}
              </div>
            </div>

            <div className="pt-8 px-4 pb-4 space-y-3 border-b border-line">
              <div>
                <h3 className="text-sm font-semibold text-ink truncate">
                  {receiver.name || "Developer"}
                </h3>
                {receiver.username && (
                  <p className="text-xs text-muted truncate">@{receiver.username}</p>
                )}
              </div>

              {receiver.role && (
                <p className="text-xs font-medium text-accent">{receiver.role}</p>
              )}

              {receiver.bio && (
                <p className="text-xs text-muted leading-relaxed line-clamp-3">
                  {receiver.bio}
                </p>
              )}

              {receiver.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {receiver.skills.slice(0, 5).map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-accent-soft text-accent text-[11px] font-medium"
                    >
                      {formatSkill(skill)}
                    </span>
                  ))}
                </div>
              )}

              {receiver.username && (
                <button
                  type="button"
                  onClick={() => router.push(`/users/${receiver.username}`)}
                  className="w-full h-9 rounded-xl border border-line bg-page text-xs font-medium text-ink hover:border-accent/40 hover:text-accent inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>View Profile</span>
                  <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              )}
            </div>
          </div>

          <div className="p-4 space-y-2">
            <p className="text-xs font-medium text-muted">Quick Links</p>
            <div className="grid grid-cols-2 gap-2">
              {receiver.username && (
                <button
                  type="button"
                  onClick={() => router.push(`/users/${receiver.username}`)}
                  className="p-2.5 rounded-xl bg-page border border-line text-center hover:border-accent/40 transition-colors cursor-pointer space-y-1"
                >
                  <UserIcon className="w-4 h-4 text-accent mx-auto" strokeWidth={1.75} />
                  <p className="text-[11px] font-medium text-ink">Profile</p>
                </button>
              )}
              <button
                type="button"
                onClick={() => router.push("/projects/explore")}
                className="p-2.5 rounded-xl bg-page border border-line text-center hover:border-accent/40 transition-colors cursor-pointer space-y-1"
              >
                <Compass className="w-4 h-4 text-accent mx-auto" strokeWidth={1.75} />
                <p className="text-[11px] font-medium text-ink">Explore</p>
              </button>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
