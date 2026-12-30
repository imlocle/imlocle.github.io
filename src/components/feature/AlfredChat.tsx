import { useEffect, useRef, useState } from "react";

import { AlfredAnswerLinks } from "@components/feature/AlfredAnswers";
import AlfredAlternatives from "@components/feature/AlfredAlternatives";
import { findReviewedAnswer, type ReviewedAnswer } from "@data/alfredAnswers";
import { loadTurnstile } from "@components/feature/turnstile";
import {
  AlfredRequestError,
  type AlfredReply,
  ALFRED_TIMEOUT_MS,
  askAlfred,
  INVALID_QUESTION,
  MAX_QUESTION,
  NETWORK_ERROR,
  questionSize,
} from "@utils/alfredApi";
import { useSubmission } from "@utils/useSubmission";

type Reply = { question: string } & (
  | AlfredReply
  | { source: "reviewed"; text: string; links: ReviewedAnswer["links"] }
);

const replyLabels = {
  reviewed: "Prepared portfolio answer",
  generated: "AI-generated answer",
  prewritten: "Alfred’s prepared answer",
  unknown: "Alfred’s answer",
};

export default function AlfredChat({
  endpoint,
  siteKey,
}: {
  endpoint: string;
  siteKey: string;
}) {
  const [question, setQuestion] = useState("");
  const [replies, setReplies] = useState<Reply[]>([]);
  const [verification, setVerification] = useState(0);
  const [verificationStatus, setVerificationStatus] = useState("");
  const [verificationFailed, setVerificationFailed] = useState(false);
  const [verified, setVerified] = useState(false);
  const [validation, setValidation] = useState("");
  const [retryAt, setRetryAt] = useState<number | null>();
  const field = useRef<HTMLTextAreaElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const token = useRef<string | null>(null);
  const { status, submit, cancel } = useSubmission(
    ALFRED_TIMEOUT_MS,
    NETWORK_ERROR,
    "The request timed out. You can try again with a fresh verification.",
    "Stopped waiting for a reply. Alfred may still be processing your question."
  );
  const pending = status.kind === "pending";
  const length = questionSize(question);
  const blocked = retryAt !== undefined;
  const reviewed =
    length <= MAX_QUESTION ? findReviewedAnswer(question) : undefined;

  function clearVerification() {
    token.current = null;
    setVerification(0);
    setVerified(false);
    setVerificationFailed(false);
    setVerificationStatus("");
  }

  useEffect(() => {
    if (typeof retryAt !== "number") return;
    let timer: number;
    function schedule(deadline: number) {
      const remaining = deadline - Date.now();
      if (remaining <= 0) setRetryAt(undefined);
      else
        timer = window.setTimeout(
          () => schedule(deadline),
          Math.min(remaining, 2_147_483_647)
        );
    }
    schedule(retryAt);
    return () => window.clearTimeout(timer);
  }, [retryAt]);

  useEffect(() => {
    function leavePage() {
      token.current = null;
      setVerification(0);
      setVerified(false);
      cancel();
    }
    window.addEventListener("pagehide", leavePage);
    return () => window.removeEventListener("pagehide", leavePage);
  }, [cancel]);

  useEffect(() => {
    if (!verification) return;
    let active = true;
    let remove: (() => void) | undefined;
    function invalidate(message: string) {
      if (!active) return;
      token.current = null;
      setVerified(false);
      setVerificationFailed(true);
      setVerificationStatus(message);
    }
    void loadTurnstile()
      .then(api => {
        const target = container.current;
        if (!active || !target) return;
        setVerificationStatus(
          "Complete the verification to send your question."
        );
        const id = api.render(target, {
          sitekey: siteKey,
          action: "alfred_ask",
          "response-field": false,
          "refresh-expired": "manual",
          retry: "never",
          size: "compact",
          theme: "light",
          callback: value => {
            if (!active) return;
            if (!/^[!-~]{1,2048}$/.test(value)) {
              invalidate("Verification didn't complete.");
              return;
            }
            token.current = value;
            setVerified(true);
            setVerificationFailed(false);
            setVerificationStatus(
              "Verification complete. You can send your question."
            );
          },
          "error-callback": () => invalidate("Verification is unavailable."),
          "timeout-callback": () => invalidate("Verification timed out."),
          "expired-callback": () => invalidate("Verification expired."),
        });
        remove = () => api.remove(id);
        if (document.activeElement === button.current) target.focus();
      })
      .catch(() => invalidate("Verification couldn't load."));
    return () => {
      active = false;
      token.current = null;
      try {
        remove?.();
      } catch {
        // The provider may already have removed its iframe.
      }
    };
  }, [siteKey, verification]);

  function startVerification() {
    token.current = null;
    setVerified(false);
    setVerificationFailed(false);
    setVerificationStatus("Loading verification…");
    setVerification(current => current + 1);
  }

  return (
    <div className="alfred-custom alfred-live">
      <h3>Ask a custom question</h3>
      <p className="meta">
        Please avoid sharing sensitive information. Questions are sent
        separately, and AI-generated answers can contain errors.
      </p>
      <form
        className="message-form"
        noValidate
        onSubmit={event => {
          event.preventDefault();
          if (pending || (blocked && !reviewed)) return;
          if (!question.trim() || length > MAX_QUESTION) {
            setValidation(INVALID_QUESTION);
            field.current?.focus();
            return;
          }
          if (reviewed) {
            clearVerification();
            setReplies(previous => [
              ...previous,
              {
                source: "reviewed",
                text: reviewed.answer,
                links: reviewed.links,
                question: question.trim(),
              },
            ]);
            setQuestion("");
            return;
          }
          if (!verification || verificationFailed) {
            startVerification();
            return;
          }
          const freshToken = token.current;
          if (!freshToken) return;
          clearVerification();
          void submit(async signal => {
            try {
              const submitted = question.trim();
              const reply = await askAlfred(
                endpoint,
                submitted,
                freshToken,
                signal
              );
              signal.throwIfAborted();
              setReplies(previous => [
                ...previous,
                { ...reply, question: submitted },
              ]);
              setQuestion("");
              return "Answer received.";
            } catch (error) {
              if (!signal.aborted && error instanceof AlfredRequestError)
                setRetryAt(error.retryAt);
              throw error;
            }
          });
        }}
      >
        <label htmlFor="alfred-question">Your question</label>
        <textarea
          id="alfred-question"
          ref={field}
          value={question}
          onChange={event => {
            setQuestion(event.target.value);
            setValidation("");
          }}
          required
          readOnly={pending}
          rows={3}
          aria-describedby="alfred-count alfred-validation"
          aria-invalid={length > MAX_QUESTION || !!validation || undefined}
        />
        <p id="alfred-count" className="meta">
          {length} / {MAX_QUESTION} characters
        </p>
        <p id="alfred-validation" role="status">
          {validation}
        </p>
        {verification > 0 && (
          <div
            className="alfred-verification"
            ref={container}
            role="group"
            aria-label="Question verification"
            tabIndex={-1}
          />
        )}
        <p role="status">{verification > 0 ? verificationStatus : ""}</p>
        <div className="actions">
          <button
            className="button"
            type="submit"
            ref={button}
            aria-disabled={
              pending ||
              (!reviewed &&
                (blocked ||
                  (!!verification && !verified && !verificationFailed)))
            }
          >
            {reviewed
              ? "Show portfolio answer"
              : verificationFailed
                ? "Retry verification"
                : verification
                  ? "Send question"
                  : "Verify to ask"}
          </button>
          {pending && (
            <button
              className="quiet-button"
              type="button"
              onClick={() => {
                cancel();
                button.current?.focus();
              }}
            >
              Stop waiting
            </button>
          )}
        </div>
        <p className="form-status" role="status" data-state={status.kind}>
          {status.kind !== "success" && status.message}
        </p>
        {(verificationFailed || status.kind === "error") && (
          <AlfredAlternatives />
        )}
      </form>
      <div role="log" aria-label="Custom question answers">
        {replies.map((reply, index) => (
          <article className="alfred-reply" key={index}>
            <p className="meta">{replyLabels[reply.source]}</p>
            <p>
              <strong>{reply.question}</strong>
            </p>
            <p className="alfred-reply-text">{reply.text}</p>
            {reply.source === "reviewed" && (
              <AlfredAnswerLinks links={reply.links} />
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
