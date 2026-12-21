import { useState } from "react";

import { VITE_WEB3FORMS_ACCESS_KEY } from "@config/config";
import { WEB3FORMS_API_URL } from "@utils/constants";
import { postJson, RequestError } from "@utils/requests";
import { useSubmission } from "@utils/useSubmission";

const empty = { name: "", email: "", message: "" };

export default function ContactForm() {
  const [values, setValues] = useState(empty);
  const { status, submit } = useSubmission();
  const pending = status.kind === "pending";

  if (!VITE_WEB3FORMS_ACCESS_KEY)
    return (
      <p>
        The contact form is unavailable here. You can send me a note on
        LinkedIn.
      </p>
    );

  return (
    <form
      className="message-form"
      aria-describedby="contact-service"
      onSubmit={event => {
        event.preventDefault();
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
          const response = await postJson(
            WEB3FORMS_API_URL,
            {
              ...details,
              access_key: VITE_WEB3FORMS_ACCESS_KEY,
              subject: "A note from imlocle.com",
            },
            signal
          );
          if (!("success" in response) || response.success !== true) {
            throw new RequestError(
              "The service didn’t accept your note. Please try again or find me on LinkedIn."
            );
          }
          setValues(current => (current === values ? empty : current));
          return "Your note was sent.";
        });
      }}
    >
      <p id="contact-service">
        This form sends your name, email, and message through Web3Forms.
      </p>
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
      <button
        className="button"
        type="submit"
        disabled={pending}
        aria-describedby="contact-status"
      >
        Send note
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
