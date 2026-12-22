const SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

export interface Turnstile {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: "alfred_ask";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
      "timeout-callback": () => void;
      "response-field": false;
      "refresh-expired": "manual";
      retry: "never";
      size: "compact";
      theme: "light";
    }
  ) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
}

interface TurnstileWindow extends Window {
  turnstile?: Turnstile;
}

let loading: Promise<Turnstile> | undefined;

export function loadTurnstile() {
  const browser = window as TurnstileWindow;
  if (browser.turnstile) return Promise.resolve(browser.turnstile);
  if (loading) return loading;
  loading = new Promise<Turnstile>((resolve, reject) => {
    const script = document.createElement("script");
    const timeout = window.setTimeout(fail, 8000);

    function settle() {
      window.clearTimeout(timeout);
      script.onload = null;
      script.onerror = null;
    }

    function fail() {
      settle();
      script.remove();
      loading = undefined;
      reject(new Error("Verification could not load"));
    }

    script.async = true;
    script.src = SCRIPT_URL;
    script.onload = () => {
      if (!browser.turnstile) {
        fail();
        return;
      }
      settle();
      resolve(browser.turnstile);
    };
    script.onerror = fail;
    document.head.append(script);
  });
  return loading;
}
