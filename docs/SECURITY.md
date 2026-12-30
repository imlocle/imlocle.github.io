# Security and privacy

The portfolio delivers public static files. Browser checks provide immediate feedback. The respective services enforce verification and decide whether to accept a request.

| Boundary             | Data and controls                                                                                                                                                |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Alfred API           | The current question and a fresh Turnstile token. The backend controls verification, admission, quotas, and inference.                                           |
| Cloudflare Turnstile | A widget request begins only after a visitor submits a valid custom question in an enabled build. The site key and widget action are public.                     |
| Web3Forms            | A configured Contact form sends name, email, message, form identifier, and optional hCaptcha response. The UI explains the data transfer.                        |
| hCaptcha             | Optional Contact verification. Pair the public site key with enforcement in the Web3Forms provider settings.                                                     |
| Medium               | The importer fetches the feed and attempts to cache covers. Visitors load the saved content and local assets.                                                    |
| Outbound links       | [ExternalLink](../src/components/page/ExternalLink.tsx) opens a separate tab with `noopener noreferrer`. Referral tags identify fixed site and placement labels. |

Treat every frontend environment value prefixed with `VITE_` as public, including values supplied from Actions Secrets. Keep AWS credentials, Turnstile secret keys, provider administration credentials, and backend-only configuration outside the frontend. Review public assets and generated HTML when changing settings.

Web3Forms applies its own spam checks. Configure hCaptcha enforcement with the provider and choose the public widget key for the form and plan. [Web3Forms spam protection](https://docs.web3forms.com/getting-started/customizations/spam-protection)

React escapes content rendered as text, including Alfred replies. The request adapter checks response shape and presents fixed visitor-safe error messages. Contact and Alfred use browser form checks and bounded requests. Keep provider responses untrusted. Alfred conversations and tokens stay in page memory, and the site does not add them to browser storage, referral tags, or analytics. Provider-side logging and retention require separate review.

[Vite](../vite.config.ts) injects a baseline meta Content Security Policy, and [prerendering](../scripts/prerender.mjs) expands the allowed sources for enabled Alfred and configured hCaptcha only on their respective pages. The policy permits Web3Forms connections at baseline and disallows native form actions. Verify the generated policy alongside integration changes. Server-side headers and embedding restrictions require host-level support.

Use `ExternalLink` for public destinations. Set `attribution={false}` for URLs that should stay exact. Preserve signed URLs, service endpoints, sign-in links and assets outside referral tagging. Keep personal data out of attribution values. Tags can help a destination identify the referral source. They do not count clicks in this repository.

Review npm and Actions updates through [Dependabot](../.github/dependabot.yml), configured monthly for `dev`. Inspect lockfile and workflow changes, run [validation](TESTING.md), and review changes to deployment permissions or provider settings before release. Report suspected credential disclosure privately through an approved maintainer channel.
