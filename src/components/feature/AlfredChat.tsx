import { useEffect, useRef, useState } from "react";

import { VITE_API_URL } from "@config/config";
import { alfredEndpoint, postJson, RequestError } from "@utils/requests";
import { useSubmission } from "@utils/useSubmission";

export default function AlfredChat() {
  const [question, setQuestion] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const { status, submit, cancel } = useSubmission();
  const pending = status.kind === "pending";
  useEffect(() => field.current?.focus(), []);

  return (
    <form
      className="message-form"
      onSubmit={event => {
        event.preventDefault();
        if (!question.trim() || !VITE_API_URL) return;
        void submit(async signal => {
          const reply = await postJson(
            alfredEndpoint(VITE_API_URL),
            { question: question.trim() },
            signal
          );
          if (
            !("reply" in reply) ||
            typeof reply.reply !== "string" ||
            !reply.reply.trim()
          ) {
            throw new RequestError(
              "Alfred returned an unreadable reply. Please try again."
            );
          }
          return reply.reply;
        });
      }}
    >
      <label htmlFor="alfred-question">Your question</label>
      <textarea
        id="alfred-question"
        ref={field}
        value={question}
        onChange={event => setQuestion(event.target.value)}
        required
        maxLength={500}
        rows={3}
        aria-describedby="alfred-status"
      />
      <div className="actions">
        <button
          className="button"
          type="submit"
          disabled={pending || !question.trim()}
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
    </form>
  );
}
