import { useState } from "react";

import ContactCaptcha from "@components/form/ContactCaptcha";
import ContactForm from "@components/form/ContactForm";
import { WEB3FORMS_API_URL } from "@utils/constants";
import { postJson, RequestError } from "@utils/requests";

export default function Web3FormsContact({
  accessKey,
  siteKey,
}: {
  accessKey: string;
  siteKey?: string;
}) {
  const [token, setToken] = useState("");
  const [reset, setReset] = useState(0);

  return (
    <ContactForm
      notice={
        <p>
          This form sends your name, email, and message through Web3Forms.
          {siteKey && " hCaptcha checks that you’re human."}
        </p>
      }
      ready={!siteKey || Boolean(token)}
      challenge={
        siteKey && (
          <ContactCaptcha
            siteKey={siteKey}
            onToken={setToken}
            reset={reset}
            verified={Boolean(token)}
          />
        )
      }
      deliver={async (details, signal) => {
        const verification = token;
        setToken("");
        try {
          if (siteKey && !verification)
            throw new RequestError("Please complete verification.");
          const response = await postJson(
            WEB3FORMS_API_URL,
            {
              ...details,
              access_key: accessKey,
              subject: "A note from imlocle.com",
              ...(siteKey && { "h-captcha-response": verification }),
            },
            signal
          );
          if (!("success" in response) || response.success !== true) {
            throw new RequestError(
              "The service didn’t accept your note. Please try again or find me on LinkedIn."
            );
          }
          return "Your note was sent.";
        } finally {
          if (siteKey) setReset(count => count + 1);
        }
      }}
    />
  );
}
