import { lazy, Suspense } from "react";

import Web3FormsContact from "@components/form/Web3FormsContact";
import ExternalLink from "@components/page/ExternalLink";
import { Arrow, PageTitle } from "@components/page/Portfolio";
import {
  isLocalContactHost,
  VITE_WEB3FORMS_ACCESS_KEY,
  VITE_WEB3FORMS_HCAPTCHA_SITE_KEY,
} from "@config/config";
import { GITHUB_LINK, LINKEDIN_LINK } from "@utils/constants";

const LocalContactForm =
  import.meta.env.CONTACT_DEV_SERVER && import.meta.env.DEV
    ? lazy(() => import("@components/form/LocalContactForm"))
    : undefined;

export default function Contact() {
  const localPreview =
    LocalContactForm &&
    typeof window !== "undefined" &&
    isLocalContactHost(window.location.hostname);

  return (
    <>
      <PageTitle
        label="Contact"
        intro="I’d like to hear what you’re working on or what brought you here. Reach out about engineering roles, open-source collaboration, or just to say hello."
      >
        Send me a note
      </PageTitle>
      <div className="contact">
        <section
          className="contact-intro"
          aria-labelledby="contact-links-title"
        >
          <h2 id="contact-links-title">Find me online</h2>
          <div className="contact-links">
            <ExternalLink
              className="action"
              href={LINKEDIN_LINK}
              attribution="contact_social"
            >
              LinkedIn <Arrow external />
            </ExternalLink>
            <ExternalLink
              className="action"
              href={GITHUB_LINK}
              attribution="contact_social"
            >
              GitHub <Arrow external />
            </ExternalLink>
          </div>
          <div className="contact-consulting">
            <p>
              For business consulting inquiries, I work through Aethra Systems.
            </p>
            <a className="action" href="/consulting/">
              Aethra Systems <Arrow />
            </a>
          </div>
        </section>
        <section
          className="contact-panel"
          aria-labelledby="contact-panel-title"
        >
          <h2 id="contact-panel-title">Get in touch</h2>
          {localPreview && LocalContactForm ? (
            <Suspense
              fallback={<p role="status">Loading the local form preview…</p>}
            >
              <LocalContactForm />
            </Suspense>
          ) : VITE_WEB3FORMS_ACCESS_KEY ? (
            <Web3FormsContact
              accessKey={VITE_WEB3FORMS_ACCESS_KEY}
              siteKey={VITE_WEB3FORMS_HCAPTCHA_SITE_KEY}
            />
          ) : (
            <p>
              The contact form is currently unavailable.{" "}
              <ExternalLink
                href={LINKEDIN_LINK}
                attribution="contact_alternatives"
              >
                Send me a message on LinkedIn
              </ExternalLink>{" "}
              or{" "}
              <ExternalLink
                href={GITHUB_LINK}
                attribution="contact_alternatives"
              >
                find me on GitHub
              </ExternalLink>
              .
            </p>
          )}
          {VITE_WEB3FORMS_ACCESS_KEY && (
            <noscript>
              To send a note without JavaScript, use the LinkedIn link.
            </noscript>
          )}
        </section>
      </div>
    </>
  );
}
