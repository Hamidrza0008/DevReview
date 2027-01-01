"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import Sidebar from "@/Components/DevReviewLayout/Sidebar";
import AppShellSkeleton from "@/Components/Skeleton/AppShellSkeleton";
import { SidebarProvider, useSidebar } from "@/context/SidebarContext";

function DashboardLayoutInner({ children }) {
  const { user, loading, loggingOut } = useAuth();
  const { collapsed } = useSidebar();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user && !loggingOut) {
      router.push("/auth/login");
    }
  }, [user, loading, loggingOut, router]);

  if (loading) return <AppShellSkeleton />;
  if (!user) return null;

  return (
    <div className="min-h-screen bg-page">
      <Sidebar />
      <div
        className={`min-h-screen flex flex-col pt-14 pb-20 md:pt-0 md:pb-0 transition-all duration-300 ${
          collapsed ? "md:pl-16" : "md:pl-64"
        }`}
      >
        <main id="main-content" className="flex-1">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }) {
  return (
    <SidebarProvider>
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </SidebarProvider>
  );
}
