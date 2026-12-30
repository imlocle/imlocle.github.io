import { RequestError } from "@utils/requests";

export const ALFRED_TIMEOUT_MS = 20_000;
export const MAX_QUESTION = 500;
export const PAUSED =
  "AI responses are paused. The portfolio answers are available above.";
export const UNAVAILABLE =
  "AI responses are temporarily unavailable. You can still use the portfolio questions above.";
export const INVALID_QUESTION = "Enter a question of up to 500 characters.";
export const NETWORK_ERROR =
  "Alfred couldn't be reached. Check your connection and try again.";

export function questionSize(question: string) {
  return Array.from(question).length;
}

export interface AlfredReply {
  text: string;
  source: "generated" | "prewritten" | "unknown";
}

// undefined allows a new attempt, null blocks until this page is reopened.
export class AlfredRequestError extends RequestError {
  readonly retryAt?: number | null;

  constructor(message: string, retryAt?: number | null) {
    super(message);
    this.retryAt = retryAt;
  }
}

function retryTime(value: unknown, now: number) {
  if (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= 2_678_400
  )
    return now + value * 1000;
  return undefined;
}

export function alfredError(
  status: number,
  body: unknown,
  header: string | null,
  now = Date.now()
) {
  const detail =
    body && typeof body === "object" && "error" in body ? body.error : null;
  const error = detail && typeof detail === "object" ? detail : {};
  const code = "code" in error ? error.code : null;
  const retryAt =
    retryTime("retryAfter" in error ? error.retryAfter : null, now) ??
    retryTime(header && /^\d+$/.test(header) ? Number(header) : null, now);
  if (status === 403)
    return new AlfredRequestError(
      code === "VERIFICATION_FAILED"
        ? "Verification didn't go through. Complete a fresh check to try again."
        : "The service denied access to Alfred. You can still use the portfolio questions above."
    );
  if (status === 429) {
    if (code === "GLOBAL_MONTH_LIMIT") {
      const availability =
        retryAt === undefined
          ? ""
          : " Try again after " +
            new Intl.DateTimeFormat(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            }).format(retryAt) +
            " (local time).";
      return new AlfredRequestError(
        UNAVAILABLE + availability,
        retryAt ?? null
      );
    }
    const message =
      code === "VISITOR_MINUTE_LIMIT"
        ? "You've reached your short-term question limit."
        : code === "VISITOR_DAY_LIMIT"
          ? "You've reached your daily visitor question limit."
          : "Alfred is receiving too many requests right now.";
    const wait =
      retryAt === undefined
        ? " Please try again later."
        : " Try again after " +
          new Intl.DateTimeFormat(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
          }).format(retryAt) +
          " (local time).";
    return new AlfredRequestError(message + wait, retryAt);
  }
  if (status === 503 && code === "DISABLED")
    return new AlfredRequestError(PAUSED, null);
  if (status === 413)
    return new AlfredRequestError(
      "The request was too large. Try a shorter question."
    );
  if (status === 400) return new AlfredRequestError(INVALID_QUESTION);
  return new AlfredRequestError(UNAVAILABLE, retryAt);
}

export async function askAlfred(
  endpoint: string,
  question: string,
  turnstileToken: string,
  signal: AbortSignal
): Promise<AlfredReply> {
  if (!question.trim() || questionSize(question) > MAX_QUESTION)
    throw new AlfredRequestError(INVALID_QUESTION);
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    credentials: "omit",
    redirect: "error",
    cache: "no-store",
    body: JSON.stringify({ question, turnstileToken }),
    signal,
  });
  const body: unknown = await response.json().catch(() => null);
  signal.throwIfAborted();
  if (!response.ok)
    throw alfredError(
      response.status,
      body,
      response.headers.get("Retry-After")
    );
  if (
    !body ||
    typeof body !== "object" ||
    !("reply" in body) ||
    typeof body.reply !== "string" ||
    !body.reply.trim() ||
    body.reply.length > 8192
  ) {
    throw new AlfredRequestError(
      "Alfred returned an unreadable reply. You can try again."
    );
  }
  const source = "source" in body ? body.source : null;
  return {
    text: body.reply,
    source:
      source === "generated" || source === "prewritten" ? source : "unknown",
  };
}
