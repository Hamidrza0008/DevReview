const DEFAULT_TIMEOUT_MS = 15000;

/**
 * Shared fetch wrapper with request timeout, AbortController signal forwarding,
 * normalized error shape, and bounded retry for idempotent GET requests.
 */
export async function apiFetch(
  path,
  {
    method = "GET",
    headers = {},
    body,
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    retries = method === "GET" ? 1 : 0,
    fallbackError = "Request failed",
    credentials = "include",
  } = {}
) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "";
  const url = path.startsWith("http") ? path : `${baseUrl}${path}`;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new Error("Request timed out")), timeoutMs);

    const onExternalAbort = () => controller.abort(signal?.reason);
    if (signal) {
      if (signal.aborted) {
        clearTimeout(timer);
        return { success: false, aborted: true, message: "Request aborted" };
      }
      signal.addEventListener("abort", onExternalAbort, { once: true });
    }

    try {
      const response = await fetch(url, {
        method,
        credentials,
        headers,
        body,
        signal: controller.signal,
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (attempt < retries && response.status >= 500) {
          await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
          continue;
        }
        return {
          success: false,
          status: response.status,
          message: data?.message || fallbackError,
          ...data,
        };
      }

      return data;
    } catch (error) {
      if (signal?.aborted) {
        return { success: false, aborted: true, message: "Request aborted" };
      }
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
        continue;
      }
      return {
        success: false,
        message:
          error?.name === "AbortError"
            ? "Request timed out. Please try again."
            : error?.message || fallbackError,
      };
    } finally {
      clearTimeout(timer);
      if (signal) {
        signal.removeEventListener("abort", onExternalAbort);
      }
    }
  }

  return { success: false, message: fallbackError };
}
