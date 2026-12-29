"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Code2, MessageSquare, Users } from "lucide-react";
import { ThemeToggle } from "@/Components/LandingPage/atoms";
import {
  DevReviewMark,
  DevReviewWordmark,
} from "@/Components/shared/DevReviewLogo";

const HIGHLIGHTS = [
  { icon: Code2, label: "Showcase real builds" },
  { icon: MessageSquare, label: "Get honest peer reviews" },
  { icon: Users, label: "Connect with developers" },
];

export default function AuthShell({
  title,
  subtitle,
  badge = "DevReview",
  children,
}) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased flex">
      {/* Left Illustrated Brand Panel */}
      <aside className="hidden lg:flex lg:w-[46%] xl:w-1/2 relative overflow-hidden bg-[#06151C] border-r border-line">
        <Image
          src="/assets/auth/light/auth-hero.jpg"
          alt=""
          fill
          priority
          quality={95}
          sizes="50vw"
          className="object-cover dark:hidden"
        />
        <Image
          src="/assets/auth/dark/auth-hero.jpg"
          alt=""
          fill
          priority
          quality={95}
          sizes="50vw"
          className="object-cover hidden dark:block"
        />

        {/* Deep ocean-teal scrim for crisp white text */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#06151C]/95 via-[#071B24]/65 to-[#06151C]/40" />

        <div className="relative z-10 flex flex-col justify-between p-10 xl:p-12 w-full text-white">
          {/* Top Brand */}
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex items-center gap-2.5 w-fit cursor-pointer focus:outline-none"
          >
            <DevReviewMark size={34} />
            <DevReviewWordmark variant="on-accent" className="text-xl" />
          </button>

          {/* Bottom Copy */}
          <div className="space-y-6 max-w-md">
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#2ED8C3]/15 border border-[#2ED8C3]/30 text-[#2ED8C3] text-xs font-medium">
              {badge}
            </span>

            <div className="space-y-2">
              <h1 className="text-3xl xl:text-4xl font-semibold tracking-tight leading-tight text-white">
                {title}
              </h1>
              <p className="text-sm text-white/80 leading-relaxed">{subtitle}</p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-2">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 backdrop-blur-xs"
                  >
                    <Icon
                      className="w-4 h-4 text-[#2ED8C3] shrink-0"
                      strokeWidth={1.75}
                    />
                    <span className="text-xs font-medium text-white/90">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main id="main-content" className="flex-1 flex flex-col justify-between p-4 sm:p-8 lg:p-10 overflow-y-auto">
        <div className="flex items-center justify-between max-w-md w-full mx-auto">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Back to Home</span>
          </button>

          <ThemeToggle className="!w-8 !h-8 !rounded-lg !border-line !bg-surface !text-muted hover:!shadow-none hover:!scale-100 hover:!translate-y-0" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="w-full max-w-md mx-auto my-6 bg-surface border border-line rounded-2xl p-6 sm:p-8"
        >
          {/* Mobile Brand */}
          <div className="flex lg:hidden items-center gap-2 mb-6">
            <DevReviewMark size={28} />
            <DevReviewWordmark className="text-lg" />
          </div>

          {children}
        </motion.div>

        <p className="text-center text-[11px] text-muted max-w-md w-full mx-auto">
          DevReview · Developer Project Showcase &amp; Peer Feedback
        </p>
      </main>
    </div>
  );
}
