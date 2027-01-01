"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Rocket,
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
  Upload,
  Check,
  Circle,
} from "lucide-react";
import { createProject } from "@/services/createProjectApi";
import { ConfirmDialog } from "@/Components/shared";

const INITIAL_FORM_DATA = {
  title: "",
  description: "",
  GitBranchUrl: "",
  liveUrl: "",
};

export default function CreateProjects() {
  const router = useRouter();
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [thumbnail, setThumbnail] = useState(null);
  const [preview, setPreview] = useState("");
  const [techStack, setTechStack] = useState([]);
  const [techInput, setTechInput] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [showBackConfirm, setShowBackConfirm] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  useEffect(() => {
    if (submitStatus) {
      const timer = setTimeout(() => {
        setSubmitStatus(null);
        setErrorMessage("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [submitStatus]);

  const hasFormData =
    formData.title ||
    formData.description ||
    formData.GitBranchUrl ||
    formData.liveUrl ||
    techStack.length > 0 ||
    thumbnail;

  useEffect(() => {
    if (!hasFormData || submitStatus === "success") return;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasFormData, submitStatus]);

  const handleBack = () => {
    if (hasFormData && submitStatus !== "success") {
      setShowBackConfirm(true);
    } else {
      router.back();
    }
  };

  const clearForm = () => {
    setFormData(INITIAL_FORM_DATA);
    setTechStack([]);
    setErrors({});
    setSubmitStatus(null);
    setThumbnail(null);
    setPreview("");
  };

  const handleClear = () => {
    if (hasFormData) {
      setShowClearConfirm(true);
    } else {
      clearForm();
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const processThumbnailFile = (file) => {
    if (!file) return;
    const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (!allowedTypes.has(file.type)) {
      setErrors((prev) => ({ ...prev, thumbnail: "Only JPG, PNG, and WEBP images are allowed" }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, thumbnail: "Thumbnail must be 5MB or smaller" }));
      return;
    }
    setErrors((prev) => ({ ...prev, thumbnail: "" }));
    if (preview) URL.revokeObjectURL(preview);
    setThumbnail(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleThumbnailChange = (e) => {
    processThumbnailFile(e.target.files?.[0]);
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

    if (techStack.length === 0) newErrors.techStack = "Add at least one technology";
    else if (techStack.length > 25) newErrors.techStack = "Maximum 25 tech tags allowed";

    const isValidHttpUrl = (val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    };

    const githubUrl = formData.GitBranchUrl.trim();
    if (githubUrl && !isValidHttpUrl(githubUrl)) {
      newErrors.GitBranchUrl = "Please enter a valid http(s) URL";
    }

    const liveUrl = formData.liveUrl.trim();
    if (liveUrl && !isValidHttpUrl(liveUrl)) {
      newErrors.liveUrl = "Please enter a valid http(s) URL";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setSubmitStatus(null);

    let imageUrl = null;

    if (thumbnail) {
      const uploadFormData = new FormData();
      uploadFormData.append("image", thumbnail);

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/upload`,
          {
            method: "POST",
            body: uploadFormData,
            credentials: "include",
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.imageUrl) {
          setErrorMessage(
            data?.message ||
              "Failed to upload project thumbnail. Please check the file and try again."
          );
          setSubmitStatus("error");
          setIsSubmitting(false);
          return;
        }

        imageUrl = data.imageUrl;
      } catch {
        setErrorMessage(
          "Network error while uploading thumbnail. Please check your connection."
        );
        setSubmitStatus("error");
        setIsSubmitting(false);
        return;
      }
    }

    const projectPayload = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      thumbnail: imageUrl || null,
      techStack,
      githubUrl: formData.GitBranchUrl?.trim() || "",
      GitBranchUrl: formData.GitBranchUrl?.trim() || "",
      liveUrl: formData.liveUrl.trim() || null,
    };

    try {
      const response = await createProject(projectPayload);
      if (response && response.success === false) {
        setErrorMessage(response.message || "Failed to publish project.");
        setSubmitStatus("error");
        return;
      }

      setSubmitStatus("success");
      setFormData(INITIAL_FORM_DATA);
      setTechStack([]);
      setThumbnail(null);
      setPreview("");
      redirectTimerRef.current = setTimeout(() => router.push("/projects/explore"), 1000);
    } catch (error) {
      setErrorMessage(error.message || "Failed to publish project.");
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const checklist = [
    { label: "Project title", done: Boolean(formData.title.trim()) },
    { label: "Clear description", done: Boolean(formData.description.trim()) },
    { label: "At least 1 tech tag", done: techStack.length > 0 },
    { label: "Thumbnail preview", done: Boolean(preview) },
    {
      label: "GitHub or Live link",
      done: Boolean(formData.GitBranchUrl.trim() || formData.liveUrl.trim()),
    },
  ];

  return (
    <div className="min-h-screen bg-page text-ink font-sans antialiased">
      <div className="p-4 sm:p-6 max-w-[1440px] w-full mx-auto space-y-5">
        {/* Header */}
        <header className="bg-surface border border-line rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={handleBack}
              aria-label="Go back"
              className="w-9 h-9 rounded-xl bg-page border border-line text-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-semibold text-ink tracking-tight">
                Publish New Project
              </h1>
              <p className="text-xs text-muted mt-0.5">
                Share your build with the DevReview community and get constructive feedback.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent-soft text-accent text-xs font-medium self-start sm:self-center">
            <Rocket className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>New Submission</span>
          </span>
        </header>

        {/* Status Alerts */}
        {submitStatus === "success" && (
          <div className="p-3.5 rounded-xl bg-ok/10 border border-ok/30 text-ok text-xs font-medium flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Project published successfully! Redirecting to Explore...</span>
          </div>
        )}
        {submitStatus === "error" && (
          <div className="p-3.5 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs font-medium flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Main Grid */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
        >
          {/* Form Column */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 bg-surface border border-line rounded-2xl p-5 sm:p-6 space-y-5"
          >
            {/* Title */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="create-project-title" className="flex items-center gap-1.5 text-xs font-medium text-ink">
                  <Type className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                  <span>Project Title</span>
                </label>
                <span className="text-[11px] text-muted tabular-nums">
                  {formData.title.length}/100
                </span>
              </div>
              <input
                id="create-project-title"
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g. DevReview — Code Review Platform"
                className={`w-full h-10 px-3.5 rounded-xl bg-page border text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
                  errors.title ? "border-danger" : "border-line"
                }`}
              />
              {errors.title && (
                <p className="text-[11px] text-danger">{errors.title}</p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="create-project-description" className="flex items-center gap-1.5 text-xs font-medium text-ink">
                  <FileText className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                  <span>Description</span>
                </label>
                <span className="text-[11px] text-muted tabular-nums">
                  {formData.description.length}/5000
                </span>
              </div>
              <textarea
                id="create-project-description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                placeholder="Describe what your project solves, key features, and architecture..."
                className={`w-full p-3.5 rounded-xl bg-page border text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent resize-none ${
                  errors.description ? "border-danger" : "border-line"
                }`}
              />
              {errors.description && (
                <p className="text-[11px] text-danger">{errors.description}</p>
              )}
            </div>

            {/* Tech Stack */}
            <div className="space-y-2">
              <label htmlFor="create-project-tech" className="flex items-center gap-1.5 text-xs font-medium text-ink">
                <Code2 className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                <span>Tech Stack</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="create-project-tech"
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={handleTechKeyDown}
                  placeholder="Type a technology and press Enter (e.g. Next.js, Tailwind)"
                  className={`flex-1 h-10 px-3.5 rounded-xl bg-page border text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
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

            {/* Links */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="create-project-github" className="flex items-center gap-1.5 text-xs font-medium text-ink">
                  <GitBranch className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                  <span>GitHub Repository URL</span>
                </label>
                <input
                  id="create-project-github"
                  type="url"
                  name="GitBranchUrl"
                  value={formData.GitBranchUrl}
                  onChange={handleInputChange}
                  placeholder="https://github.com/username/repo"
                  className={`w-full h-10 px-3.5 rounded-xl bg-page border text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
                    errors.GitBranchUrl ? "border-danger" : "border-line"
                  }`}
                />
                {errors.GitBranchUrl && (
                  <p className="text-[11px] text-danger">{errors.GitBranchUrl}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="create-project-live" className="flex items-center gap-1.5 text-xs font-medium text-ink">
                  <Globe className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                  <span>Live Demo URL</span>
                </label>
                <input
                  id="create-project-live"
                  type="url"
                  name="liveUrl"
                  value={formData.liveUrl}
                  onChange={handleInputChange}
                  placeholder="https://your-project.vercel.app"
                  className={`w-full h-10 px-3.5 rounded-xl bg-page border text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
                    errors.liveUrl ? "border-danger" : "border-line"
                  }`}
                />
                {errors.liveUrl && (
                  <p className="text-[11px] text-danger">{errors.liveUrl}</p>
                )}
              </div>
            </div>

            {/* Thumbnail Upload */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-ink">
                <ImageIcon className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} />
                <span>Project Thumbnail</span>
              </label>

              {preview ? (
                <div className="relative aspect-video w-full rounded-xl overflow-hidden border border-line bg-surface-2">
                  <img
                    src={preview}
                    alt="Thumbnail preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(preview);
                      setThumbnail(null);
                      setPreview("");
                    }}
                    aria-label="Remove thumbnail"
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-lg bg-surface/90 border border-line text-ink hover:text-danger flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    processThumbnailFile(e.dataTransfer?.files?.[0]);
                  }}
                  onPaste={(e) => {
                    const items = Array.from(e.clipboardData?.items || []);
                    const imgItem = items.find((it) => it.type.startsWith("image/"));
                    if (imgItem) processThumbnailFile(imgItem.getAsFile());
                  }}
                  tabIndex={0}
                  className="flex flex-col items-center justify-center gap-2 p-6 rounded-xl border border-dashed border-line bg-page/60 hover:border-accent/50 transition-colors cursor-pointer text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <div className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center">
                    <Upload className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-ink">
                      Click, drag & drop, or paste thumbnail
                    </p>
                    <p className="text-[11px] text-muted mt-0.5">
                      PNG, JPG, or WEBP (16:9 recommended)
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleThumbnailChange}
                    className="hidden"
                  />
                </label>
              )}
              {errors.thumbnail && (
                <p className="text-[11px] text-danger">{errors.thumbnail}</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-line">
              <button
                type="button"
                onClick={handleClear}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl border border-line bg-page text-xs font-medium text-muted hover:text-ink cursor-pointer disabled:opacity-50"
              >
                Clear
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-accent text-accent-ink text-xs font-medium hover:opacity-90 disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Publishing...</span>
                  </>
                ) : (
                  <>
                    <Rocket className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>Publish Project</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Right Rail: Live Preview & Checklist */}
          <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-6">
            {/* Live Preview Card */}
            <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
              <h2 className="text-sm font-semibold text-ink">Live Card Preview</h2>

              <div className="rounded-xl border border-line bg-page/50 overflow-hidden">
                <div className="relative aspect-video w-full bg-surface-2 border-b border-line flex items-center justify-center">
                  {preview ? (
                    <img
                      src={preview}
                      alt="Preview"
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
                    {formData.description.trim() ||
                      "Your project description preview will appear here."}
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

            {/* Checklist */}
            <section className="bg-surface border border-line rounded-2xl p-4 space-y-3">
              <h2 className="text-sm font-semibold text-ink">
                Submission Checklist
              </h2>
              <ul className="space-y-2">
                {checklist.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-2 text-xs"
                  >
                    {item.done ? (
                      <Check
                        className="w-3.5 h-3.5 text-accent shrink-0"
                        strokeWidth={2.25}
                      />
                    ) : (
                      <Circle
                        className="w-3.5 h-3.5 text-line shrink-0"
                        strokeWidth={2}
                      />
                    )}
                    <span className={item.done ? "text-muted" : "text-ink"}>
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </motion.div>
      </div>

      <ConfirmDialog
        isOpen={showClearConfirm}
        onClose={() => setShowClearConfirm(false)}
        onConfirm={clearForm}
        title="Clear project form?"
        message="This will reset all fields, tech tags, and your uploaded thumbnail."
        confirmLabel="Clear Form"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={showBackConfirm}
        onClose={() => setShowBackConfirm(false)}
        onConfirm={() => router.back()}
        title="Discard unsaved project?"
        message="You have unsaved project details. Leaving now will discard your draft."
        confirmLabel="Discard"
        variant="danger"
      />
    </div>
  );
}
