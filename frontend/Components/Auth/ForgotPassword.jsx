"use client";

import React, { useState, useRef, useEffect } from "react";
import { Mail, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { forgotPassword } from "@/services/authApis";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthShell from "./AuthShell";

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isSent, setIsSent] = useState(false);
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
    setIsLoading(true);
    setError("");

    try {
      const res = await forgotPassword({ email });
      if (res.success) {
        setIsSent(true);
        redirectTimerRef.current = setTimeout(() => {
          router.push(`/auth/reset-password?email=${encodeURIComponent(email)}`);
        }, 1400);
      } else {
        setError(
          res.message ||
            "Failed to initiate recovery. Please verify the email address."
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
      badge="Account Recovery"
      title="Reset access to your DevReview account"
      subtitle="Enter your registered email address and we will send you a 6-digit verification code."
    >
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-ink tracking-tight">
            Forgot your password?
          </h2>
          <p className="text-xs text-muted mt-1">
            We&apos;ll send a verification OTP to your registered email.
          </p>
        </div>

        {error && !isSent && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs font-medium"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {!isSent ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="forgot-email"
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
                  id="forgot-email"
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

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 rounded-xl bg-accent text-accent-ink text-xs font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isLoading ? "Sending code..." : "Send Recovery Code"}</span>
            </button>
          </form>
        ) : (
          <div className="p-4 rounded-xl bg-ok/10 border border-ok/30 text-ok space-y-1.5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Verification code sent</span>
            </div>
            <p className="text-xs text-muted">
              Check your inbox for the OTP. Redirecting you to reset your password...
            </p>
          </div>
        )}

        <p className="text-center text-xs text-muted pt-1">
          Remembered your password?{" "}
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
