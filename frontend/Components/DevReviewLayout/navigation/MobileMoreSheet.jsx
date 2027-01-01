"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { LogOut, Plus, Settings, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ThemeToggle } from "@/Components/LandingPage/atoms";
import { isMenuActive, menuItems, PRIMARY_MOBILE_PATHS } from "./navConfig";

export default function MobileMoreSheet({
  isOpen,
  onClose,
  reviewUnreadCount = 0,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    const mql = window.matchMedia("(min-width: 768px)");
    const handleMediaChange = (e) => {
      if (e.matches) onClose();
    };
    if (mql.matches) onClose();
    window.addEventListener("keydown", handleKeyDown);
    mql.addEventListener("change", handleMediaChange);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      mql.removeEventListener("change", handleMediaChange);
    };
  }, [isOpen, onClose]);

  const secondaryItems = menuItems.filter(
    (item) => !PRIMARY_MOBILE_PATHS.includes(item.path)
  );

  const displayName = user?.name || user?.username || "Guest User";
  const displayHandle = user?.username
    ? `@${user.username}`
    : user?.email || "@guest";
  const avatarSrc =
    user?.profileImage ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0F766E&color=fff`;

  const navigate = (path) => {
    router.push(path);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="md:hidden fixed inset-0 bg-black/55 backdrop-blur-[2px] z-50"
          />

          <motion.section
            id="mobile-more-sheet"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            role="dialog"
            aria-modal="true"
            aria-label="More navigation menu"
            className="md:hidden fixed bottom-0 left-0 right-0 z-50 max-h-[82dvh] bg-surface border-t border-line rounded-t-3xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Drag Handle + Header */}
            <div className="pt-2.5 pb-3 px-4 border-b border-line shrink-0">
              <div className="w-10 h-1 rounded-full bg-line mx-auto mb-3" />
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold text-ink truncate">Explore Workspace</h2>
                  <p className="text-[11px] text-muted truncate">Quick access to all pages</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate("/projects/create")}
                    className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-accent text-accent-ink text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>New Project</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close menu"
                    className="w-8 h-8 rounded-xl bg-surface-2 text-muted hover:text-ink flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable Secondary Grid */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                {secondaryItems.map((item) => {
                  const Icon = item.icon;
                  const active = isMenuActive(item, pathname);
                  const badge =
                    item.name === "Reviews Received" && reviewUnreadCount > 0
                      ? reviewUnreadCount
                      : null;

                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => navigate(item.path)}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center justify-between gap-2 p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                        active
                          ? "bg-accent-soft border-accent/35 text-accent font-medium"
                          : "bg-page border-line text-ink hover:border-accent/30"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            active
                              ? "bg-accent text-accent-ink"
                              : "bg-surface-2 text-muted"
                          }`}
                        >
                          <Icon className="w-4 h-4" strokeWidth={1.75} />
                        </span>
                        <span className="text-xs truncate">{item.name}</span>
                      </span>

                      {badge && (
                        <span className="min-w-[18px] h-[18px] px-1.5 rounded-full bg-like text-white text-[10px] font-semibold inline-flex items-center justify-center tabular-nums shrink-0">
                          {badge > 99 ? "99+" : badge}
                        </span>
                      )}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => navigate("/settings")}
                  aria-current={pathname.startsWith("/settings") ? "page" : undefined}
                  className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                    pathname.startsWith("/settings")
                      ? "bg-accent-soft border-accent/35 text-accent font-medium"
                      : "bg-page border-line text-ink hover:border-accent/30"
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                      pathname.startsWith("/settings")
                        ? "bg-accent text-accent-ink"
                        : "bg-surface-2 text-muted"
                    }`}
                  >
                    <Settings className="w-4 h-4" strokeWidth={1.75} />
                  </span>
                  <span className="text-xs truncate">Settings</span>
                </button>
              </div>
            </div>

            {/* Footer Profile + Theme + Logout */}
            <div className="p-3.5 border-t border-line bg-page/60 flex flex-wrap items-center justify-between gap-2.5 shrink-0 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={() => navigate("/profile/my")}
                className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
              >
                <Image
                  src={avatarSrc}
                  alt="Profile avatar"
                  width={36}
                  height={36}
                  className="w-9 h-9 rounded-full object-cover ring-1 ring-line shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink truncate">
                    {displayName}
                  </p>
                  <p className="text-[11px] text-muted truncate">
                    {displayHandle}
                  </p>
                </div>
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <ThemeToggle className="!w-8 !h-8 !rounded-xl !border-line !bg-surface !text-muted" />
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    logout();
                  }}
                  aria-label="Log Out"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 h-8 rounded-xl bg-danger/10 text-danger text-xs font-medium whitespace-nowrap shrink-0 hover:bg-danger/15 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}
