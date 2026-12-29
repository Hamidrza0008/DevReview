/**
 * Validates that a user-supplied external URL uses an http(s) scheme.
 * Returns the normalized URL string or null if invalid/unsafe.
 */
export function getSafeExternalUrl(url) {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}
