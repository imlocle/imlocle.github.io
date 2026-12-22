import { useState } from "react";

import ContactForm from "@components/form/ContactForm";
import { RequestError } from "@utils/requests";

export default function LocalContactForm() {
  const [result, setResult] = useState("success");
  return (
    <ContactForm
      notice={
        <>
          <p>
            <strong>Local preview</strong>. This form does not send email or
            contact Web3Forms.
          </p>
          <label htmlFor="contact-preview-result">Preview result</label>
          <select
            id="contact-preview-result"
            value={result}
            onChange={event => setResult(event.target.value)}
          >
            <option value="success">Success</option>
            <option value="failure">Failure</option>
          </select>
        </>
      }
      deliver={async (_details, signal) => {
        await new Promise<void>(resolve => {
          const timer = window.setTimeout(resolve, 650);
          signal.addEventListener(
            "abort",
            () => {
              window.clearTimeout(timer);
              resolve();
            },
            { once: true }
          );
        });
        if (result === "failure")
          throw new RequestError(
            "Preview failure. Your message is still in the form."
          );
        return "Preview complete. No message was sent.";
      }}
    />
  );
}
