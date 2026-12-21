export const REQUEST_TIMEOUT_MS = 15_000;

export class RequestError extends Error {}

export function alfredEndpoint(base: string) {
  const endpoint = base.trim().replace(/\/+$/, "");
  if (/\/v1\/ask$/.test(endpoint)) return endpoint;
  if (/\/v1$/.test(endpoint)) return endpoint + "/ask";
  return endpoint + "/v1/ask";
}

export async function postJson(
  url: string,
  payload: object,
  signal: AbortSignal
) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payload),
    signal,
    credentials: "omit",
  });
  if (response.status === 429) {
    throw new RequestError(
      "The service has reached its limit. Please try again later."
    );
  }
  if (!response.ok) {
    throw new RequestError(
      "The service couldn’t complete the request. Please try again."
    );
  }
  const data: unknown = await response.json();
  if (!data || typeof data !== "object") {
    throw new RequestError(
      "The service returned an unreadable reply. Please try again."
    );
  }
  return data;
}
