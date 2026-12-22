export type ReferralContent =
  | "about_related_reading"
  | "consulting"
  | "contact_alternatives"
  | "contact_social"
  | "experience_company"
  | "experience_envia_coverage"
  | "experience_neptune_coverage"
  | "project_story_sources"
  | "projects_github"
  | "projects_sources"
  | "site_footer"
  | "writing_articles"
  | "writing_medium";

const portfolioHosts = new Set([
  "imlocle.github.io",
  "localhost",
  "127.0.0.1",
  "[::1]",
]);
const protectedQuery =
  /^(?:x-amz-.+|x-goog-.+|signature|sig|token|access_token|oauth_token|id_token|code)$/i;
const protectedPath =
  /\/(?:api|auth|oauth2?|authorize|login|signin|sign-in)(?:\/|$)|\.(?:pdf|zip|png|jpe?g|gif|svg|webp|avif|mp[34]|webm|css|js|woff2?)$/i;

/** Adds referral tags to public links deliberately selected by the caller. */
export function referralUrl(href: string, content: ReferralContent | false) {
  if (content === false || !/^https?:\/\/[^/?#\\\s]/i.test(href)) return href;

  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return href;
  }

  const host = url.hostname.replace(/\.$/, "");
  const queryKeys = new Set(
    [...url.searchParams.keys()].map(key => key.toLowerCase())
  );
  if (
    portfolioHosts.has(host) ||
    /(?:^|\.)imlocle\.com$/.test(host) ||
    host.endsWith(".localhost") ||
    host.startsWith("api.") ||
    url.username ||
    url.password ||
    protectedPath.test(url.pathname) ||
    [...queryKeys].some(key => protectedQuery.test(key))
  ) {
    return href;
  }

  const defaults = {
    utm_source: "imlocle.com",
    utm_medium: "referral",
    utm_campaign: "portfolio",
    utm_content: content,
  };
  const additions = new URLSearchParams();
  for (const [key, value] of Object.entries(defaults)) {
    if (!queryKeys.has(key)) additions.append(key, value);
  }

  if (!additions.size) return href;
  // Append via the URL's search string so existing query encoding stays intact.
  url.search = url.search ? `${url.search}&${additions}` : additions.toString();
  return url.href;
}
