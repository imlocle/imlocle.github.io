export const VITE_WEB3FORMS_ACCESS_KEY =
  import.meta.env.VITE_WEB3FORMS_ACCESS_KEY?.trim();

export const VITE_WEB3FORMS_HCAPTCHA_SITE_KEY =
  import.meta.env.VITE_WEB3FORMS_HCAPTCHA_SITE_KEY?.trim();

export const contactCaptchaEnabled = Boolean(
  VITE_WEB3FORMS_ACCESS_KEY && VITE_WEB3FORMS_HCAPTCHA_SITE_KEY
);

export function isLocalContactHost(hostname: string) {
  const host = hostname.toLowerCase().replace(/\.$/, "");
  return (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    /^127(?:\.\d{1,3}){3}$/.test(host) ||
    host === "[::1]"
  );
}
