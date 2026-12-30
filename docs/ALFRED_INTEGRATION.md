# Alfred integration

Alfred helps visitors navigate Loc's experience and projects. Home and Projects link to the assistant on the [Alfred story](../src/pages/Story.tsx). In static-only mode, the story presents the eight reviewed questions without a custom input or service-status notice. In hybrid mode, the same questions appear with response attribution alongside the custom form.

```mermaid
flowchart LR
  Visitor --> Story["Alfred story"]
  Story --> Reviewed["Prerendered questions and answers"]
  Story --> Form["Custom form when enabled"]
  Form --> Reviewed
  Form --> Turnstile["Cloudflare Turnstile"]
  Form --> Gateway["Alfred API Gateway"]
  Gateway --> Backend["Separate Alfred backend"]
```

[AlfredAnswers](../src/components/feature/AlfredAnswers.tsx) uses native disclosures with copy and curated links from [alfredAnswers.ts](../src/data/alfredAnswers.ts). These interactions need no JavaScript and trigger no AWS or Turnstile requests. With scripting disabled, the custom form is hidden and the enabled story provides a JavaScript requirement notice.

## Custom question flow

[AlfredChat](../src/components/feature/AlfredChat.tsx) validates nonblank input of up to 500 Unicode code points. The form checks the existing reviewed questions before starting verification. It ignores casing, surrounding or repeated whitespace, and one optional trailing question mark. An exact match shows a prepared portfolio answer with its original links, even during a live cooldown. It uses no Turnstile, API request, or inference allowance. Verification loads on valid nonmatching submissions. After verification the visitor explicitly sends the question. [The adapter](../src/utils/alfredApi.ts) submits JSON `{ question, turnstileToken }` to `POST /v1/ask` without credentials or redirects. It checks the HTTP status and verifies the shape and length of the reply.

```mermaid
sequenceDiagram
    actor Visitor
    participant UI as Alfred form
    participant Widget as Turnstile
    participant API as Alfred backend
    Visitor->>UI: Enter a question and request verification
    alt Exact reviewed match
        UI-->>Visitor: Prepared portfolio answer and links
    else Custom question
        UI->>Widget: Load widget with action alfred_ask
        Widget-->>UI: Single-use token
        Visitor->>UI: Send question
        UI->>API: POST /v1/ask with question and token
        API-->>UI: Reply and source, or an error
        UI-->>Visitor: Announce answer or recovery message
    end
```

The [backend repository](https://github.com/imlocle/alfred-ai-assistant) owns the HTTP contract in its `docs/api-contract.md`. The contract file was verified in the backend working tree. Until it is published, verify the matching backend checkout when reviewing a contract change. The backend verifies the production origin, hostname and `alfred_ask` action, and owns admission, quotas, and inference. Health indicates Lambda reachability. The frontend does not use it as an inference availability check.

| Result                                                                                                 | Frontend behavior                                                                                                                    |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `source: "generated"`                                                                                  | Show “AI-generated answer” for model output, including eligible cached output.                                                       |
| `source: "prewritten"`                                                                                 | Label the backend's prepared answer separately from the reviewed static answers.                                                     |
| Absent or unrecognized source                                                                          | Use a neutral Alfred answer label.                                                                                                   |
| Visitor short-term or daily limit                                                                      | Show a visitor-specific message and gate sends for a valid supplied delay.                                                           |
| Shared or generic throttle                                                                             | Show plain-language throttling. For monthly exhaustion show temporary unavailability and the estimated local retry time if supplied. |
| Monthly limit without timing, or server disabled                                                       | Block custom sends for the current page visit. Reviewed answers remain usable.                                                       |
| Invalid input, verification failure, network failure, timeout, unavailable service, or malformed reply | Show a contextual recovery message and keep reviewed answers and portfolio links available.                                          |

Only a 403 with `VERIFICATION_FAILED` shows verification retry guidance. Other readable 403 responses show a generic access message. HTTP 413 shows an oversized request message.

Retry timing prefers integer `error.retryAfter` seconds, with numeric `Retry-After` as fallback. Delays outside the adapter's accepted range are ignored. The client does not guess a reset date or automatically retry. An elapsed timer makes manual verification available again. The backend still decides admission.

Tokens are held in memory, used once per send, and dropped on expiry, failure, or page exit. The browser prevents overlapping requests and times out after 20 seconds. **Stop waiting** aborts the browser request and restores focus. Work already admitted by the backend can finish and any associated reservation may remain in effect. Drafts and displayed replies stay in component state. Requests send only the current question, and reply text is rendered without interpreting HTML.

## Configuration and testing

The production gate in [config/alfred.ts](../src/config/alfred.ts) requires exact `VITE_ALFRED_ENABLED=true`, an accepted HTTPS endpoint, and a production-shaped public Turnstile key. Invalid enabled configuration fails prerendering. [LocalAlfred](../src/components/feature/LocalAlfred.tsx) is a labeled development fixture with controlled delays and outcomes. Production builds exclude it.

Use [Testing](TESTING.md) for local custom-form integration fixtures and [Deployment](DEPLOYMENT.md#alfred-activation-and-pause) for authorized activation and rollback. Keep the frontend and backend independently deployable and review the contract before changing either side.
