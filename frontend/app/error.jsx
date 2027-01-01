"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

export default function RootError({ error, reset }) {
  useEffect(() => {
    console.error("Root route error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-page text-ink flex items-center justify-center p-6">
      <div className="text-center max-w-md bg-surface border border-line rounded-2xl p-6 space-y-4">
        <div className="w-14 h-14 bg-danger/10 rounded-2xl flex items-center justify-center mx-auto">
          <AlertCircle className="w-7 h-7 text-danger" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold text-ink">Something went wrong</h2>
          <p className="text-sm text-muted">
            An unexpected error occurred. Please try again or return home.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link
            href="/"
            className="px-4 py-2.5 bg-page border border-line text-ink text-sm font-semibold rounded-xl hover:border-accent/40 transition-colors"
          >
            Back to Home
          </Link>
          <button
            type="button"
            onClick={() => reset()}
            className="px-5 py-2.5 bg-accent text-accent-ink text-sm font-bold rounded-xl hover:brightness-110 transition-colors cursor-pointer"
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}
