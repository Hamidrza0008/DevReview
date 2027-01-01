"use client";

import React from "react";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import {
  LogOut,
  Home,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowRight,
  Settings,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useSidebar } from "@/context/SidebarContext";
import { DevReviewMark, DevReviewWordmark } from "@/Components/shared/DevReviewLogo";
import { ThemeToggle } from "@/Components/LandingPage/atoms";
import { menuItems, isMenuActive, useUnreadCounts } from "./navigation/navConfig";
import MobileBottomBar from "./navigation/MobileBottomBar";

function BrandLogo({ collapsed, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 cursor-pointer group text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
    >
      <DevReviewMark size={28} className="transition-transform duration-150 group-active:scale-95" />
      {!collapsed && (
        <DevReviewWordmark className="text-[17px]" />
      )}
    </button>
  );
}

function NavList({ onNavigate, forceExpanded = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const { collapsed: sidebarCollapsed } = useSidebar();
  const collapsed = forceExpanded ? false : sidebarCollapsed;
  const { unreadCount, notificationUnreadCount, reviewUnreadCount } =
    useUnreadCounts(pathname);

  return (
    <nav
      className={`py-2 space-y-0.5 ${collapsed ? "px-2" : "px-3"}`}
      aria-label="Primary navigation"
    >
      {menuItems.map((item) => {
        const Icon = item.icon;
        const isActive = isMenuActive(item, pathname);
        const badgeValue =
          item.name === "Messages" && unreadCount > 0
            ? unreadCount
            : item.name === "Notifications" && notificationUnreadCount > 0
              ? notificationUnreadCount
              : item.name === "Reviews Received" && reviewUnreadCount > 0
                ? reviewUnreadCount
                : null;

        return (
          <button
            key={item.name}
            type="button"
            onClick={() => {
              router.push(item.path);
              onNavigate?.();
            }}
            aria-current={isActive ? "page" : undefined}
            title={collapsed ? item.name : undefined}
            className={`w-full h-8 flex items-center justify-between rounded-lg text-[13px] transition-colors duration-150 group relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              collapsed ? "justify-center px-2" : "px-2.5"
            } ${
              isActive
                ? "bg-accent text-accent-ink dark:bg-gradient-to-r dark:from-[#0F525A] dark:to-[#0B353D] dark:text-white font-medium border border-accent/20 dark:border-[#2ED8C3]/30"
                : "text-muted dark:text-[#82A6B3] font-normal hover:text-ink dark:hover:text-white hover:bg-surface-2 dark:hover:bg-[#102B36] border border-transparent"
            }`}
          >
            <div className={`flex items-center ${collapsed ? "gap-0 relative" : "gap-2.5 min-w-0"}`}>
              <span className="w-4 h-4 flex items-center justify-center shrink-0">
                <Icon
                  className={`w-4 h-4 transition-colors duration-150 ${
                    isActive
                      ? "text-accent-ink dark:text-[#2ED8C3]"
                      : "text-muted dark:text-[#6E93A0] group-hover:text-ink dark:group-hover:text-white"
                  }`}
                  strokeWidth={1.75}
                />
              </span>
              {collapsed && badgeValue && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-like ring-2 ring-surface dark:ring-[#071820]" />
              )}
              {!collapsed && <span className="truncate">{item.name}</span>}
            </div>

            {badgeValue && !collapsed && (
              <span className="min-w-[18px] h-[18px] px-1.5 inline-flex items-center justify-center rounded-full bg-like text-white text-[11px] font-medium leading-none tabular-nums">
                {badgeValue > 99 ? "99+" : badgeValue}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}

function PromoCard({ onNavigate }) {
  const router = useRouter();

  return (
    <div className="px-3 pb-3 shrink-0">
      <div
        onClick={() => {
          router.push("/projects/create");
          onNavigate?.();
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            router.push("/projects/create");
            onNavigate?.();
          }
        }}
        className="relative h-[176px] w-full rounded-xl overflow-hidden border border-line dark:border-white/10 cursor-pointer group select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Image
          src="/assets/sidebar/promo-card.jpg"
          alt="Developer coding on a laptop overlooking misty hills"
          fill
          sizes="240px"
          className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
          priority={false}
        />

        {/* Calm dark-teal scrim on left for crisp text legibility in both themes */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#07151A]/90 via-[#0A1D22]/60 to-transparent" />

        {/* Quote & Copy */}
        <div className="relative z-10 p-4 flex flex-col justify-between h-full">
          <div>
            <p className="text-[16px] font-semibold leading-[1.15] text-white tracking-tight">
              Build
              <br />
              Share
              <br />
              Grow
            </p>
            <p className="mt-2 text-[11px] leading-snug text-white/85 font-normal max-w-[152px]">
              Better developers.
              <br />
              Stronger community.
            </p>
          </div>

          <span className="text-[11px] font-medium text-[#2ED8C3]">
            Ship a project
          </span>
        </div>

        {/* CTA Arrow */}
        <span
          aria-hidden="true"
          className="absolute bottom-3 right-3 z-10 w-8 h-8 rounded-full bg-[#2ED8C3] text-[#051A1F] flex items-center justify-center transition-transform duration-150 group-hover:translate-x-0.5"
        >
          <ArrowRight className="w-4 h-4" strokeWidth={2} />
        </span>
      </div>
    </div>
  );
}

function ProfileFooter({ onNavigate, forceExpanded = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const isSettingsActive = pathname?.startsWith("/settings");
  const { user, logout } = useAuth();
  const { collapsed: sidebarCollapsed } = useSidebar();
  const collapsed = forceExpanded ? false : sidebarCollapsed;

  const displayName = user?.name || user?.username || "Guest User";
  const displayHandle = user?.username
    ? `@${user.username}`
    : user?.email || "@guest";
  const avatarSrc =
    user?.profileImage ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0F766E&color=fff`;

  if (collapsed) {
    return (
      <div className="border-t border-line dark:border-[#183A47] bg-surface dark:bg-[#071820] flex flex-col items-center py-2.5 gap-2 px-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            router.push("/profile/my");
            onNavigate?.();
          }}
          title={`${displayName} (${displayHandle})`}
          className="relative shrink-0 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-full"
        >
          <Image
            src={avatarSrc}
            alt="Profile avatar"
            width={32}
            height={32}
            className="w-8 h-8 rounded-full object-cover ring-1 ring-line dark:ring-[#183A47]"
          />
          <span className="absolute bottom-0 right-0 w-2 h-2 bg-ok rounded-full ring-2 ring-surface dark:ring-[#071820]" />
        </button>

        <ThemeToggle className="!w-7 !h-7 !rounded-lg !border-line dark:!border-[#183A47] !bg-surface-2 dark:!bg-[#102B36] !text-muted dark:!text-[#82A6B3] hover:!shadow-none hover:!scale-100 hover:!translate-y-0" />

        <button
          type="button"
          onClick={() => {
            router.push("/settings");
            onNavigate?.();
          }}
          title="Settings"
          aria-label="Settings"
          aria-current={isSettingsActive ? "page" : undefined}
          className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
            isSettingsActive
              ? "bg-accent/15 text-accent"
              : "text-muted dark:text-[#82A6B3] hover:text-ink dark:hover:text-white hover:bg-surface-2 dark:hover:bg-[#102B36]"
          }`}
        >
          <Settings className="w-4 h-4" strokeWidth={1.75} />
        </button>

        <button
          type="button"
          onClick={() => logout()}
          title="Log Out"
          aria-label="Log Out"
          className="w-7 h-7 flex items-center justify-center rounded-lg text-muted dark:text-[#82A6B3] hover:text-danger hover:bg-danger/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>
    );
  }

  return (
    <div className="border-t border-line dark:border-[#183A47] bg-surface dark:bg-[#071820] px-3 py-2.5 shrink-0">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            router.push("/profile/my");
            onNavigate?.();
          }}
          className="flex items-center gap-2 min-w-0 text-left group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
        >
          <div className="relative shrink-0">
            <Image
              src={avatarSrc}
              alt="Profile avatar"
              width={32}
              height={32}
              className="w-8 h-8 rounded-full object-cover ring-1 ring-line dark:ring-[#183A47]"
            />
            <span className="absolute bottom-0 right-0 w-2 h-2 bg-ok rounded-full ring-2 ring-surface dark:ring-[#071820]" />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-ink dark:text-white truncate leading-tight group-hover:text-accent transition-colors">
              {displayName}
            </p>
            <p className="text-[11px] text-muted dark:text-[#82A6B3] font-normal truncate leading-tight mt-0.5">
              {displayHandle}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <ThemeToggle className="!w-7 !h-7 !rounded-lg !border-line dark:!border-[#183A47] !bg-surface-2 dark:!bg-[#102B36] !text-muted dark:!text-[#82A6B3] hover:!shadow-none hover:!scale-100 hover:!translate-y-0" />
          <button
            type="button"
            onClick={() => {
              router.push("/settings");
              onNavigate?.();
            }}
            title="Account Settings"
            aria-label="Account Settings"
            aria-current={isSettingsActive ? "page" : undefined}
            className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
              isSettingsActive
                ? "bg-accent/15 text-accent"
                : "text-muted dark:text-[#82A6B3] hover:text-ink dark:hover:text-white hover:bg-surface-2 dark:hover:bg-[#102B36]"
            }`}
          >
            <Settings className="w-4 h-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            onClick={() => logout()}
            title="Log Out"
            aria-label="Log Out"
            className="w-7 h-7 flex items-center justify-center rounded-lg text-muted dark:text-[#82A6B3] hover:text-danger hover:bg-danger/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const router = useRouter();
  const { collapsed, toggle } = useSidebar();

  return (
    <>
      {/* ---- MOBILE TOP BAR ---- */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 h-14 flex items-center justify-between px-4 bg-surface/95 dark:bg-[#071820]/95 backdrop-blur-md border-b border-line dark:border-[#183A47]">
        <BrandLogo collapsed={false} onClick={() => router.push("/dashboard")} />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => router.push("/")}
            aria-label="Back to home"
            title="Back to Home"
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-line dark:border-white/10 bg-surface-2 dark:bg-white/[0.05] text-muted dark:text-[#9AB0B8] hover:text-ink dark:hover:text-white transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" strokeWidth={1.75} />
          </button>
          <ThemeToggle className="!w-9 !h-9 !rounded-lg !border-line dark:!border-white/10 !bg-surface-2 dark:!bg-white/[0.05] !text-muted dark:!text-[#9AB0B8] hover:!shadow-none hover:!scale-100 hover:!translate-y-0" />
        </div>
      </div>

      {/* ---- MOBILE BOTTOM BAR + MORE SHEET ---- */}
      <MobileBottomBar />

      {/* ---- DESKTOP SIDEBAR ---- */}
      <aside
        className={`bg-surface dark:bg-[#071820] border-r border-line dark:border-[#183A47] fixed top-0 bottom-0 left-0 z-30 flex-col justify-between transition-[width,background-color,border-color] duration-200 hidden md:flex ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        {/* Header */}
        <div
          className={`h-12 flex items-center border-b border-line dark:border-[#183A47] shrink-0 ${
            collapsed ? "justify-center px-2" : "justify-between px-3.5"
          }`}
        >
          {!collapsed && (
            <BrandLogo collapsed={false} onClick={() => router.push("/dashboard")} />
          )}

          <div className="flex items-center gap-0.5">
            {!collapsed && (
              <button
                type="button"
                onClick={() => router.push("/")}
                aria-label="Back to home"
                title="Back to Home"
                className="w-7 h-7 flex items-center justify-center rounded-lg text-muted dark:text-[#9AB0B8] hover:text-ink dark:hover:text-white hover:bg-surface-2 dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" strokeWidth={1.75} />
              </button>
            )}
            <button
              type="button"
              onClick={toggle}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-muted dark:text-[#9AB0B8] hover:text-ink dark:hover:text-white hover:bg-surface-2 dark:hover:bg-white/[0.07] transition-colors cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <PanelLeftClose className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
          <NavList />
        </div>

        {/* Promo Card + Footer */}
        <div className="shrink-0">
          {!collapsed && <PromoCard />}
          <ProfileFooter />
        </div>
      </aside>
    </>
  );
}
