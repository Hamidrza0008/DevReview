"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { verifyOTP, resendOTP } from "@/services/authApis";
import { Loader2, AlertCircle, ShieldCheck, Mail, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import AuthShell from "./AuthShell";

export default function VerifyOtp() {
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [resendMessage, setResendMessage] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialEmail = searchParams.get("email") || "";
  const [email, setEmail] = useState(initialEmail);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    setIsResending(true);
    setError("");
    setResendMessage("");
    try {
      const res = await resendOTP({ email: email.trim() });
      if (res?.success) {
        setResendMessage(res.message || "Verification code resent to your email.");
        setCooldown(60);
      } else {
        setError(res?.message || "Failed to resend verification code.");
      }
    } catch {
      setError("An unexpected network error occurred. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    setIsLoading(true);
    setError("");

    try {
      const res = await verifyOTP({ email: email.trim(), otp });
      if (res.success) {
        router.push("/auth/login");
      } else {
        setError(res.message || "Invalid verification code. Please try again.");
      }
    } catch {
      setError("An unexpected network error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      badge="Email Verification"
      title="Verify your email address"
      subtitle="One quick step to confirm your email and activate your DevReview account."
    >
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-ink tracking-tight">
            Enter verification code
          </h2>
          <p className="text-xs text-muted mt-1">
            {initialEmail
              ? `We sent a 6-digit code to ${initialEmail}.`
              : "Enter your email and the 6-digit verification code sent to you."}
          </p>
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

        {resendMessage && (
          <div
            role="status"
            className="flex items-start gap-2.5 p-3 rounded-xl bg-ok/10 border border-ok/30 text-ok text-xs font-medium"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{resendMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!initialEmail && (
            <div className="space-y-1.5">
              <label
                htmlFor="otp-email"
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
                  id="otp-email"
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
              htmlFor="otp-input"
              className="block text-xs font-medium text-ink"
            >
              6-Digit OTP Code
            </label>
            <div className="relative">
              <ShieldCheck
                className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                id="otp-input"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder="000000"
                className="w-full h-11 pl-9 pr-3.5 rounded-xl bg-page border border-line text-base font-mono tracking-[0.35em] text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading || otp.length < 6}
            className="w-full h-10 rounded-xl bg-accent text-accent-ink text-xs font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{isLoading ? "Verifying..." : "Verify & Continue"}</span>
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-muted pt-1">
          <button
            type="button"
            onClick={handleResend}
            disabled={isResending || cooldown > 0}
            className="font-medium text-accent hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
          >
            {isResending
              ? "Resending..."
              : cooldown > 0
                ? `Resend OTP (${cooldown}s)`
                : "Resend OTP"}
          </button>
          <span>
            Wrong email?{" "}
            <Link
              href="/auth/signup"
              className="font-medium text-accent hover:underline"
            >
              Back to Sign up
            </Link>
          </span>
        </div>
      </div>
    </AuthShell>
  );
}
