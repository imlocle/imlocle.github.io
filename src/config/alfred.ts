import { alfredEndpoint } from "@utils/requests";

export function getAlfredConfig(
  enabled: string | undefined,
  base: string | undefined,
  siteKey: string | undefined,
  local = false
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
    const localhost =
      local && url.hostname === "localhost" && url.protocol === "http:";
    if (url.protocol !== "https:" && !localhost) return null;
    return { endpoint: alfredEndpoint(url.href), origin: url.origin, siteKey };
  } catch {
    return null;
  }
}

export const alfredEnabled = import.meta.env.VITE_ALFRED_ENABLED === "true";
export const alfredConfig = getAlfredConfig(
  import.meta.env.VITE_ALFRED_ENABLED,
  import.meta.env.VITE_API_URL,
  import.meta.env.VITE_TURNSTILE_SITE_KEY,
  import.meta.env.DEV
);
