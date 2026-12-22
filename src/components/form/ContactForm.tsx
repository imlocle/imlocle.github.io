import { useState, type ReactNode } from "react";

import { RequestError } from "@utils/requests";
import { useSubmission } from "@utils/useSubmission";

const empty = { name: "", email: "", message: "" };

export type ContactDetails = typeof empty;

export default function ContactForm({
  deliver,
  notice,
  challenge,
  ready = true,
}: {
  deliver: (details: ContactDetails, signal: AbortSignal) => Promise<string>;
  notice: ReactNode;
  challenge?: ReactNode;
  ready?: boolean;
}) {
  const [values, setValues] = useState(empty);
  const { status, submit } = useSubmission();
  const pending = status.kind === "pending";

  return (
    <form
      className="message-form"
      method="post"
      aria-describedby="contact-service"
      onSubmit={event => {
        event.preventDefault();
        if (!ready) return;
        const details = {
          name: values.name.trim(),
          email: values.email.trim(),
          message: values.message.trim(),
        };
        void submit(async signal => {
          if (!details.name || !details.email || !details.message)
            throw new RequestError(
              "Please enter your name, email, and a message."
            );
          const message = await deliver(details, signal);
          if (!signal.aborted) {
            setValues(current => (current === values ? empty : current));
          }
          return message;
        });
      }}
    >
      <div id="contact-service">{notice}</div>
      <label htmlFor="name">Name</label>
      <input
        id="name"
        name="name"
        autoComplete="name"
        required
        maxLength={120}
        value={values.name}
        onChange={event => setValues({ ...values, name: event.target.value })}
      />
      <label htmlFor="email">Email</label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        maxLength={254}
        value={values.email}
        onChange={event => setValues({ ...values, email: event.target.value })}
      />
      <label htmlFor="message">Message</label>
      <textarea
        id="message"
        name="message"
        required
        maxLength={5000}
        rows={6}
        value={values.message}
        onChange={event =>
          setValues({ ...values, message: event.target.value })
        }
      />
      {challenge}
      <button
        className="button"
        type="submit"
        disabled={pending || !ready}
        aria-describedby="contact-status"
      >
        {pending ? "Sending…" : "Send message"}
      </button>
      <p
        id="contact-status"
        className="form-status"
        role="status"
        data-state={status.kind}
      >
        {status.message}
      </p>
    </form>
  );
}
