"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  Type,
  FileText,
  Image as ImageIcon,
  GitBranch,
  Globe,
  Code2,
  X,
  Plus,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  Save,
  Lock,
} from "lucide-react";
import { getProjectDetails, updateProject } from "@/services/editProjectApi";
import { ConfirmDialog } from "@/Components/shared";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

export default function EditProject() {
  const router = useRouter();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    thumbnail: "",
    githubUrl: "",
    liveUrl: "",
  });

  const [techStack, setTechStack] = useState([]);
  const [techInput, setTechInput] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [submitError, setSubmitError] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [showUnsavedConfirm, setShowUnsavedConfirm] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);
  const [originalData, setOriginalData] = useState(null);

  useEffect(() => {
    const fetchProjectData = async () => {
      if (!id) return;
      try {
        setIsLoading(true);
        setHasError(false);
        const res = await getProjectDetails(id);

        if (res && res.success && res.project) {
          setIsAuthorized(true);
          const initialData = {
            title: res.project.title || "",
            description: res.project.description || "",
            thumbnail: res.project.thumbnail || "",
            githubUrl: res.project.githubUrl || "",
            liveUrl: res.project.liveUrl || "",
          };
          const initialTech = res.project.techStack || [];
          setFormData(initialData);
          setTechStack(initialTech);
          setOriginalData({
            formData: initialData,
            techStack: initialTech,
          });
        } else if (res?.status === 403) {
          setIsAuthorized(false);
        } else {
          setHasError(true);
        }
      } catch {
        setHasError(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProjectData();
  }, [id]);

  useEffect(() => {
    if (submitStatus) {
      const timer = setTimeout(() => setSubmitStatus(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [submitStatus]);

  const hasUnsavedChanges =
    originalData &&
    (formData.title !== originalData.formData.title ||
      formData.description !== originalData.formData.description ||
      formData.thumbnail !== originalData.formData.thumbnail ||
      formData.githubUrl !== originalData.formData.githubUrl ||
      formData.liveUrl !== originalData.formData.liveUrl ||
      JSON.stringify(techStack) !==
        JSON.stringify(originalData.techStack));

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const handler = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [hasUnsavedChanges]);

  const handleBack = () => {
    if (hasUnsavedChanges) {
      setPendingNavigation(`/projects/${id}`);
      setShowUnsavedConfirm(true);
      return;
    }
    router.push(`/projects/${id}`);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const addTechTag = () => {
    const trimmedValue = techInput.trim().replace(/,$/, "");
    if (!trimmedValue) return;
    if (trimmedValue.length > 50) {
      setErrors((prev) => ({ ...prev, techStack: "Each tech tag must be 50 characters or fewer" }));
      return;
    }
    if (techStack.length >= 25) {
      setErrors((prev) => ({ ...prev, techStack: "Maximum 25 tech tags allowed" }));
      return;
    }
    if (!techStack.includes(trimmedValue)) {
      setTechStack([...techStack, trimmedValue]);
      setTechInput("");
      setErrors((prev) => ({ ...prev, techStack: "" }));
    }
  };

  const handleTechKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTechTag();
    }
  };

  const removeTechTag = (indexToRemove) => {
    setTechStack(techStack.filter((_, index) => index !== indexToRemove));
  };

  const validateForm = () => {
    const newErrors = {};
    const title = formData.title.trim();
    const description = formData.description.trim();
    if (!title) newErrors.title = "Project title is required";
    else if (title.length > 100) newErrors.title = "Project title must be 100 characters or fewer";

    if (!description) newErrors.description = "Project description is required";
    else if (description.length > 5000) newErrors.description = "Project description must be 5000 characters or fewer";

    if (techStack.length === 0) newErrors.techStack = "Please add at least one technology";
    else if (techStack.length > 25) newErrors.techStack = "Maximum 25 tech tags allowed";

    const isValidHttpUrl = (val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    };

    const githubUrl = formData.githubUrl.trim();
    if (githubUrl && !isValidHttpUrl(githubUrl)) {
      newErrors.githubUrl = "Please enter a valid http(s) URL";
    }

    const liveUrl = formData.liveUrl.trim();
    if (liveUrl && !isValidHttpUrl(liveUrl)) {
      newErrors.liveUrl = "Please enter a valid http(s) URL";
    }

    const thumbnail = formData.thumbnail.trim();
    if (thumbnail && !isValidHttpUrl(thumbnail)) {
      newErrors.thumbnail = "Please enter a valid http(s) image URL";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSubmitStatus(null);
    setSubmitError("");

    const updatedProjectPayload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      thumbnail: formData.thumbnail.trim() || null,
      techStack,
      githubUrl: formData.githubUrl.trim() || null,
      liveUrl: formData.liveUrl.trim() || null,
    };

    try {
      const res = await updateProject(id, updatedProjectPayload);
      if (!res?.success) {
        setSubmitError(res?.message || "Failed to update project. Please try again.");
        setSubmitStatus("error");
        return;
      }
      setOriginalData({
        formData: { ...formData },
        techStack: [...techStack],
      });
      setSubmitStatus("success");
    } catch (err) {
      setSubmitError(err?.message || "Failed to update project. Please try again.");
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-page p-4 sm:p-6 max-w-[1440px] mx-auto space-y-5">
        <div className="bg-surface border border-line rounded-2xl p-5 flex items-center justify-between">
          <div className="space-y-2">
            <SkeletonBox className="h-6 w-40" />
            <SkeletonBox className="h-3.5 w-64 max-w-full" />
          </div>
          <SkeletonBox className="h-9 w-24" rounded="rounded-xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 bg-surface border border-line rounded-2xl p-5 space-y-4">
            <SkeletonBox className="h-10 w-full" rounded="rounded-xl" />
            <SkeletonBox className="h-28 w-full" rounded="rounded-xl" />
            <SkeletonBox className="h-10 w-full" rounded="rounded-xl" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <SkeletonBox className="h-10 w-full" rounded="rounded-xl" />
              <SkeletonBox className="h-10 w-full" rounded="rounded-xl" />
            </div>
          </div>
          <div className="lg:col-span-4 bg-surface border border-line rounded-2xl p-5 space-y-3">
            <SkeletonBox className="h-4 w-28" />
            <SkeletonBox className="aspect-video w-full" rounded="rounded-xl" />
            <SkeletonBox className="h-4 w-3/4" />
            <SkeletonBox className="h-3 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-surface border border-line rounded-2xl p-6 text-center space-y-3">
          <div className="w-11 h-11 bg-danger/10 text-danger rounded-xl flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" />
          </div>
          <h2 className="text-base font-semibold text-ink">
            Failed to load project
          </h2>
          <p className="text-xs text-muted">
            We could not fetch the project details. Please try again later.
          </p>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium cursor-pointer"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="min-h-screen bg-page flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-surface border border-line rounded-2xl p-6 text-center space-y-3">
          <div className="w-11 h-11 bg-danger/10 text-danger rounded-xl flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="text-base font-semibold text-ink">Access Denied</h2>
          <p className="text-xs text-muted">
            You do not have permission to edit this project.
          </p>
          <button
            type="button"
            onClick={() => router.push(`/projects/${id}`)}
            className="px-4 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium cursor-pointer"
          >
            Back to Project
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased">
      <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-5">
        {/* Header */}
        <header className="bg-surface border border-line rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={handleBack}
              aria-label="Back to project"
              className="w-9 h-9 rounded-xl bg-page border border-line text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-semibold text-ink tracking-tight truncate">
                Edit Project
              </h1>
              <p className="text-xs text-muted mt-0.5 truncate">
                Update details, tech stack, thumbnail, and links for {formData.title || "your project"}.
              </p>
            </div>
          </div>
        </header>

        {submitStatus === "success" && (
          <div className="p-3.5 rounded-xl bg-ok/10 border border-ok/30 text-ok text-xs font-medium flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Project updated successfully!</span>
          </div>
        )}
        {submitStatus === "error" && (
          <div className="p-3.5 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs font-medium flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{submitError || "Failed to update project. Please try again."}</span>
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 bg-surface border border-line rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <div className="space-y-1.5">
              <label htmlFor="edit-project-title" className="flex items-center gap-1.5 text-xs font-medium text-ink">
                <Type className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                <span>Project Title</span>
              </label>
              <input
                id="edit-project-title"
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className={`w-full h-10 px-3.5 rounded-xl bg-page border text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
                  errors.title ? "border-danger" : "border-line"
                }`}
              />
              {errors.title && (
                <p className="text-[11px] text-danger">{errors.title}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="edit-project-description" className="flex items-center gap-1.5 text-xs font-medium text-ink">
                <FileText className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                <span>Description</span>
              </label>
              <textarea
                id="edit-project-description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                className={`w-full p-3.5 rounded-xl bg-page border text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent resize-none ${
                  errors.description ? "border-danger" : "border-line"
                }`}
              />
              {errors.description && (
                <p className="text-[11px] text-danger">{errors.description}</p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="edit-project-tech" className="flex items-center gap-1.5 text-xs font-medium text-ink">
                <Code2 className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                <span>Tech Stack</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="edit-project-tech"
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={handleTechKeyDown}
                  placeholder="Add technology and press Enter"
                  className={`flex-1 h-10 px-3.5 rounded-xl bg-page border text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
                    errors.techStack ? "border-danger" : "border-line"
                  }`}
                />
                <button
                  type="button"
                  onClick={addTechTag}
                  className="h-10 px-3.5 rounded-xl bg-surface-2 border border-line text-xs font-medium text-ink hover:border-accent/40 inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
              {errors.techStack && (
                <p className="text-[11px] text-danger">{errors.techStack}</p>
              )}
              {techStack.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {techStack.map((tag, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-accent-soft text-accent text-xs font-medium"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => removeTechTag(idx)}
                        aria-label={`Remove ${tag}`}
                        className="hover:text-danger cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="edit-project-thumbnail" className="flex items-center gap-1.5 text-xs font-medium text-ink">
                <ImageIcon className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                <span>Thumbnail URL</span>
              </label>
              <input
                id="edit-project-thumbnail"
                type="url"
                name="thumbnail"
                value={formData.thumbnail}
                onChange={handleInputChange}
                placeholder="https://..."
                className={`w-full h-10 px-3.5 rounded-xl bg-page border text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
                  errors.thumbnail ? "border-danger" : "border-line"
                }`}
              />
              {errors.thumbnail && (
                <p className="text-[11px] text-danger">{errors.thumbnail}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="edit-project-github" className="flex items-center gap-1.5 text-xs font-medium text-ink">
                  <GitBranch className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                  <span>GitHub Repository URL</span>
                </label>
                <input
                  id="edit-project-github"
                  type="url"
                  name="githubUrl"
                  value={formData.githubUrl}
                  onChange={handleInputChange}
                  className={`w-full h-10 px-3.5 rounded-xl bg-page border text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
                    errors.githubUrl ? "border-danger" : "border-line"
                  }`}
                />
                {errors.githubUrl && (
                  <p className="text-[11px] text-danger">{errors.githubUrl}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="edit-project-live" className="flex items-center gap-1.5 text-xs font-medium text-ink">
                  <Globe className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                  <span>Live Demo URL</span>
                </label>
                <input
                  id="edit-project-live"
                  type="url"
                  name="liveUrl"
                  value={formData.liveUrl}
                  onChange={handleInputChange}
                  className={`w-full h-10 px-3.5 rounded-xl bg-page border text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
                    errors.liveUrl ? "border-danger" : "border-line"
                  }`}
                />
                {errors.liveUrl && (
                  <p className="text-[11px] text-danger">{errors.liveUrl}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-line">
              <button
                type="button"
                onClick={handleBack}
                className="px-4 py-2 rounded-xl border border-line bg-page text-xs font-medium text-muted hover:text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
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

          {/* Right Live Preview */}
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-6">
            <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
              <h2 className="text-sm font-semibold text-ink">Live Preview</h2>
              <div className="rounded-xl border border-line bg-page/50 overflow-hidden">
                <div className="relative aspect-video w-full bg-surface-2 border-b border-line flex items-center justify-center">
                  {formData.thumbnail ? (
                    <img
                      src={formData.thumbnail}
                      alt="Project preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="w-7 h-7 text-muted opacity-40" />
                  )}
                </div>
                <div className="p-3.5 space-y-2">
                  <p className="text-sm font-semibold text-ink truncate">
                    {formData.title.trim() || "Untitled Project"}
                  </p>
                  <p className="text-xs text-muted line-clamp-2 leading-relaxed">
                    {formData.description.trim() || "No description provided."}
                  </p>
                  {techStack.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {techStack.slice(0, 3).map((t, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-accent-soft text-accent text-[10px] font-medium"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          </aside>
        </motion.div>
      </div>

      <ConfirmDialog
        isOpen={showUnsavedConfirm}
        onClose={() => {
          setShowUnsavedConfirm(false);
          setPendingNavigation(null);
        }}
        onConfirm={() => {
          if (pendingNavigation) router.push(pendingNavigation);
        }}
        title="Discard unsaved changes?"
        message="You have unsaved changes. Leaving now will discard them."
        confirmLabel="Discard"
        variant="danger"
      />
    </div>
  );
}
