import { apiFetch } from "./apiClient";

export const getFeaturedProjects = (opts) =>
  apiFetch("/landing/projects/featured", {
    ...opts,
    fallbackError: "Failed to fetch featured projects",
  });

export const getLandingReviews = (opts) =>
  apiFetch("/landing/reviews/landing", {
    ...opts,
    fallbackError: "Failed to fetch reviews",
  });
