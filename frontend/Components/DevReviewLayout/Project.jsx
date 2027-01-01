"use client";

import React, { useEffect, useRef, useState } from "react";
import { getSafeExternalUrl } from "@/utils/safeUrl";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import {
  ArrowLeft,
  GitBranch,
  ExternalLink,
  Heart,
  MessageSquare,
  Bookmark,
  Code2,
  Star,
  Edit3,
  Edit2,
  Trash2,
  Calendar,
  AlertCircle,
  Loader2,
  Globe,
  ArrowRight,
  ChevronRight,
  Share2,
  User as UserIcon,
} from "lucide-react";
import { getProjectById } from "@/services/getProjectByIdApi";
import { deleteProject } from "@/services/editProjectApi";
import { toggleLikes } from "@/services/toggleLikesApi";
import { toggleSaveProject } from "@/services/savedProjectsApi";
import {
  addReviews,
  deleteReview,
  editReview,
  getReviews,
} from "@/services/reviewApis";
import { ConfirmDialog } from "@/Components/shared";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

function ProjectSkeleton() {
  return (
    <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-9 space-y-4">
          <SkeletonBox className="h-48 w-full rounded-2xl" />
          <SkeletonBox className="h-12 w-full rounded-xl" />
          <SkeletonBox className="aspect-video w-full rounded-2xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SkeletonBox className="h-44 rounded-2xl" />
            <SkeletonBox className="h-44 rounded-2xl" />
          </div>
        </div>
        <div className="lg:col-span-3 space-y-4">
          <SkeletonBox className="h-44 rounded-2xl" />
          <SkeletonBox className="h-36 rounded-2xl" />
          <SkeletonBox className="h-40 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export default function SingleProject() {
  const router = useRouter();
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeTab, setActiveTab] = useState("overview");
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);

  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [editingReview, setEditingReview] = useState(null);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewToDelete, setReviewToDelete] = useState(null);
  const redirectTimerRef = useRef(null);
  const scrollTimerRef = useRef(null);
  const isLikingRef = useRef(false);
  const isSavingRef = useRef(false);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    };
  }, []);

  const currentLoggedInUserId = user?._id;
  const ownerId = project?.owner?._id?.toString();
  const showManagementActions =
    ownerId && currentLoggedInUserId && ownerId === currentLoggedInUserId;

  useEffect(() => {
    let isMounted = true;

    const fetchInitialData = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const [projectRes, reviewsRes] = await Promise.all([
          getProjectById(id),
          getReviews(id),
        ]);

        if (isMounted) {
          if (projectRes?.project) {
            setProject(projectRes.project);
            setLiked(Boolean(projectRes.isLiked));
            setBookmarked(Boolean(projectRes.isSaved));
            setLikesCount(projectRes.likesCount || 0);
          } else {
            setError("Project not found.");
          }
          if (reviewsRes?.reviews) {
            setReviews(reviewsRes.reviews);
          }
        }
      } catch {
        if (isMounted) setError("Failed to fetch project details.");
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchInitialData();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const refreshReviews = async () => {
    try {
      const res = await getReviews(id);
      if (res?.reviews) {
        const nextReviews = res.reviews;
        setReviews(nextReviews);
        const nextAvg =
          nextReviews.length > 0
            ? nextReviews.reduce((acc, curr) => acc + (curr.rating || 0), 0) /
              nextReviews.length
            : 0;
        setProject((prev) =>
          prev
            ? {
                ...prev,
                reviewsCount: nextReviews.length,
                averageRating: nextAvg,
              }
            : prev
        );
      }
    } catch {
      // silent
    }
  };

  const handleLikeButton = async () => {
    if (isLikingRef.current) return;
    isLikingRef.current = true;

    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikesCount((c) => (wasLiked ? Math.max(0, c - 1) : c + 1));

    try {
      const res = await toggleLikes(id);
      if (!res?.success) throw new Error(res?.message || "Action failed. Please try again.");
    } catch (err) {
      setLiked(wasLiked);
      setLikesCount((c) => (wasLiked ? c + 1 : Math.max(0, c - 1)));
      showToast("error", err?.message || "Action failed. Please try again.");
    } finally {
      isLikingRef.current = false;
    }
  };

  const handleSaveButton = async () => {
    if (isSavingRef.current) return;
    isSavingRef.current = true;

    const wasBookmarked = bookmarked;
    setBookmarked(!wasBookmarked);

    try {
      const res = await toggleSaveProject(id);
      if (!res?.success) throw new Error(res?.message || "Action failed. Please try again.");
    } catch (err) {
      setBookmarked(wasBookmarked);
      showToast("error", err?.message || "Action failed. Please try again.");
    } finally {
      isSavingRef.current = false;
    }
  };

  const executeDelete = async () => {
    try {
      setIsDeleting(true);
      const response = await deleteProject(id);
      if (response?.success) {
        showToast("success", "Project deleted successfully.");
        redirectTimerRef.current = setTimeout(() => router.push("/projects/my"), 800);
      } else {
        throw new Error("Deletion failed");
      }
    } catch {
      showToast("error", "Failed to delete project.");
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError("");

    if (!reviewComment.trim() || reviewRating === 0) {
      showToast("warning", "Please provide both a rating and a comment.");
      return;
    }

    setIsSubmittingReview(true);
    try {
      if (editingReview) {
        const res = await editReview(project._id, reviewRating, reviewComment);
        if (res && res.success === false) {
          setReviewError(res.message || "Failed to update review.");
          return;
        }
        showToast("success", "Review updated successfully.");
      } else {
        const res = await addReviews(id, reviewRating, reviewComment);
        if (res && res.success === false) {
          setReviewError(
            res.message || "You have already submitted a review for this project."
          );
          return;
        }
        showToast("success", "Review published.");
      }

      setReviewComment("");
      setReviewRating(0);
      setEditingReview(null);
      await refreshReviews();
    } catch {
      setReviewError("An unexpected error occurred while processing your review.");
      showToast("error", "Failed to process review.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleEditReviewSetup = (review) => {
    setActiveTab("reviews");
    setReviewError("");
    setReviewComment(review.review);
    setReviewRating(review.rating);
    setEditingReview(review);
    scrollTimerRef.current = setTimeout(() => {
      document
        .getElementById("review-form")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  };

  const confirmReviewDelete = async () => {
    if (!reviewToDelete) return;
    try {
      const res = await deleteReview(id);
      if (!res?.success) {
        showToast("error", res?.message || "Failed to delete review.");
        return;
      }
      showToast("success", "Review removed.");
      setEditingReview(null);
      setReviewComment("");
      setReviewRating(0);
      setReviewError("");
      await refreshReviews();
    } catch {
      showToast("error", "Failed to delete review.");
    } finally {
      setReviewToDelete(null);
    }
  };

  const isThumbnailValid = project?.thumbnail && project.thumbnail.trim() !== "";
  const hasLive = Boolean(getSafeExternalUrl(project?.liveUrl));
  const hasRepo = Boolean(getSafeExternalUrl(project?.githubUrl));
  const avgRating =
    project?.averageRating !== undefined && project?.averageRating !== null
      ? Number(project.averageRating).toFixed(1)
      : reviews.length > 0
        ? (
            reviews.reduce((acc, curr) => acc + (curr.rating || 0), 0) /
            reviews.length
          ).toFixed(1)
        : "0.0";

  const formattedDate = project?.createdAt
    ? new Date(project.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  const ownerName = project?.owner?.name || "Developer";
  const ownerUsername = project?.owner?.username;
  const ownerAvatar =
    project?.owner?.profileImage ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      ownerName
    )}&background=0D7A82&color=fff`;

  if (loading) {
    return (
      <div className="min-h-screen bg-page">
        <ProjectSkeleton />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-page flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-xl bg-danger/10 text-danger flex items-center justify-center mb-4">
          <AlertCircle className="w-6 h-6" strokeWidth={1.75} />
        </div>
        <h2 className="text-base font-semibold text-ink mb-1">
          {error || "Project not found"}
        </h2>
        <p className="text-xs text-muted mb-5">
          This project may have been removed or is unavailable.
        </p>
        <button
          type="button"
          onClick={() => router.push("/projects/explore")}
          className="px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium cursor-pointer"
        >
          Back to Explore
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased">
      <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          {/* Main Column */}
          <div className="lg:col-span-9 space-y-4">
            {/* Project Hero Header */}
            <section className="relative rounded-2xl overflow-hidden border border-line bg-surface p-5 sm:p-6 space-y-4">
              <div className="absolute inset-0 pointer-events-none select-none opacity-45">
                <Image
                  src="/assets/dashboard/light/hero-banner.jpg"
                  alt=""
                  fill
                  sizes="(max-width: 1280px) 100vw, 1100px"
                  className="object-cover object-[right_64%] dark:hidden"
                />
                <Image
                  src="/assets/dashboard/dark/hero-banner.jpg"
                  alt=""
                  fill
                  sizes="(max-width: 1280px) 100vw, 1100px"
                  className="object-cover object-[right_64%] hidden dark:block"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-surface from-25% via-surface/85 via-50% to-transparent to-70%" />
              </div>

              {/* Breadcrumb & Top Links */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-muted min-w-0">
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="inline-flex items-center gap-1 hover:text-ink transition-colors cursor-pointer shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Projects</span>
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-medium text-ink truncate">
                    {project.title}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {getSafeExternalUrl(project.liveUrl) && (
                    <a
                      href={getSafeExternalUrl(project.liveUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity"
                    >
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Live Demo</span>
                    </a>
                  )}
                  {getSafeExternalUrl(project.githubUrl) && (
                    <a
                      href={getSafeExternalUrl(project.githubUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface border border-line text-xs font-medium text-ink hover:border-accent/40 transition-colors"
                    >
                      <GitBranch className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>GitHub</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Identity */}
              <div className="relative z-10 flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-accent-soft border border-accent/20 text-accent flex items-center justify-center shrink-0 overflow-hidden relative">
                  {isThumbnailValid ? (
                    <Image
                      src={project.thumbnail}
                      alt={project.title}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : (
                    <Code2 className="w-6 h-6" strokeWidth={1.75} />
                  )}
                </div>

                <div className="min-w-0 space-y-2 flex-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight">
                      {project.title}
                    </h1>
                    {hasLive && (
                      <span className="px-2 py-0.5 rounded-md bg-accent-soft text-accent text-[11px] font-medium">
                        Live
                      </span>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-muted leading-relaxed max-w-2xl line-clamp-2">
                    {project.description}
                  </p>

                  {project.techStack?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {project.techStack.map((tech, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-accent-soft text-accent text-[11px] font-medium"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Metrics Strip */}
              <div className="relative z-10 flex flex-wrap items-center gap-5 pt-1 text-xs text-muted tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-like" strokeWidth={1.75} />
                  <strong className="text-ink font-semibold">{likesCount}</strong> Likes
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                  <strong className="text-ink font-semibold">{reviews.length}</strong> Reviews
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-star fill-star" strokeWidth={1.75} />
                  <strong className="text-ink font-semibold">{avgRating}</strong> Avg Rating
                </span>
                {formattedDate && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-muted" strokeWidth={1.75} />
                    <span>{formattedDate}</span>
                  </span>
                )}
              </div>
            </section>

            {/* Tabs */}
            <div
              className="flex items-center gap-2 overflow-x-auto no-scrollbar"
              role="tablist"
              aria-label="Project sections"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "overview"}
                onClick={() => setActiveTab("overview")}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  activeTab === "overview"
                    ? "bg-accent text-accent-ink"
                    : "bg-surface border border-line text-muted hover:text-ink"
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "reviews"}
                onClick={() => setActiveTab("reviews")}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                  activeTab === "reviews"
                    ? "bg-accent text-accent-ink"
                    : "bg-surface border border-line text-muted hover:text-ink"
                }`}
              >
                <span>Reviews</span>
                <span className="tabular-nums opacity-80">({reviews.length})</span>
              </button>
            </div>

            {activeTab === "overview" ? (
              <div className="space-y-4">
                {/* Full Showcase Image */}
                <div className="relative aspect-video w-full rounded-2xl overflow-hidden border border-line bg-surface-2">
                  {isThumbnailValid ? (
                    <Image
                      src={project.thumbnail}
                      alt={project.title}
                      fill
                      priority
                      sizes="(max-width: 1280px) 100vw, 1000px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-muted gap-2">
                      <Code2 className="w-10 h-10 opacity-40" />
                      <p className="text-xs">No project preview uploaded</p>
                    </div>
                  )}
                </div>

                {/* Overview + Tech Stack Row */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                  <section className="md:col-span-7 bg-surface border border-line rounded-2xl p-5 space-y-3">
                    <h2 className="text-sm font-semibold text-ink">
                      Project Overview
                    </h2>
                    <p className="text-xs sm:text-sm text-muted leading-relaxed whitespace-pre-line">
                      {project.description}
                    </p>
                  </section>

                  <section className="md:col-span-5 bg-surface border border-line rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-sm font-semibold text-ink">Tech Stack</h2>
                      <span className="text-xs text-muted tabular-nums">
                        {project.techStack?.length || 0} tools
                      </span>
                    </div>
                    {project.techStack?.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {project.techStack.map((tech, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1.5 rounded-xl bg-page border border-line text-xs font-medium text-ink"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted">No technologies listed.</p>
                    )}
                  </section>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Review Form */}
                <section
                  id="review-form"
                  className="bg-surface border border-line rounded-2xl p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-ink">
                      {editingReview ? "Edit Your Review" : "Write a Review"}
                    </h2>
                    {editingReview && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingReview(null);
                          setReviewComment("");
                          setReviewRating(0);
                          setReviewError("");
                        }}
                        className="text-xs font-medium text-muted hover:text-ink cursor-pointer"
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleReviewSubmit} className="space-y-3.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted mr-1">Rating:</span>
                      {[1, 2, 3, 4, 5].map((starVal) => (
                        <button
                          key={starVal}
                          type="button"
                          onMouseEnter={() => setHoveredRating(starVal)}
                          onMouseLeave={() => setHoveredRating(0)}
                          onClick={() => setReviewRating(starVal)}
                          aria-label={`Rate ${starVal} stars`}
                          className="p-0.5 cursor-pointer"
                        >
                          <Star
                            className={`w-5 h-5 transition-colors ${
                              starVal <= (hoveredRating || reviewRating)
                                ? "text-star fill-star"
                                : "text-line"
                            }`}
                          />
                        </button>
                      ))}
                    </div>

                    <textarea
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      rows={3}
                      placeholder="Share constructive feedback on architecture, UI, or code quality..."
                      className="w-full p-3 rounded-xl bg-page border border-line text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent resize-none"
                    />

                    {reviewError && (
                      <p className="text-xs text-danger" role="alert">
                        {reviewError}
                      </p>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isSubmittingReview}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 disabled:opacity-60 cursor-pointer"
                      >
                        {isSubmittingReview && (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        )}
                        <span>
                          {editingReview ? "Update Review" : "Submit Review"}
                        </span>
                      </button>
                    </div>
                  </form>
                </section>

                {/* Reviews List */}
                {reviews.length === 0 ? (
                  <div className="bg-surface border border-line rounded-2xl p-10 text-center space-y-2">
                    <MessageSquare className="w-6 h-6 text-muted mx-auto" strokeWidth={1.5} />
                    <p className="text-sm font-semibold text-ink">No reviews yet</p>
                    <p className="text-xs text-muted">
                      Be the first developer to share feedback on this project.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((rev, idx) => {
                      const reviewerName = rev.user?.name || "Developer";
                      const isMyReview =
                        currentLoggedInUserId &&
                        rev.user?._id === currentLoggedInUserId;
                      return (
                        <article
                          key={rev._id || idx}
                          className="bg-surface border border-line rounded-2xl p-4 sm:p-5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-9 h-9 rounded-full bg-accent-soft border border-line text-accent text-xs font-semibold flex items-center justify-center shrink-0 overflow-hidden">
                                {rev.user?.profileImage ? (
                                  <img
                                    src={rev.user.profileImage}
                                    alt={reviewerName}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  reviewerName.substring(0, 2).toUpperCase()
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-ink truncate">
                                  {reviewerName}
                                </p>
                                <div className="flex items-center gap-1 mt-0.5">
                                  {[...Array(5)].map((_, sIdx) => (
                                    <Star
                                      key={sIdx}
                                      className={`w-3 h-3 ${
                                        sIdx < (rev.rating || 0)
                                          ? "text-star fill-star"
                                          : "text-line"
                                      }`}
                                    />
                                  ))}
                                </div>
                              </div>
                            </div>

                            {isMyReview && (
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleEditReviewSetup(rev)}
                                  aria-label="Edit review"
                                  className="w-7 h-7 rounded-lg border border-line bg-page text-muted hover:text-ink flex items-center justify-center cursor-pointer"
                                >
                                  <Edit2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setReviewToDelete(rev._id)}
                                  aria-label="Delete review"
                                  className="w-7 h-7 rounded-lg border border-line bg-page text-muted hover:text-danger flex items-center justify-center cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                                </button>
                              </div>
                            )}
                          </div>

                          <p className="text-[13px] text-muted leading-relaxed">
                            {rev.review}
                          </p>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Bottom Community Banner */}
            <div className="bg-surface border border-line rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-ink">
                  Keep building, keep growing
                </p>
                <p className="text-[11px] text-muted mt-0.5">
                  Explore more projects and connect with developers on DevReview.
                </p>
              </div>
              <button
                type="button"
                onClick={() => router.push("/projects/explore")}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer shrink-0"
              >
                <span>Explore Projects</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>
          </div>

          {/* Right Sidebar Rail */}
          <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-6">
            {/* Status & Links */}
            <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${
                    hasLive ? "bg-ok" : "bg-accent"
                  }`}
                />
                <span className="text-xs font-semibold text-ink">
                  {hasLive ? "Project is Live" : "Source Available"}
                </span>
              </div>
              {formattedDate && (
                <p className="text-[11px] text-muted">
                  Published on {formattedDate}
                </p>
              )}

              <div className="space-y-2 pt-1">
                {getSafeExternalUrl(project.liveUrl) && (
                  <a
                    href={getSafeExternalUrl(project.liveUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-9 rounded-xl bg-accent text-accent-ink text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
                  >
                    <Globe className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Visit Live Site</span>
                  </a>
                )}
                {getSafeExternalUrl(project.githubUrl) && (
                  <a
                    href={getSafeExternalUrl(project.githubUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-9 rounded-xl bg-page border border-line text-xs font-medium text-ink hover:border-accent/40 inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <GitBranch className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>View Source Code</span>
                  </a>
                )}
              </div>
            </section>

            {/* Author Card */}
            <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink">Author</h2>
                {ownerUsername && (
                  <button
                    type="button"
                    onClick={() => router.push(`/users/${ownerUsername}`)}
                    className="text-xs font-medium text-accent hover:underline cursor-pointer"
                  >
                    View Profile
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <Image
                  src={ownerAvatar}
                  alt={ownerName}
                  width={40}
                  height={40}
                  className="w-10 h-10 rounded-full object-cover ring-1 ring-line shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-ink truncate">
                    {ownerName}
                  </p>
                  {ownerUsername && (
                    <p className="text-[11px] text-muted truncate">
                      @{ownerUsername}
                    </p>
                  )}
                </div>
                <span className="px-2 py-0.5 rounded-md bg-accent-soft text-accent text-[10px] font-medium shrink-0">
                  Owner
                </span>
              </div>

              {!showManagementActions && project.owner?._id && (
                <button
                  type="button"
                  onClick={() => router.push(`/messages/user/${project.owner._id}`)}
                  className="w-full h-9 rounded-xl bg-page border border-line text-xs font-medium text-ink hover:border-accent/40 hover:text-accent inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Message Author</span>
                </button>
              )}
            </section>

            {/* Project Stats */}
            <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
              <h2 className="text-sm font-semibold text-ink">Project Stats</h2>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-2.5 rounded-xl bg-page border border-line">
                  <p className="text-sm font-semibold text-ink tabular-nums">
                    {likesCount}
                  </p>
                  <p className="text-[10px] text-muted">Likes</p>
                </div>
                <div className="p-2.5 rounded-xl bg-page border border-line">
                  <p className="text-sm font-semibold text-ink tabular-nums">
                    {reviews.length}
                  </p>
                  <p className="text-[10px] text-muted">Reviews</p>
                </div>
                <div className="p-2.5 rounded-xl bg-page border border-line">
                  <p className="text-sm font-semibold text-ink tabular-nums">
                    {avgRating} ★
                  </p>
                  <p className="text-[10px] text-muted">Avg Rating</p>
                </div>
                <div className="p-2.5 rounded-xl bg-page border border-line">
                  <p className="text-sm font-semibold text-ink tabular-nums">
                    {project.techStack?.length || 0}
                  </p>
                  <p className="text-[10px] text-muted">Tech Stack</p>
                </div>
              </div>
            </section>

            {/* Quick Actions */}
            <section className="bg-surface border border-line rounded-2xl p-4 space-y-2">
              <h2 className="text-sm font-semibold text-ink mb-1">Quick Actions</h2>

              <button
                type="button"
                onClick={handleLikeButton}
                className={`w-full h-9 px-3 rounded-xl border text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                  liked
                    ? "bg-like/10 border-like/30 text-like"
                    : "bg-page border-line text-ink hover:border-accent/40"
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${liked ? "fill-current" : ""}`}
                  strokeWidth={1.75}
                />
                <span>{liked ? "Liked Project" : "Like Project"}</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(window.location.href);
                    showToast("success", "Project link copied!");
                  } catch {
                    showToast("error", "Could not copy link.");
                  }
                }}
                className="w-full h-9 px-3 rounded-xl border border-line bg-page text-ink hover:border-accent/40 text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                <span>Copy Project Link</span>
              </button>

              <button
                type="button"
                onClick={handleSaveButton}
                className={`w-full h-9 px-3 rounded-xl border text-xs font-medium flex items-center gap-2.5 transition-colors cursor-pointer ${
                  bookmarked
                    ? "bg-accent-soft border-accent/30 text-accent"
                    : "bg-page border-line text-ink hover:border-accent/40"
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${bookmarked ? "fill-current" : ""}`}
                  strokeWidth={1.75}
                />
                <span>{bookmarked ? "Saved Project" : "Save Project"}</span>
              </button>

              {showManagementActions && (
                <>
                  <button
                    type="button"
                    onClick={() => router.push(`/projects/${id}/edit`)}
                    className="w-full h-9 px-3 rounded-xl bg-page border border-line text-xs font-medium text-ink hover:border-accent/40 hover:text-accent flex items-center gap-2.5 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-muted" strokeWidth={1.75} />
                    <span>Edit Project</span>
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => setShowDeleteConfirm(true)}
                    className="w-full h-9 px-3 rounded-xl bg-page border border-line text-xs font-medium text-danger hover:bg-danger/10 hover:border-danger/30 flex items-center gap-2.5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>{isDeleting ? "Deleting..." : "Delete Project"}</span>
                  </button>
                </>
              )}
            </section>
          </aside>
        </motion.div>
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={executeDelete}
        title="Delete Project?"
        message="This will permanently delete this project and all its reviews. This action cannot be undone."
        confirmLabel={isDeleting ? "Deleting..." : "Delete"}
        variant="danger"
      />

      <ConfirmDialog
        isOpen={!!reviewToDelete}
        onClose={() => setReviewToDelete(null)}
        onConfirm={confirmReviewDelete}
        title="Delete Review?"
        message="Are you sure you want to delete your review?"
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  );
}
