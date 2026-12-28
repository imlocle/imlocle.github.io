import { RequestError } from "@utils/requests";

export const ALFRED_TIMEOUT_MS = 20_000;
export const MAX_QUESTION = 500;
export const EXAMPLE_QUESTIONS = [
  "What has Loc built with AWS?",
  "How does Loc's AI server work?",
  "What did Loc build at Neptune?",
  "Tell me about FileSling.",
  "How was Alfred built?",
];

export const PAUSED =
  "The live demo is paused. You can still read how I built Alfred.";
export const UNAVAILABLE =
  "Alfred is unavailable right now. You can still read the project stories.";
const DAILY =
  "Alfred has reached his daily question limit. You can still explore my experience, browse my projects or contact me directly.";

export function questionSize(question: string) {
  return Array.from(question).length;
}

function retryMessage(seconds: unknown) {
  if (
    typeof seconds !== "number" ||
    !Number.isInteger(seconds) ||
    seconds < 1 ||
    seconds > 2_678_400
  )
    return "";
  if (seconds <= 60) return ` Try again in about ${seconds} seconds.`;
  const unit = seconds <= 3600 ? "minute" : seconds <= 86400 ? "hour" : "day";
  const span = { minute: 60, hour: 3600, day: 86400 }[unit];
  const count = Math.ceil(seconds / span);
  return ` Try again in about ${count} ${unit}${count === 1 ? "" : "s"}.`;
}

export function alfredError(
  status: number,
  body: unknown,
  header: string | null
) {
  const detail =
    body && typeof body === "object" && "error" in body ? body.error : null;
  const error = detail && typeof detail === "object" ? detail : {};
  const code = "code" in error ? error.code : null;
  const retry = retryMessage(
    "retryAfter" in error
      ? error.retryAfter
      : header && /^\d+$/.test(header)
        ? Number(header)
        : null
  );
  if (status === 403)
    return "Verification didn't go through. Complete a fresh check to try again.";
  if (status === 429) {
    switch (code) {
      case "VISITOR_MINUTE_LIMIT":
        return "You've reached your short-term question limit." + retry;
      case "VISITOR_DAY_LIMIT":
        return "You've reached your daily visitor question limit." + retry;
      case "GLOBAL_HOUR_LIMIT":
        return "Alfred has reached his shared hourly question limit." + retry;
      case "GLOBAL_DAY_LIMIT":
        return DAILY + retry;
      case "GLOBAL_MONTH_LIMIT":
        return "Alfred has reached his shared monthly question limit." + retry;
      default:
        return "Alfred is receiving too many requests right now." + retry;
    }
  }
  if (status === 503 && code === "DISABLED") return PAUSED;
  if (status === 400 || status === 413)
    return "Enter a question of up to 500 characters.";
  return UNAVAILABLE;
}

export async function askAlfred(
  endpoint: string,
  question: string,
  turnstileToken: string,
  signal: AbortSignal
) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    credentials: "omit",
    redirect: "error",
    body: JSON.stringify({ question, turnstileToken }),
    signal,
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok)
    throw new RequestError(
      alfredError(response.status, body, response.headers.get("Retry-After"))
    );
  if (
    !body ||
    typeof body !== "object" ||
    !("reply" in body) ||
    typeof body.reply !== "string" ||
    !body.reply.trim() ||
    body.reply.length > 8192
  ) {
    throw new RequestError(UNAVAILABLE);
  }
  return body.reply;
}
