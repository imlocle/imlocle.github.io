import { useCallback, useEffect, useRef, useState } from "react";

import AlfredAlternatives from "@components/feature/AlfredAlternatives";
import { type Turnstile, loadTurnstile } from "@components/feature/turnstile";
import {
  ALFRED_TIMEOUT_MS,
  askAlfred,
  EXAMPLE_QUESTIONS,
  MAX_QUESTION,
  questionSize,
  UNAVAILABLE,
} from "@utils/alfredApi";
import { useSubmission } from "@utils/useSubmission";

export default function AlfredChat({
  endpoint,
  siteKey,
}: {
  endpoint: string;
  siteKey: string;
}) {
  const [question, setQuestion] = useState("");
  const [verified, setVerified] = useState(false);
  const [widgetMessage, setWidgetMessage] = useState("Loading verification…");
  const [widgetError, setWidgetError] = useState(false);
  const [widgetRevision, setWidgetRevision] = useState(0);
  const field = useRef<HTMLTextAreaElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const token = useRef<string | null>(null);
  const sending = useRef(false);
  const widget = useRef<{ api: Turnstile; id: string } | null>(null);
  const { status, submit, cancel } = useSubmission(
    ALFRED_TIMEOUT_MS,
    UNAVAILABLE,
    "The request timed out. Complete a fresh verification if you want to try again."
  );
  const pending = status.kind === "pending";
  const tooLong = questionSize(question) > MAX_QUESTION;

  useEffect(() => field.current?.focus(), []);
  useEffect(() => {
    let active = true;
    function invalidate(message: string) {
      if (!active) return;
      token.current = null;
      setVerified(false);
      setWidgetMessage(message);
      setWidgetError(true);
    }
    void loadTurnstile()
      .then(api => {
        if (!active || !container.current) return;
        const id = api.render(container.current, {
          sitekey: siteKey,
          action: "alfred_ask",
          "response-field": false,
          "refresh-expired": "manual",
          retry: "never",
          size: "compact",
          theme: "light",
          callback: value => {
            if (!active || sending.current) return;
            if (!/^[!-~]{1,2048}$/.test(value)) {
              invalidate("Verification didn’t complete.");
              return;
            }
            token.current = value;
            setVerified(true);
            setWidgetError(false);
            setWidgetMessage("Verification complete.");
          },
          "error-callback": () => invalidate("Verification is unavailable."),
          "timeout-callback": () => invalidate("Verification timed out."),
          "expired-callback": () =>
            invalidate("Verification expired. Please complete a fresh check."),
        });
        widget.current = { api, id };
      })
      .catch(() => invalidate("Verification couldn’t load."));
    function releaseWidget() {
      active = false;
      token.current = null;
      const previous = widget.current;
      widget.current = null;
      try {
        previous?.api.remove(previous.id);
      } catch {
        // The iframe may already have been removed.
      }
    }

    function leavePage() {
      releaseWidget();
      if (sending.current) {
        sending.current = false;
        cancel();
      }
    }

    function restorePage(event: PageTransitionEvent) {
      if (!event.persisted) return;
      setVerified(false);
      setWidgetError(false);
      setWidgetMessage("Loading verification…");
      setWidgetRevision(revision => revision + 1);
    }

    window.addEventListener("pagehide", leavePage);
    window.addEventListener("pageshow", restorePage);
    return () => {
      releaseWidget();
      window.removeEventListener("pagehide", leavePage);
      window.removeEventListener("pageshow", restorePage);
    };
  }, [cancel, siteKey, widgetRevision]);

  const resetVerification = useCallback(() => {
    token.current = null;
    setVerified(false);
    setWidgetError(false);
    setWidgetMessage("Complete the verification to ask another question.");
    if (widget.current) {
      try {
        widget.current.api.reset(widget.current.id);
        return;
      } catch {
        // A removed or blocked iframe needs a fresh render.
      }
    }
    setWidgetRevision(revision => revision + 1);
  }, []);

  function cancelRequest() {
    cancel();
    if (sending.current) {
      sending.current = false;
      resetVerification();
    }
    field.current?.focus();
  }

  useEffect(() => {
    if (status.kind === "pending" || !sending.current) return;
    if (status.kind === "idle") return;
    sending.current = false;
    resetVerification();
  }, [status, resetVerification]);

  return (
    <form
      className="message-form"
      onSubmit={event => {
        event.preventDefault();
        if (sending.current || !token.current || tooLong || !question.trim())
          return;
        const freshToken = token.current;
        token.current = null;
        sending.current = true;
        setVerified(false);
        void submit(signal =>
          askAlfred(endpoint, question, freshToken, signal)
        );
      }}
    >
      <div className="actions">
        {EXAMPLE_QUESTIONS.map(example => (
          <button
            key={example}
            className="quiet-button"
            type="button"
            onClick={() => {
              setQuestion(example);
              field.current?.focus();
            }}
          >
            {example}
          </button>
        ))}
      </div>
      <label htmlFor="alfred-question">Your question</label>
      <textarea
        id="alfred-question"
        ref={field}
        value={question}
        onChange={event => setQuestion(event.target.value)}
        required
        rows={3}
        aria-describedby="alfred-count alfred-status"
        aria-invalid={tooLong || undefined}
      />
      <p id="alfred-count" className="meta">
        {questionSize(question)} / {MAX_QUESTION} characters
      </p>
      <div className="alfred-verification" ref={container} />
      <p role="status">{widgetMessage}</p>
      {widgetError && !pending && (
        <button
          className="quiet-button"
          type="button"
          onClick={resetVerification}
        >
          Retry verification
        </button>
      )}
      <div className="actions">
        <button
          className="button"
          type="submit"
          disabled={pending || !verified || tooLong || !question.trim()}
        >
          Ask Alfred
        </button>
        {pending && (
          <button
            className="quiet-button"
            type="button"
            onClick={cancelRequest}
          >
            Cancel request
          </button>
        )}
      </div>
      <p
        className="form-status"
        id="alfred-status"
        role="status"
        data-state={status.kind}
      >
        {status.kind === "success" ? (
          <>
            <strong>Alfred’s reply</strong>
            <br />
            {status.message}
          </>
        ) : (
          status.message
        )}
      </p>
      {(widgetError || status.kind === "error") && <AlfredAlternatives />}
    </form>
  );
}
