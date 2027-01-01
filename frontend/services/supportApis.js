import { apiFetch } from "./apiClient";

export const supportRequestsApi = (formData, opts) =>
  apiFetch("/support", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formData),
    fallbackError: "Unable to send your support request",
    ...opts,
  });
