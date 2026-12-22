/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly CONTACT_DEV_SERVER: boolean;
  readonly ALFRED_DEV_SERVER: boolean;
  readonly VITE_ALFRED_ENABLED?: string;
  readonly VITE_ALFRED_MOCK?: string;
  readonly VITE_API_URL?: string;
  readonly VITE_TURNSTILE_SITE_KEY?: string;
  readonly VITE_WEB3FORMS_ACCESS_KEY?: string;
  readonly VITE_WEB3FORMS_HCAPTCHA_SITE_KEY?: string;
}
