# Testing

Build before testing. To run a service-free baseline, clear the Contact access key for the build and explicitly pause Alfred.

```sh
npm run lint:check
npm run format:check
VITE_ALFRED_ENABLED=false VITE_WEB3FORMS_ACCESS_KEY= npm run build
npm run test:site
npm run test:alfred
node scripts/check-case-study-browser.mjs
```

| Check                                                          | Coverage and limits                                                                                                                                                                                                     |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Site assertions](../scripts/check-site.mjs)                   | Generated routes, metadata, story and parent relationships, legacy URLs, referral utilities, local Writing art, Contact markup and alternatives, and case studies. Checks output files and utility behavior.            |
| [Alfred assertions](../scripts/check-alfred.mjs)               | Build gates, approved links and static answers, request payload and parsing with mocked fetch, 403 and 413 mappings, retry policy, and development fixture exclusion. Runs from compiled output.                        |
| [Local Chrome script](../scripts/check-case-study-browser.mjs) | Loopback preview at 375, 768, 1024, and 1440px; layout bounds, reduced motion, native keyboard controls, and no-script behavior. The enabled fixture adds custom forms, cancellation, timeout, and retry gates.         |
| Contact development fixture                                    | Manually checks the form with controlled success and failure outcomes. Site assertions inspect production and fallback markup. The suite does not submit a real message or validate provider-side hCaptcha enforcement. |

The browser script defaults to Google Chrome on macOS. Set `CHROME_PATH` to a compatible Chrome or Chromium binary if needed. Set `CASE_STUDY_SCREENSHOTS` to an output directory for screenshots. The script blocks external resolution and verifies that browser requests stay local.

## Custom Alfred fixture

```sh
VITE_ALFRED_ENABLED=true VITE_ALFRED_MOCK=true \
  VITE_API_URL=https://mock.example VITE_TURNSTILE_SITE_KEY=synthetic_site_key_001 \
  VITE_WEB3FORMS_ACCESS_KEY= npm run build
npm run test:alfred
node scripts/check-case-study-browser.mjs
VITE_ALFRED_ENABLED=false VITE_WEB3FORMS_ACCESS_KEY= npm run build
```

The script requires the reserved fixture endpoint for enabled checks and supplies local verification and API stubs. It exercises exact reviewed matches with zero API or widget calls, nonmatches, Stop waiting with focus restoration, invalid input, successful answers and HTML-looking reply text, duplicate submissions, cancellation, timeouts, network and service failures, verification recovery, malformed responses, visitor cooldown, monthly limits with and without retry timing, and server-disabled responses. An enabled fixture bundle is for local use only.

## Manual regression pass

- Open and refresh affected direct URLs. Check navigation, legacy links, story return links, and the 404 page on a static file server.
- Check keyboard focus from the skip link through navigation and page content. Exercise mobile drawer dismissal and focus restoration, case study controls, disclosures, form updates, and reduced motion.
- Check phone, tablet, laptop, and wide layouts with long text. Check zoom and wrapping. Inspect meaningful image labels and new-tab links.
- Check locally using the Contact and Alfred fixtures. Confirm reviewed questions still work when inference and scripting are disabled.
- Review generated metadata, CSP, image paths, sitemap entries, and sensitive information before release.

Local checks cover Chromium automation and generated files. They leave assistive technology, other browsers, GitHub Pages publishing, DNS, and real provider behavior to separate verification.
