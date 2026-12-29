"use client";

import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LayoutGrid, Compass, MessageSquare, Bell, MoreHorizontal } from "lucide-react";
import { isMenuActive, menuItems, PRIMARY_MOBILE_PATHS, useUnreadCounts } from "./navConfig";
import MobileMoreSheet from "./MobileMoreSheet";

const PRIMARY_TABS = [
  { name: "Dashboard", label: "Home", icon: LayoutGrid, path: "/dashboard" },
  { name: "Explore Projects", label: "Explore", icon: Compass, path: "/projects/explore" },
  { name: "Messages", label: "Chat", icon: MessageSquare, path: "/messages" },
  { name: "Notifications", label: "Alerts", icon: Bell, path: "/notifications" },
];

export default function MobileBottomBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [moreOpen, setMoreOpen] = useState(false);
  const { unreadCount, notificationUnreadCount, reviewUnreadCount } =
    useUnreadCounts(pathname);

  const isSecondaryActive =
    menuItems.some(
      (item) =>
        !PRIMARY_MOBILE_PATHS.includes(item.path) && isMenuActive(item, pathname)
    ) || pathname.startsWith("/settings");

  return (
    <>
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-line px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-5 items-center gap-1 max-w-md mx-auto">
          {PRIMARY_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = isMenuActive(tab, pathname);
            const badge =
              tab.name === "Messages" && unreadCount > 0
                ? unreadCount
                : tab.name === "Notifications" && notificationUnreadCount > 0
                  ? notificationUnreadCount
                  : null;

            return (
              <button
                key={tab.path}
                type="button"
                onClick={() => router.push(tab.path)}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
                  active ? "text-accent" : "text-muted hover:text-ink"
                }`}
              >
                <span
                  className={`relative w-9 h-7 rounded-full flex items-center justify-center transition-colors ${
                    active ? "bg-accent-soft" : ""
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2 : 1.75} />
                  {badge && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-like text-white text-[9px] font-semibold flex items-center justify-center tabular-nums leading-none">
                      {badge > 99 ? "99+" : badge}
                    </span>
                  )}
                </span>
                <span className="text-[10px] font-medium leading-none truncate">
                  {tab.label}
                </span>
              </button>
            );
          })}

          {/* More Button (opens bottom sheet) */}
          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-expanded={moreOpen}
            aria-controls="mobile-more-sheet"
            aria-label="More navigation options"
            className={`relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-xl transition-colors cursor-pointer ${
              moreOpen || isSecondaryActive
                ? "text-accent"
                : "text-muted hover:text-ink"
            }`}
          >
            <span
              className={`relative w-9 h-7 rounded-full flex items-center justify-center transition-colors ${
                moreOpen || isSecondaryActive ? "bg-accent-soft" : ""
              }`}
            >
              <MoreHorizontal
                className="w-[18px] h-[18px]"
                strokeWidth={moreOpen || isSecondaryActive ? 2 : 1.75}
              />
              {reviewUnreadCount > 0 && (
                <span className="absolute top-0.5 right-1 w-2 h-2 rounded-full bg-like ring-2 ring-surface" />
              )}
            </span>
            <span className="text-[10px] font-medium leading-none">More</span>
          </button>
        </div>
      </nav>

      <MobileMoreSheet
        isOpen={moreOpen}
        onClose={() => setMoreOpen(false)}
        reviewUnreadCount={reviewUnreadCount}
      />
    </>
  );
}
