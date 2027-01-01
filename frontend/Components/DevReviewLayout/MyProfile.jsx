"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { getSafeExternalUrl } from "@/utils/safeUrl";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Plus,
  Heart,
  MessageSquare,
  ExternalLink,
  Edit3,
  GitBranch,
  Globe,
  CheckCircle2,
  Save,
  X,
  Calendar,
  Bookmark,
  Layers,
  Loader2,
  Code2,
  Trophy,
  Star,
  Camera,
  User as UserIcon,
  Settings,
  Activity,
  ArrowRight,
  FolderGit2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { updateProfile } from "@/services/authApis";
import { getMyProjects } from "@/services/getMyProjectsApi";
import { getMyReviews } from "@/services/reviewApis";
import { getSavedProjects, toggleSaveProject } from "@/services/savedProjectsApi";
import { toggleLikes } from "@/services/toggleLikesApi";
import { getMyRanking } from "@/services/leaderboardApi";
import { getNotifications } from "@/services/getNotificationsApi";
import { formatSkill } from "@/utils/formatSkill";
import { getProjectLikesCount, getProjectReviewsCount } from "@/utils/projectCounts";
import SavedProjectCard, {
  SavedProjectsEmptyState,
} from "@/Components/DevReviewLayout/SavedProjectCard";
import { ConfirmDialog, ErrorAlert } from "@/Components/shared";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

function formatRelativeTime(dateInput) {
  if (!dateInput) return "";
  const diffMs = Date.now() - new Date(dateInput).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateInput).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function MyProfile() {
  const router = useRouter();
  const { user, fetchUser } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const [myProjects, setMyProjects] = useState([]);
  const [savedProjects, setSavedProjects] = useState([]);
  const [savedProjectsLoading, setSavedProjectsLoading] = useState(true);
  const [savedProjectsError, setSavedProjectsError] = useState(null);
  const [ranking, setRanking] = useState(null);
  const [reviewStats, setReviewStats] = useState(null);
  const [recentNotifications, setRecentNotifications] = useState([]);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  const [originalFormData, setOriginalFormData] = useState(null);
  const [showUnsavedConfirm, setShowUnsavedConfirm] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    role: "",
    bio: "",
    skillsString: "",
    profileImage: "",
    githubUrl: "",
    portfolioUrl: "",
  });

  const getMyProject = useCallback(async () => {
    try {
      const res = await getMyProjects();
      setMyProjects(res?.projects || []);
    } catch {
      // silent
    }
  }, []);

  const getSavedProj = useCallback(async () => {
    try {
      setSavedProjectsLoading(true);
      const res = await getSavedProjects();
      if (res?.success) {
        setSavedProjects(res.savedProjects || []);
        setSavedProjectsError(null);
      } else {
        setSavedProjectsError(res?.message || "Failed to load saved projects.");
      }
    } catch {
      setSavedProjectsError("Failed to load saved projects. Please try again.");
    } finally {
      setSavedProjectsLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      getMyProject();
      getSavedProj();
    }, 0);

    getMyRanking()
      .then((res) => {
        if (res?.success && res.data) setRanking(res.data);
      })
      .catch(() => {});

    getMyReviews()
      .then((res) => {
        if (res?.success && res.stats) setReviewStats(res.stats);
      })
      .catch(() => {});

    getNotifications({ limit: 5 })
      .then((res) => {
        if (res?.success && Array.isArray(res.notifications)) {
          setRecentNotifications(res.notifications);
        }
      })
      .catch(() => {});

    return () => clearTimeout(id);
  }, [getMyProject, getSavedProj]);

  useEffect(() => {
    if (!user) return;
    const id = setTimeout(() => {
      const initialData = {
        name: user.name || "",
        username: user.username || "",
        role: user.role || "",
        bio: user.bio || "",
        skillsString: Array.isArray(user.skills) ? user.skills.join(", ") : "",
        profileImage: user.profileImage || "",
        githubUrl: user.githubUrl || user.GitBranchUrl || "",
        portfolioUrl: user.portfolioUrl || "",
      };
      setFormData(initialData);
      setOriginalFormData(initialData);
      setSelectedImage(null);
      setImagePreview(null);
      setLoading(false);
    }, 0);
    return () => clearTimeout(id);
  }, [user]);

  const hasUnsavedChanges =
    isEditing &&
    originalFormData &&
    (formData.name !== originalFormData.name ||
      formData.username !== originalFormData.username ||
      formData.role !== originalFormData.role ||
      formData.bio !== originalFormData.bio ||
      formData.skillsString !== originalFormData.skillsString ||
      formData.githubUrl !== originalFormData.githubUrl ||
      formData.portfolioUrl !== originalFormData.portfolioUrl ||
      selectedImage !== null);

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [hasUnsavedChanges]);

  const handleProjectLike = async (event, projectId) => {
    event.stopPropagation();
    const previousProjects = myProjects;

    setMyProjects((projects) =>
      projects.map((project) => {
        if ((project._id || project.id) !== projectId) return project;
        const isLiked = Boolean(project.isLiked);
        return {
          ...project,
          isLiked: !isLiked,
          likesCount: Math.max(0, getProjectLikesCount(project) + (isLiked ? -1 : 1)),
        };
      })
    );

    try {
      const res = await toggleLikes(projectId);
      if (!res?.success) throw new Error("Failed to update like");
    } catch {
      setMyProjects(previousProjects);
      showToast("error", "Could not update the project like.");
    }
  };

  const handleUnsaveProject = async (event, projectId) => {
    event.stopPropagation();
    const previousSavedProjects = savedProjects;
    setSavedProjects((projects) => projects.filter((project) => project._id !== projectId));

    try {
      const res = await toggleSaveProject(projectId);
      if (!res?.success || res.saved !== false) {
        throw new Error("Failed to remove saved project");
      }
      showToast("success", "Project removed from saved projects.");
    } catch {
      setSavedProjects(previousSavedProjects);
      showToast("error", "Could not remove the saved project.");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      showToast("error", "Please select a JPEG, PNG, WEBP, or GIF image.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("error", "Profile image must be 5MB or smaller.");
      e.target.value = "";
      return;
    }
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      let finalImageUrl = formData.profileImage;

      if (selectedImage) {
        const uploadFormData = new FormData();
        uploadFormData.append("image", selectedImage);

        const uploadResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/upload`, {
          method: "POST",
          body: uploadFormData,
          credentials: "include",
        });

        const data = await uploadResponse.json().catch(() => ({}));

        if (!uploadResponse.ok) {
          throw new Error(data?.message || "Failed to upload profile image.");
        }

        finalImageUrl = data.imageUrl;
      }

      const parsedSkills = formData.skillsString
        .split(",")
        .map(formatSkill)
        .filter((skill) => skill !== "");

      const { skillsString, profileImage, ...restOfData } = formData;
      const finalFormData = {
        ...restOfData,
        skills: parsedSkills,
        profileImage: finalImageUrl,
      };

      Object.keys(finalFormData).forEach((key) => {
        if (finalFormData[key] === undefined) delete finalFormData[key];
      });

      const res = await updateProfile(finalFormData);
      if (res?.success) {
        setOriginalFormData({ ...formData, profileImage: finalImageUrl });
        setIsEditing(false);
        setSelectedImage(null);
        setImagePreview(null);
        fetchUser();
        showToast("success", "Profile updated successfully.");
      } else {
        showToast("error", res?.message || "Failed to update profile. Please try again.");
      }
    } catch (err) {
      showToast("error", err.message || "An unexpected error occurred.");
    } finally {
      setIsSaving(false);
    }
  };

  const resetEditForm = () => {
    setFormData({
      name: user.name || "",
      username: user.username || "",
      role: user.role || "",
      bio: user.bio || "",
      skillsString: Array.isArray(user.skills) ? user.skills.join(", ") : "",
      profileImage: user.profileImage || "",
      githubUrl: user.githubUrl || user.GitBranchUrl || "",
      portfolioUrl: user.portfolioUrl || "",
    });
    setSelectedImage(null);
    setImagePreview(null);
    setIsEditing(false);
  };

  const handleCancel = () => {
    if (hasUnsavedChanges) {
      setShowUnsavedConfirm(true);
      return;
    }
    resetEditForm();
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-page p-4 sm:p-6 max-w-[1440px] mx-auto space-y-5">
        <div className="bg-surface border border-line rounded-2xl overflow-hidden">
          <SkeletonBox className="h-32 w-full" rounded="rounded-none" />
          <div className="p-5 sm:p-6 -mt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <SkeletonBox className="w-20 h-20 ring-4 ring-surface shrink-0" rounded="rounded-2xl" />
              <div className="space-y-2 pb-1">
                <SkeletonBox className="h-5 w-40" />
                <SkeletonBox className="h-3.5 w-28" />
              </div>
            </div>
            <SkeletonBox className="h-9 w-28" rounded="rounded-xl" />
          </div>
        </div>
        <div className="bg-surface border border-line rounded-xl p-2 flex gap-2">
          {[...Array(4)].map((_, i) => (
            <SkeletonBox key={i} className="h-8 w-24" rounded="rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <SkeletonBox className="aspect-video w-full" rounded="rounded-xl" />
                <SkeletonBox className="h-4 w-3/4" />
                <SkeletonBox className="h-3 w-full" />
              </div>
            ))}
          </div>
          <div className="lg:col-span-3 bg-surface border border-line rounded-2xl p-4 space-y-3">
            <SkeletonBox className="h-4 w-28" />
            <div className="grid grid-cols-2 gap-2.5">
              {[...Array(4)].map((_, i) => (
                <SkeletonBox key={i} className="h-14" rounded="rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const stats = {
    projectsCount: reviewStats?.totalProjects ?? (myProjects?.length || user?.projects?.length || 0),
    reviews: reviewStats?.totalReceivedReviews ?? myProjects.reduce((acc, curr) => acc + getProjectReviewsCount(curr), 0),
    likes: reviewStats?.totalLikes ?? myProjects.reduce((acc, curr) => acc + getProjectLikesCount(curr), 0),
    points: ranking?.score ?? 0,
  };

  const joinedDate = user?.createdAt
    ? `Joined ${new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })}`
    : "Member";

  const avatarSrc =
    imagePreview ||
    user.profileImage ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user.name || "U"
    )}&background=0D7A82&color=fff`;

  const profileStatPills = [
    { label: "Total Projects", value: stats.projectsCount, icon: FolderGit2, style: "bg-accent-soft text-accent" },
    { label: "Reviews", value: stats.reviews, icon: Star, style: "bg-star/15 text-star" },
    { label: "Likes Received", value: stats.likes, icon: Heart, style: "bg-like/10 text-like" },
    { label: "Total Points", value: stats.points, icon: Trophy, style: "bg-info/15 text-info" },
  ];

  const tabs = [
    { key: "overview", label: "Overview", icon: UserIcon },
    { key: "projects", label: `Projects (${myProjects.length})`, icon: Code2 },
    { key: "saved", label: `Saved (${savedProjects.length})`, icon: Bookmark },
  ];

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased">
      <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-4">
        {/* Profile Header Card */}
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="relative rounded-2xl overflow-hidden border border-line bg-surface p-5 sm:p-6 space-y-5"
        >
          {/* Subtle top-right backdrop artwork */}
          <div className="absolute inset-0 pointer-events-none select-none opacity-45">
            <Image
              src="/assets/dashboard/light/hero-banner.jpg"
              alt=""
              fill
              sizes="(max-width: 1280px) 100vw, 1300px"
              className="object-cover object-[right_64%] dark:hidden"
            />
            <Image
              src="/assets/dashboard/dark/hero-banner.jpg"
              alt=""
              fill
              sizes="(max-width: 1280px) 100vw, 1300px"
              className="object-cover object-[right_64%] hidden dark:block"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-surface from-30% via-surface/85 via-55% to-surface/20" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-5 min-w-0 flex-1">
              {/* Avatar */}
              <div className="relative shrink-0">
                <Image
                  src={avatarSrc}
                  alt={user.name || "Profile"}
                  width={88}
                  height={88}
                  className="w-20 h-20 sm:w-22 sm:h-22 rounded-full object-cover ring-2 ring-surface border border-line"
                />
                {isEditing ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Change profile photo"
                    className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-accent text-accent-ink flex items-center justify-center ring-2 ring-surface cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" strokeWidth={2} />
                  </button>
                ) : (
                  <span className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full bg-ok ring-2 ring-surface" />
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </div>

              {/* Identity */}
              <div className="space-y-1.5 min-w-0 w-full">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-semibold text-ink tracking-tight">
                    {user.name || "Developer"}
                  </h1>
                  {user.isVerified && (
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" strokeWidth={2} />
                  )}
                </div>

                <p className="text-xs text-muted">@{user.username}</p>

                <div className="flex flex-wrap items-center gap-3 text-xs text-muted pt-0.5">
                  <span className="font-medium text-ink">
                    {user.role || "Developer"}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                    {joinedDate}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-muted leading-relaxed max-w-2xl pt-0.5">
                  {user.bio || "Add a short bio to let the community know what you build."}
                </p>
              </div>
            </div>

            {/* Edit Button */}
            <div className="shrink-0">
              {!isEditing ? (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface border border-line text-xs font-medium text-ink hover:border-accent/40 hover:text-accent transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Edit Profile</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface border border-line text-xs font-medium text-muted hover:text-ink transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>Cancel</span>
                </button>
              )}
            </div>
          </div>

          {/* 4 Stat Pills */}
          <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {profileStatPills.map((st) => {
              const Icon = st.icon;
              return (
                <div
                  key={st.label}
                  className="bg-page/90 border border-line rounded-xl p-3 flex items-center gap-3"
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${st.style}`}
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-semibold text-ink tabular-nums leading-tight">
                      {st.value}
                    </p>
                    <p className="text-[11px] text-muted truncate">{st.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>

        {/* Edit Form (when editing) */}
        {isEditing && (
          <section className="bg-surface border border-line rounded-2xl p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-ink mb-4">Edit Profile Details</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="profile-name" className="text-xs font-medium text-muted">Full Name</label>
                  <input
                    id="profile-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full h-10 px-3 rounded-xl bg-page border border-line text-base md:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="profile-username" className="text-xs font-medium text-muted">Username</label>
                  <input
                    id="profile-username"
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    required
                    className="w-full h-10 px-3 rounded-xl bg-page border border-line text-base md:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="profile-role" className="text-xs font-medium text-muted">Role</label>
                  <input
                    id="profile-role"
                    type="text"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    placeholder="e.g. Full Stack Developer"
                    className="w-full h-10 px-3 rounded-xl bg-page border border-line text-base md:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="profile-skills" className="text-xs font-medium text-muted">
                    Skills (comma separated)
                  </label>
                  <input
                    id="profile-skills"
                    type="text"
                    name="skillsString"
                    value={formData.skillsString}
                    onChange={handleInputChange}
                    placeholder="React, Next.js, TypeScript, Node.js"
                    className="w-full h-10 px-3 rounded-xl bg-page border border-line text-base md:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="profile-github" className="text-xs font-medium text-muted">GitHub URL</label>
                  <input
                    id="profile-github"
                    type="url"
                    name="githubUrl"
                    value={formData.githubUrl}
                    onChange={handleInputChange}
                    placeholder="https://github.com/username"
                    className="w-full h-10 px-3 rounded-xl bg-page border border-line text-base md:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="profile-portfolio" className="text-xs font-medium text-muted">Portfolio URL</label>
                  <input
                    id="profile-portfolio"
                    type="url"
                    name="portfolioUrl"
                    value={formData.portfolioUrl}
                    onChange={handleInputChange}
                    placeholder="https://yourportfolio.com"
                    className="w-full h-10 px-3 rounded-xl bg-page border border-line text-base md:text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="profile-bio" className="text-xs font-medium text-muted">Bio</label>
                <textarea
                  id="profile-bio"
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Tell the community about your experience and what you build..."
                  className="w-full p-3 rounded-xl bg-page border border-line text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 rounded-xl border border-line bg-page text-xs font-medium text-muted hover:text-ink cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" strokeWidth={2} />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Navigation Tabs */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar"
          role="tablist"
          aria-label="Profile sections"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap inline-flex items-center gap-2 transition-colors cursor-pointer ${
                  isActive
                    ? "bg-accent text-accent-ink"
                    : "bg-surface border border-line text-muted hover:text-ink"
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Panels */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left/Main 9 cols */}
            <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
              {/* About Me */}
              <section className="md:col-span-5 bg-surface border border-line rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <UserIcon className="w-4 h-4 text-accent" strokeWidth={1.75} />
                    <h2 className="text-sm font-semibold text-ink">About Me</h2>
                  </div>
                  <p className="text-xs text-muted leading-relaxed">
                    {user.bio || "No bio added yet. Click Edit Profile to share your story."}
                  </p>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-line text-xs">
                  {user.role && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted">Role</span>
                      <span className="font-medium text-ink">{user.role}</span>
                    </div>
                  )}
                  {getSafeExternalUrl(user.githubUrl) && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted flex items-center gap-1.5">
                        <GitBranch className="w-3.5 h-3.5 text-accent" /> GitHub
                      </span>
                      <a
                        href={getSafeExternalUrl(user.githubUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-accent hover:underline truncate max-w-[160px]"
                      >
                        {user.githubUrl.replace(/^https?:\/\//, "")}
                      </a>
                    </div>
                  )}
                  {getSafeExternalUrl(user.portfolioUrl) && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-muted flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-accent" /> Portfolio
                      </span>
                      <a
                        href={getSafeExternalUrl(user.portfolioUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-accent hover:underline truncate max-w-[160px]"
                      >
                        {user.portfolioUrl.replace(/^https?:\/\//, "")}
                      </a>
                    </div>
                  )}
                </div>
              </section>

              {/* Recent Activity */}
              <section className="md:col-span-7 bg-surface border border-line rounded-2xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-accent" strokeWidth={1.75} />
                    <h2 className="text-sm font-semibold text-ink">Recent Activity</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push("/notifications")}
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline cursor-pointer"
                  >
                    <span>View All</span>
                    <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                </div>

                {recentNotifications.length === 0 ? (
                  <p className="text-xs text-muted py-6 text-center">
                    No recent activity yet.
                  </p>
                ) : (
                  <div className="space-y-3 flex-1">
                    {recentNotifications.slice(0, 4).map((item, idx) => {
                      const actor = item.sender?.name || "A developer";
                      const verb =
                        item.type === "like"
                          ? "liked"
                          : item.type === "review"
                            ? "reviewed"
                            : "started following you";
                      return (
                        <div
                          key={item._id || idx}
                          className="flex items-center justify-between gap-3 py-1.5 border-b border-line last:border-b-0"
                        >
                          <p className="text-xs text-muted truncate">
                            <span className="font-medium text-ink">{actor}</span>{" "}
                            {verb}{" "}
                            {item.project?.title && (
                              <span className="text-accent font-medium">
                                {item.project.title}
                              </span>
                            )}
                          </p>
                          <span className="text-[11px] text-muted shrink-0 tabular-nums">
                            {formatRelativeTime(item.createdAt)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>

            {/* Right Rail 3 cols */}
            <aside className="lg:col-span-3 space-y-4">
              {/* Quick Actions */}
              <section className="bg-surface border border-line rounded-2xl p-4 space-y-2.5">
                <h2 className="text-sm font-semibold text-ink mb-1">Quick Actions</h2>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="w-full h-9 px-3 rounded-xl bg-page border border-line text-xs font-medium text-ink hover:border-accent/40 hover:text-accent flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-muted" strokeWidth={1.75} />
                  <span>Edit Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/projects/create")}
                  className="w-full h-9 px-3 rounded-xl bg-page border border-line text-xs font-medium text-ink hover:border-accent/40 hover:text-accent flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-muted" strokeWidth={1.75} />
                  <span>Add New Project</span>
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/projects/my")}
                  className="w-full h-9 px-3 rounded-xl bg-page border border-line text-xs font-medium text-ink hover:border-accent/40 hover:text-accent flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-muted" strokeWidth={1.75} />
                  <span>View My Projects</span>
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/settings")}
                  className="w-full h-9 px-3 rounded-xl bg-page border border-line text-xs font-medium text-ink hover:border-accent/40 hover:text-accent flex items-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-muted" strokeWidth={1.75} />
                  <span>Account Settings</span>
                </button>
              </section>

              {/* Top Skills */}
              <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
                <h2 className="text-sm font-semibold text-ink">Top Skills</h2>
                {Array.isArray(user.skills) && user.skills.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {user.skills.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-accent-soft text-accent text-xs font-medium"
                      >
                        {formatSkill(skill)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted">
                    Add your skills via Edit Profile.
                  </p>
                )}
              </section>
            </aside>
          </div>
        )}

        {activeTab === "projects" && (
          <section className="space-y-4">
            {myProjects.length === 0 ? (
              <div className="bg-surface border border-dashed border-line rounded-2xl p-10 text-center space-y-3">
                <FolderGit2 className="w-6 h-6 text-muted mx-auto" strokeWidth={1.5} />
                <p className="text-sm font-semibold text-ink">No projects yet</p>
                <button
                  type="button"
                  onClick={() => router.push("/projects/create")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Project</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
                {myProjects.map((project) => (
                  <article
                    key={project._id}
                    onClick={() => router.push(`/projects/${project._id}`)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.target !== e.currentTarget) return;
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        router.push(`/projects/${project._id}`);
                      }
                    }}
                    className="bg-surface border border-line rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer group hover:border-accent/45 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <div className="relative aspect-video w-full bg-surface-2 border-b border-line overflow-hidden">
                      <Image
                        src={
                          project.thumbnail ||
                          "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80"
                        }
                        alt={project.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <h3 className="text-sm font-semibold text-ink truncate group-hover:text-accent transition-colors">
                          {project.title}
                        </h3>
                        <p className="text-xs text-muted line-clamp-2">
                          {project.description}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-2.5 border-t border-line text-xs text-muted tabular-nums">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={(e) => handleProjectLike(e, project._id)}
                            aria-label={`Like ${project.title || "project"}`}
                            className="inline-flex items-center gap-1 hover:text-like cursor-pointer"
                          >
                            <Heart className="w-3.5 h-3.5 text-like" strokeWidth={1.75} />
                            {getProjectLikesCount(project)}
                          </button>
                          <span className="inline-flex items-center gap-1">
                            <MessageSquare className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                            {getProjectReviewsCount(project)}
                          </span>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-muted group-hover:text-accent" />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "saved" && (
          <section className="space-y-4">
            {savedProjectsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => (
                  <SkeletonBox key={i} className="h-64 rounded-2xl" />
                ))}
              </div>
            ) : savedProjectsError ? (
              <ErrorAlert message={savedProjectsError} onRetry={getSavedProj} />
            ) : savedProjects.length === 0 ? (
              <SavedProjectsEmptyState />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedProjects.map((project) => (
                  <SavedProjectCard
                    key={project._id}
                    project={project}
                    onUnsave={handleUnsaveProject}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      <ConfirmDialog
        isOpen={showUnsavedConfirm}
        onClose={() => setShowUnsavedConfirm(false)}
        onConfirm={resetEditForm}
        title="Discard unsaved changes?"
        message="You have unsaved changes to your profile. Are you sure you want to discard them?"
        confirmLabel="Discard"
        variant="danger"
      />
    </div>
  );
}
