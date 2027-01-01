"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2, AlertCircle, Mail } from "lucide-react";
import { login } from "@/services/authApis";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import GoogleButton from "./GoogleButton";
import Link from "next/link";
import AuthShell from "./AuthShell";
import SkeletonBox from "@/Components/Skeleton/SkeletonBox";

export function LoginSkeleton() {
  return (
    <div className="min-h-screen bg-page flex">
      <div className="hidden lg:block lg:w-1/2 bg-surface-2" />
      <div className="flex-1 flex items-center justify-center p-6">
        <SkeletonBox className="w-full max-w-md h-[460px] rounded-2xl" />
      </div>
    </div>
  );
}

export default function Login() {
  const { fetchUser } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const newErrors = {};
    if (!email.trim()) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(email))
      newErrors.email = "Enter a valid email";
    if (!password) newErrors.password = "Password is required";

    setFieldErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      setIsLoading(false);
      return;
    }

    try {
      const res = await login({ email, password, rememberMe });
      if (res.success) {
        await fetchUser();
        showToast("success", "Welcome back! Redirecting to your dashboard...");
        router.push("/dashboard");
      } else {
        setError(res.message || "Invalid email or password. Please try again.");
      }
    } catch {
      setError("Something went wrong. Please check your network connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      badge="Sign In"
      title="Welcome back to your developer workspace"
      subtitle="Continue sharing projects, reviewing peer builds, and growing your portfolio."
    >
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-ink tracking-tight">
            Sign in to DevReview
          </h2>
          <p className="text-xs text-muted mt-1">
            Use Google or your registered email to continue.
          </p>
        </div>

        <GoogleButton onError={setError} />

        <div className="relative flex items-center py-1">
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="block text-xs font-medium text-ink"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email)
                    setFieldErrors((p) => ({ ...p, email: "" }));
                }}
                placeholder="you@example.com"
                className={`w-full h-10 pl-9 pr-3.5 rounded-xl bg-page border text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
                  fieldErrors.email ? "border-danger" : "border-line"
                }`}
              />
            </div>
            {fieldErrors.email && (
              <p className="text-[11px] text-danger">{fieldErrors.email}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-ink"
              >
                Password
              </label>
              <Link
                href="/auth/forgot-password"
                className="text-xs font-medium text-accent hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password)
                    setFieldErrors((p) => ({ ...p, password: "" }));
                }}
                placeholder="Enter your password"
                className={`w-full h-10 pl-3.5 pr-10 rounded-xl bg-page border text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent ${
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
          </div>

          <label className="flex items-center gap-2 text-xs text-muted cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 accent-accent cursor-pointer"
            />
            <span>Keep me signed in</span>
          </label>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 rounded-xl bg-accent text-accent-ink text-xs font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isLoading ? "Signing in..." : "Sign In"}</span>
          </button>
        </form>

        <p className="text-center text-xs text-muted pt-1">
          Don&apos;t have an account?{" "}
          <Link
            href="/auth/signup"
            className="font-medium text-accent hover:underline"
          >
            Create account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
