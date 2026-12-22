import { useRef, useState } from "react";

import AlfredAlternatives from "@components/feature/AlfredAlternatives";
import {
  alfredError,
  EXAMPLE_QUESTIONS,
  MAX_QUESTION,
  questionSize,
} from "@utils/alfredApi";
import { localOutcome, scenarios } from "@utils/localAlfred";
import { RequestError } from "@utils/requests";
import { useSubmission } from "@utils/useSubmission";

export default function LocalAlfred() {
  const [question, setQuestion] = useState("");
  const [scenario, setScenario] = useState<keyof typeof scenarios>("reply");
  const field = useRef<HTMLTextAreaElement>(null);
  const { status, submit, cancel } = useSubmission(
    3500,
    "The simulated request timed out."
  );
  const length = questionSize(question);
  const pending = status.kind === "pending";

  return (
    <section className="demo-panel" id="ask-alfred" tabIndex={-1}>
      <h2>Ask Alfred</h2>
      <p className="meta">
        <strong>Local demo</strong> · Replies stay in this browser.
      </p>
      <form
        className="message-form"
        onSubmit={event => {
          event.preventDefault();
          if (pending || !question.trim() || length > MAX_QUESTION) return;
          void submit(async signal => {
            const outcome = localOutcome(question, scenario);
            await new Promise<void>((resolve, reject) => {
              const onAbort = () => {
                window.clearTimeout(timer);
                reject(signal.reason);
              };
              const timer = window.setTimeout(() => {
                signal.removeEventListener("abort", onAbort);
                resolve();
              }, outcome.delay);
              signal.addEventListener("abort", onAbort, { once: true });
            });
            if (outcome.error) {
              const [status, code, retryAfter] = outcome.error;
              throw new RequestError(
                alfredError(status, { error: { code, retryAfter } }, null)
              );
            }
            return outcome.reply;
          });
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
        <label htmlFor="local-alfred-scenario">Simulated scenario</label>
        <select
          id="local-alfred-scenario"
          disabled={pending}
          value={scenario}
          onChange={event => {
            const next = event.target.value;
            if (Object.hasOwn(scenarios, next))
              setScenario(next as keyof typeof scenarios);
          }}
        >
          {Object.entries(scenarios).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <label htmlFor="local-alfred-question">Your question</label>
        <textarea
          id="local-alfred-question"
          ref={field}
          rows={3}
          required
          value={question}
          onChange={event => setQuestion(event.target.value)}
          aria-describedby="local-alfred-count local-alfred-status"
          aria-invalid={length > MAX_QUESTION || undefined}
        />
        <p className="meta" id="local-alfred-count">
          {length} / {MAX_QUESTION} characters
        </p>
        <div className="actions">
          <button
            className="button"
            type="submit"
            disabled={pending || !question.trim() || length > MAX_QUESTION}
          >
            Ask Alfred
          </button>
          {pending && (
            <button
              className="quiet-button"
              type="button"
              onClick={() => {
                cancel();
                field.current?.focus();
              }}
            >
              Cancel request
            </button>
          )}
        </div>
        <p
          className="form-status"
          id="local-alfred-status"
          role="status"
          data-state={status.kind}
        >
          {status.message}
        </p>
        {status.kind === "error" && <AlfredAlternatives />}
      </form>
    </section>
  );
}
