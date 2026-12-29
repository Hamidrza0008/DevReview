"use client";

export default function SkeletonBox({
  className = "",
  rounded = "rounded-lg",
}) {
  return (
    <div
      aria-hidden="true"
      className={`shimmer ${rounded} ${className}`}
    />
  );
}
