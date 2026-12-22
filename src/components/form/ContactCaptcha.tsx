import { useEffect, useRef, useState } from "react";

import { isLocalContactHost } from "@config/config";

type HCaptcha = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      size: "compact";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    }
  ) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

type HCaptchaWindow = Window & {
  hcaptcha?: HCaptcha;
  onContactCaptchaReady?: () => void;
};

const messages = {
  loading: "Loading verification…",
  ready: "Complete the verification to send your message.",
  expired: "Verification expired. Please complete it again.",
  unavailable:
    "Verification couldn’t load. You can contact me through LinkedIn instead.",
  local:
    "Verification is unavailable on localhost. Use the local development preview to try the form.",
};

let loading: Promise<HCaptcha> | undefined;

function loadCaptcha() {
  if (loading) return loading;
  const browser = window as HCaptchaWindow;
  if (browser.hcaptcha) return Promise.resolve(browser.hcaptcha);
  loading = new Promise<HCaptcha>((resolve, reject) => {
    const script = document.createElement("script");
    const timer = window.setTimeout(fail, 8000);
    function fail() {
      window.clearTimeout(timer);
      delete browser.onContactCaptchaReady;
      script.remove();
      reject(new Error("Verification did not load."));
    }
    browser.onContactCaptchaReady = () => {
      if (!browser.hcaptcha) {
        fail();
        return;
      }
      window.clearTimeout(timer);
      delete browser.onContactCaptchaReady;
      resolve(browser.hcaptcha);
    };
    script.src =
      "https://js.hcaptcha.com/1/api.js?onload=onContactCaptchaReady&render=explicit&recaptchacompat=off";
    script.async = true;
    script.addEventListener("error", fail, { once: true });
    document.head.append(script);
  }).catch(error => {
    loading = undefined;
    throw error;
  });
  return loading;
}

export default function ContactCaptcha({
  siteKey,
  onToken,
  reset,
  verified,
}: {
  siteKey: string;
  onToken: (token: string) => void;
  reset: number;
  verified: boolean;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const widget = useRef<{ api: HCaptcha; id: string } | null>(null);
  const [status, setStatus] = useState<keyof typeof messages>("loading");

  useEffect(() => {
    const element = mount.current;
    if (!element) return;
    const local = isLocalContactHost(window.location.hostname);
    let canceled = false;
    function unavailable() {
      if (canceled) return;
      onToken("");
      setStatus(local ? "local" : "unavailable");
    }
    const captcha = local
      ? Promise.reject(new Error(messages.local))
      : loadCaptcha();
    void captcha
      .then(api => {
        if (canceled) return;
        setStatus("ready");
        const id = api.render(element, {
          sitekey: siteKey,
          size: "compact",
          callback: token => {
            if (canceled) return;
            onToken(token);
            setStatus("ready");
          },
          "expired-callback": () => {
            if (canceled) return;
            onToken("");
            setStatus("expired");
          },
          "error-callback": unavailable,
        });
        widget.current = { api, id };
      })
      .catch(unavailable);
    return () => {
      canceled = true;
      widget.current?.api.remove(widget.current.id);
      widget.current = null;
    };
  }, [siteKey, onToken]);

  useEffect(() => {
    if (!reset || !widget.current) return;
    widget.current.api.reset(widget.current.id);
  }, [reset]);

  return (
    <div className="contact-captcha">
      <p role="status">
        {verified ? "Verification complete." : messages[status]}
      </p>
      <div
        className="contact-captcha-widget"
        ref={mount}
        hidden={status === "local"}
      />
    </div>
  );
}
