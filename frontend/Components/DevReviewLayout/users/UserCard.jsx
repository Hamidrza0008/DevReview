"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  FolderGit2,
  Star,
  Users,
  UserPlus,
  UserCheck,
  MessageSquare,
  ArrowUpRight,
} from "lucide-react";
import { formatSkill } from "@/utils/formatSkill";

export default function UserCard({
  dev,
  onToggleFollow,
  followLoading = false,
}) {
  const router = useRouter();
  const displayName = dev.name || dev.username || "Developer";
  const avatarSrc =
    dev.profileImage ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0D7A82&color=fff`;

  const projectsCount = dev.totalProjects ?? dev.projects?.length ?? 0;
  const reviewsCount = dev.totalReviews ?? dev.reviews?.length ?? 0;
  const followersCount = dev.followersCount ?? dev.followers?.length ?? 0;

  return (
    <article
      onClick={() => dev.username && router.push(`/users/${dev.username}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget) return;
        if (dev.username && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          router.push(`/users/${dev.username}`);
        }
      }}
      className="bg-surface border border-line rounded-2xl p-4 flex flex-col justify-between gap-3.5 h-full cursor-pointer group hover:border-accent/45 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Image
              src={avatarSrc}
              alt={displayName}
              width={40}
              height={40}
              className="w-10 h-10 rounded-full object-cover ring-1 ring-line shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <h3 className="text-sm font-semibold text-ink truncate group-hover:text-accent transition-colors">
                  {displayName}
                </h3>
                {dev.isVerified && (
                  <BadgeCheck className="w-3.5 h-3.5 text-accent shrink-0" strokeWidth={2} />
                )}
              </div>
              {dev.username && (
                <p className="text-[11px] text-muted truncate">@{dev.username}</p>
              )}
            </div>
          </div>

          <ArrowUpRight
            className="w-4 h-4 text-muted group-hover:text-accent transition-colors shrink-0"
            strokeWidth={1.75}
          />
        </div>

        {/* Role & Bio */}
        <div className="space-y-1">
          <p className="text-xs font-medium text-accent truncate">
            {dev.role || "Developer"}
          </p>
          <p className="text-xs text-muted leading-relaxed line-clamp-2 min-h-[2.4em]">
            {dev.bio || "Building projects and collaborating on DevReview."}
          </p>
        </div>

        {/* Skills */}
        {dev.skills?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {dev.skills.slice(0, 3).map((skill, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-accent-soft text-accent text-[11px] font-medium"
              >
                {formatSkill(skill)}
              </span>
            ))}
            {dev.skills.length > 3 && (
              <span className="px-2 py-0.5 rounded-md bg-surface-2 text-muted text-[11px]">
                +{dev.skills.length - 3}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Stats + Actions */}
      <div className="space-y-3 pt-3 border-t border-line">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-page py-1.5 px-1">
            <p className="text-xs font-semibold text-ink tabular-nums flex items-center justify-center gap-1">
              <FolderGit2 className="w-3 h-3 text-accent" strokeWidth={1.75} />
              {projectsCount}
            </p>
            <p className="text-[10px] text-muted">Projects</p>
          </div>
          <div className="rounded-lg bg-page py-1.5 px-1">
            <p className="text-xs font-semibold text-ink tabular-nums flex items-center justify-center gap-1">
              <Star className="w-3 h-3 text-star" strokeWidth={1.75} />
              {reviewsCount}
            </p>
            <p className="text-[10px] text-muted">Reviews</p>
          </div>
          <div className="rounded-lg bg-page py-1.5 px-1">
            <p className="text-xs font-semibold text-ink tabular-nums flex items-center justify-center gap-1">
              <Users className="w-3 h-3 text-info" strokeWidth={1.75} />
              {followersCount}
            </p>
            <p className="text-[10px] text-muted">Followers</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={followLoading}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFollow(dev._id, dev.username);
            }}
            className={`flex-1 h-8 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${
              dev.isFollowing
                ? "bg-surface-2 border border-line text-ink hover:border-danger/40 hover:text-danger"
                : "bg-accent text-accent-ink hover:opacity-90"
            }`}
          >
            {dev.isFollowing ? (
              <>
                <UserCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Following</span>
              </>
            ) : (
              <>
                <UserPlus className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Follow</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/messages/user/${dev._id}`);
            }}
            aria-label={`Message ${displayName}`}
            title={`Message ${displayName}`}
            className="w-8 h-8 rounded-xl bg-page border border-line text-muted hover:text-accent hover:border-accent/40 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <MessageSquare className="w-3.5 h-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </article>
  );
}
