"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Circle, UserCheck } from "lucide-react";

export function getProfileCompletion(user) {
  const checks = [
    {
      label: "Basic Information",
      done: Boolean(user?.name && user?.username),
    },
    {
      label: "Profile Picture",
      done: Boolean(user?.profileImage),
    },
    {
      label: "Skills & Tech Stack",
      done: Array.isArray(user?.skills) && user.skills.length > 0,
    },
    {
      label: "Bio & About",
      done: Boolean(user?.bio && user.bio.trim().length > 0),
    },
    {
      label: "Social Links",
      done: Boolean(user?.githubUrl || user?.portfolioUrl),
    },
  ];

  const completedCount = checks.filter((c) => c.done).length;
  const percentage = Math.round((completedCount / checks.length) * 100);

  return {
    checks,
    completedCount,
    percentage,
    isComplete: percentage === 100,
  };
}

export default function ProfileCompletionCard({ user }) {
  const router = useRouter();
  const { checks, percentage, isComplete } = getProfileCompletion(user);

  if (isComplete) return null;

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <section className="bg-surface border border-line rounded-2xl p-5 flex flex-col justify-between h-full">
      <div className="flex items-center gap-2 mb-4">
        <UserCheck className="w-4 h-4 text-accent" strokeWidth={1.75} />
        <h2 className="text-sm font-semibold text-ink">Profile Completion</h2>
      </div>

      <div className="flex items-center gap-4 my-auto">
        <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 88 88">
            <circle
              cx="44"
              cy="44"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              className="text-surface-2"
            />
            <circle
              cx="44"
              cy="44"
              r={radius}
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="text-accent transition-[stroke-dashoffset] duration-500"
            />
          </svg>
          <span className="absolute text-base font-semibold text-ink tabular-nums">
            {percentage}%
          </span>
        </div>

        <ul className="space-y-1.5 flex-1 min-w-0">
          {checks.map((item) => (
            <li
              key={item.label}
              className="flex items-center gap-2 text-xs leading-tight"
            >
              {item.done ? (
                <Check className="w-3.5 h-3.5 text-accent shrink-0" strokeWidth={2.25} />
              ) : (
                <Circle className="w-3.5 h-3.5 text-line shrink-0" strokeWidth={2} />
              )}
              <span
                className={`truncate ${
                  item.done ? "text-muted" : "text-ink font-medium"
                }`}
              >
                {item.label}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        onClick={() => router.push("/profile/my")}
        className="mt-4 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
      >
        <span>Complete Profile</span>
        <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
      </button>
    </section>
  );
}
