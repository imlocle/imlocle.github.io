import { alfredEndpoint } from "@utils/requests";

export function getAlfredConfig(
  enabled: string | undefined,
  base: string | undefined,
  siteKey: string | undefined
) {
  if (
    enabled !== "true" ||
    !base ||
    !siteKey ||
    !/^[\w-]{10,128}$/.test(siteKey)
  ) {
    return null;
  }
  try {
    const url = new URL(base);
    if (url.username || url.password || url.search || url.hash) return null;
    if (url.protocol !== "https:") return null;
    if (!["", "/v1", "/v1/ask"].includes(url.pathname.replace(/\/+$/, "")))
      return null;
    if (/^(?:[12]x0{20}(?:AA|BB)|3x0{20}FF)$/.test(siteKey)) return null;
    return { endpoint: alfredEndpoint(url.href), origin: url.origin, siteKey };
  } catch {
    return null;
  }
}

export const alfredEnabled =
  !import.meta.env.DEV && import.meta.env.VITE_ALFRED_ENABLED === "true";
export const alfredConfig = getAlfredConfig(
  alfredEnabled ? "true" : undefined,
  import.meta.env.VITE_API_URL,
  import.meta.env.VITE_TURNSTILE_SITE_KEY
);
