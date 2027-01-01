"use client";

import { useState, useMemo } from "react";
import {
  Check,
  X as XIcon,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { signUp } from "@/services/authApis";
import { useRouter } from "next/navigation";
import GoogleButton from "./GoogleButton";
import Link from "next/link";
import AuthShell from "./AuthShell";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

export function SignUpSkeleton() {
  return (
    <div className="min-h-screen bg-page flex">
      <div className="hidden lg:block lg:w-1/2 bg-surface-2" />
      <div className="flex-1 flex items-center justify-center p-6">
        <SkeletonBox className="w-full max-w-md h-[540px] rounded-2xl" />
      </div>
    </div>
  );
}

export default function SignUp() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const passwordRules = useMemo(
    () => ({
      minLength: password.length >= 8,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
    }),
    [password]
  );

  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: "", color: "" };
    const passed = Object.values(passwordRules).filter(Boolean).length;
    if (passed <= 1) return { score: 1, label: "Weak", color: "text-danger" };
    if (passed <= 2) return { score: 2, label: "Fair", color: "text-star" };
    if (passed <= 3) return { score: 3, label: "Good", color: "text-accent" };
    return { score: 4, label: "Strong", color: "text-ok" };
  }, [password, passwordRules]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const newErrors = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!username.trim()) newErrors.username = "Username is required";
    if (!email.trim()) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(email))
      newErrors.email = "Enter a valid email";
    if (!password) newErrors.password = "Password is required";
    else if (!passwordRules.minLength)
      newErrors.password = "Must be at least 8 characters";
    if (password !== confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";
    if (!agreeTerms)
      newErrors.agreeTerms = "You must agree to the community guidelines";

    setFieldErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setIsLoading(true);
    try {
      const res = await signUp({ name, username, email, password });
      if (res.success) {
        router.push(`/auth/verify-otp?email=${encodeURIComponent(email)}`);
      } else {
        setError(res.message || "Failed to create account. Please try again.");
      }
    } catch {
      setError("An unexpected error occurred. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      badge="Create Account"
      title="Build, share, and grow with fellow developers"
      subtitle="Join DevReview to showcase your projects, exchange peer reviews, and climb the leaderboard."
    >
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-ink tracking-tight">
            Create your account
          </h2>
          <p className="text-xs text-muted mt-1">
            Get started in seconds with Google or email.
          </p>
        </div>

        <GoogleButton onError={setError} />

        <div className="relative flex items-center py-0.5">
          <div className="flex-1 border-t border-line" />
          <span className="px-3 text-[11px] text-muted">or with email</span>
          <div className="flex-1 border-t border-line" />
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="signup-name" className="block text-xs font-medium text-ink">
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name)
                    setFieldErrors((p) => ({ ...p, name: "" }));
                }}
                placeholder="Hamid Rza"
                className={`w-full h-9 px-3 rounded-xl bg-page border text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
                  fieldErrors.name ? "border-danger" : "border-line"
                }`}
              />
              {fieldErrors.name && (
                <p className="text-[11px] text-danger">{fieldErrors.name}</p>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="signup-username" className="block text-xs font-medium text-ink">
                Username
              </label>
              <input
                id="signup-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (fieldErrors.username)
                    setFieldErrors((p) => ({ ...p, username: "" }));
                }}
                placeholder="hamidrza"
                className={`w-full h-9 px-3 rounded-xl bg-page border text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
                  fieldErrors.username ? "border-danger" : "border-line"
                }`}
              />
              {fieldErrors.username && (
                <p className="text-[11px] text-danger">{fieldErrors.username}</p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="signup-email" className="block text-xs font-medium text-ink">
              Email Address
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email)
                  setFieldErrors((p) => ({ ...p, email: "" }));
              }}
              placeholder="you@example.com"
              className={`w-full h-9 px-3 rounded-xl bg-page border text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
                fieldErrors.email ? "border-danger" : "border-line"
              }`}
            />
            {fieldErrors.email && (
              <p className="text-[11px] text-danger">{fieldErrors.email}</p>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label htmlFor="signup-password" className="block text-xs font-medium text-ink">
                Password
              </label>
              {passwordStrength.label && (
                <span className={`text-[11px] font-medium ${passwordStrength.color}`}>
                  {passwordStrength.label}
                </span>
              )}
            </div>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password)
                    setFieldErrors((p) => ({ ...p, password: "" }));
                }}
                placeholder="Min 8 characters"
                className={`w-full h-9 pl-3 pr-9 rounded-xl bg-page border text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
                  fieldErrors.password ? "border-danger" : "border-line"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg text-muted hover:text-ink cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="text-[11px] text-danger">{fieldErrors.password}</p>
            )}

            {password && (
              <div className="grid grid-cols-2 gap-1 pt-1 text-[11px]">
                {[
                  { ok: passwordRules.minLength, label: "8+ characters" },
                  { ok: passwordRules.hasUpperCase, label: "Uppercase letter" },
                  { ok: passwordRules.hasLowerCase, label: "Lowercase letter" },
                  { ok: passwordRules.hasNumber, label: "Number" },
                ].map((r) => (
                  <span
                    key={r.label}
                    className={`inline-flex items-center gap-1 ${
                      r.ok ? "text-ok" : "text-muted"
                    }`}
                  >
                    {r.ok ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      <XIcon className="w-3 h-3" />
                    )}
                    {r.label}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="signup-confirm-password" className="block text-xs font-medium text-ink">
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="signup-confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (fieldErrors.confirmPassword)
                    setFieldErrors((p) => ({ ...p, confirmPassword: "" }));
                }}
                placeholder="Re-enter password"
                className={`w-full h-9 pl-3 pr-9 rounded-xl bg-page border text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
                  fieldErrors.confirmPassword ? "border-danger" : "border-line"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((s) => !s)}
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
                className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg text-muted hover:text-ink cursor-pointer"
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.75} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <p className="text-[11px] text-danger">
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>

          <div className="space-y-1 pt-0.5">
            <label className="flex items-center gap-2 text-xs text-muted cursor-pointer select-none">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => {
                  setAgreeTerms(e.target.checked);
                  if (fieldErrors.agreeTerms)
                    setFieldErrors((p) => ({ ...p, agreeTerms: "" }));
                }}
                className="w-4 h-4 accent-accent cursor-pointer"
              />
              <span>I agree to the DevReview community guidelines</span>
            </label>
            {fieldErrors.agreeTerms && (
              <p className="text-[11px] text-danger">{fieldErrors.agreeTerms}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 rounded-xl bg-accent text-accent-ink text-xs font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isLoading ? "Creating account..." : "Create Account"}</span>
          </button>
        </form>

        <p className="text-center text-xs text-muted pt-1">
          Already have an account?{" "}
          <Link
            href="/auth/login"
            className="font-medium text-accent hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
