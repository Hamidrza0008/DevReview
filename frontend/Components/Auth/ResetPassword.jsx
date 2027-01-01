"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Mail,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { resetPassword } from "@/services/authApis";
import Link from "next/link";
import AuthShell from "./AuthShell";

export default function ResetPassword() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";
  const [email, setEmail] = useState(initialEmail);

  const [otp, setOtp] = useState("");
  const [newpassword, setNewpassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!/^\d{6}$/.test(otp.trim())) {
      setError("Please enter a valid 6-digit OTP code.");
      return;
    }

    if (newpassword.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (newpassword !== confirmPassword) {
      setError("Passwords do not match. Please verify your new password.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await resetPassword({ email: email.trim(), otp, newpassword });
      if (res.success) {
        setIsSuccess(true);
        redirectTimerRef.current = setTimeout(() => {
          router.push("/auth/login");
        }, 1400);
      } else {
        setError(
          res.message ||
            "Failed to reset password. Please check your OTP and try again."
        );
      }
    } catch {
      setError("An unexpected network error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      badge="Set New Password"
      title="Create a strong new password"
      subtitle="Enter the 6-digit verification code sent to your email and choose a new password."
    >
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-ink tracking-tight">
            Reset password
          </h2>
          <p className="text-xs text-muted mt-1">
            {initialEmail
              ? `Resetting password for ${initialEmail}`
              : "Enter your email, OTP, and new password below."}
          </p>
        </div>

        {error && !isSuccess && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {!isSuccess ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            {!initialEmail && (
              <div className="space-y-1.5">
                <label
                  htmlFor="reset-email"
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
                    id="reset-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-10 pl-9 pr-3.5 rounded-xl bg-page border border-line text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
                  />
                </div>
              </div>
            )}
            <div className="space-y-1.5">
              <label
                htmlFor="reset-otp"
                className="block text-xs font-medium text-ink"
              >
                Verification OTP
              </label>
              <div className="relative">
                <KeyRound
                  className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.75}
                />
                <input
                  id="reset-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="6-digit code"
                  className="w-full h-10 pl-9 pr-3.5 rounded-xl bg-page border border-line text-base sm:text-sm font-mono tracking-widest text-ink placeholder:text-muted placeholder:tracking-normal placeholder:font-sans focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reset-password"
                className="block text-xs font-medium text-ink"
              >
                New Password
              </label>
              <div className="relative">
                <input
                  id="reset-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={newpassword}
                  onChange={(e) => setNewpassword(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full h-10 pl-3.5 pr-10 rounded-xl bg-page border border-line text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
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
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reset-confirm"
                className="block text-xs font-medium text-ink"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  id="reset-confirm"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full h-10 pl-3.5 pr-10 rounded-xl bg-page border border-line text-base sm:text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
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
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 rounded-xl bg-accent text-accent-ink text-xs font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isLoading ? "Updating..." : "Update Password"}</span>
            </button>
          </form>
        ) : (
          <div className="p-4 rounded-xl bg-ok/10 border border-ok/30 text-ok space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Password updated</span>
            </div>
            <p className="text-xs text-muted">
              Your password has been reset. Redirecting to sign in...
            </p>
          </div>
        )}

        <p className="text-center text-xs text-muted pt-1">
          <Link
            href="/auth/login"
            className="font-medium text-accent hover:underline"
          >
            Back to Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
