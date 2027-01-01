import { apiFetch } from "./apiClient";

export const getUserProfile = (username, { signal } = {}) =>
  apiFetch(`/users/${username}`, {
    signal,
    fallbackError: "Failed to fetch user profile",
  });

export const getAllUsers = (params = {}, { signal } = {}) => {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set("limit", params.limit);
  if (params.before) searchParams.set("before", params.before);
  if (params.search) searchParams.set("search", params.search);
  if (params.skill) searchParams.set("skill", params.skill);
  const queryString = searchParams.toString();
  return apiFetch(`/users/${queryString ? `?${queryString}` : ""}`, {
    signal,
    fallbackError: "Failed to fetch users",
  });
};

export const getFollowers = (username, params = {}, { signal } = {}) => {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set("limit", params.limit);
  if (params.before) searchParams.set("before", params.before);
  const queryString = searchParams.toString();
  return apiFetch(
    `/users/${username}/followers${queryString ? `?${queryString}` : ""}`,
    {
      signal,
      fallbackError: "Failed to fetch followers",
    }
  );
};

export const getFollowing = (username, params = {}, { signal } = {}) => {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set("limit", params.limit);
  if (params.before) searchParams.set("before", params.before);
  const queryString = searchParams.toString();
  return apiFetch(
    `/users/${username}/following${queryString ? `?${queryString}` : ""}`,
    {
      signal,
      fallbackError: "Failed to fetch following",
    }
  );
};
