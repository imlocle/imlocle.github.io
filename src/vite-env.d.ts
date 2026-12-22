/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly ALFRED_DEV_SERVER: boolean;
  readonly VITE_ALFRED_ENABLED?: string;
  readonly VITE_ALFRED_MOCK?: string;
  readonly VITE_API_URL?: string;
  readonly VITE_TURNSTILE_SITE_KEY?: string;
  readonly VITE_WEB3FORMS_ACCESS_KEY?: string;
}
