import { useEffect, useRef, useState } from "react";

import { REQUEST_TIMEOUT_MS, RequestError } from "@utils/requests";

type Status = {
  kind: "idle" | "pending" | "success" | "error";
  message: string;
};

export function useSubmission() {
  const [status, setStatus] = useState<Status>({ kind: "idle", message: "" });
  const active = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      active.current?.abort();
      active.current = null;
    },
    []
  );

  async function submit(task: (signal: AbortSignal) => Promise<string>) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setStatus({ kind: "pending", message: "Sending…" });
    const timeout = window.setTimeout(() => {
      if (active.current !== controller) return;
      controller.abort();
      active.current = null;
      setStatus({
        kind: "error",
        message: "The request timed out. Please try again.",
      });
    }, REQUEST_TIMEOUT_MS);
    try {
      const message = await task(controller.signal);
      if (active.current === controller)
        setStatus({ kind: "success", message });
    } catch (error) {
      if (active.current === controller) {
        setStatus({
          kind: "error",
          message:
            error instanceof RequestError
              ? error.message
              : "The service returned an unreadable reply or couldn’t be reached. Please try again.",
        });
      }
    } finally {
      window.clearTimeout(timeout);
      if (active.current === controller) active.current = null;
    }
  }

  function cancel() {
    active.current?.abort();
    active.current = null;
    setStatus({ kind: "idle", message: "Request canceled." });
  }

  return { status, submit, cancel };
}
