export const scenarios = {
  reply: "Normal reply",
  slow: "Slow reply",
  visitor: "Visitor rate limit",
  global: "Global daily limit",
  monthly: "Global monthly allowance exhausted",
  disabled: "Backend disabled",
  network: "Network failure",
  unexpected: "Unexpected response",
  unavailable: "Service unavailable",
  verification: "Verification failure",
  timeout: "Request timeout",
};

const failures = {
  visitor: [429, "VISITOR_MINUTE_LIMIT", 20],
  global: [429, "GLOBAL_DAY_LIMIT", 7200],
  monthly: [429, "GLOBAL_MONTH_LIMIT", 86400],
  disabled: [503, "DISABLED"],
  unavailable: [503, "UNAVAILABLE"],
  verification: [403, "VERIFICATION_FAILED"],
} as const;

const exampleReplies = [
  [
    /filesling/i,
    "Loc built FileSling to move files from a Mac to a Raspberry Pi or Android device.",
  ],
  [
    /neptune/i,
    "At Neptune, Loc led the TypeScript and Node.js mobile backend and used Python for separate APIs and a scheduled analytics export to S3.",
  ],
  [
    /ai server|ollama/i,
    "Loc repurposed a 2013 MacBook Pro running Ubuntu Server for CPU-based generation and embeddings with Ollama, and transcription with whisper.cpp.",
  ],
  [
    /alfred/i,
    "The live Alfred uses a Python Lambda, reviewed public records in S3 and Amazon Bedrock Nova Lite. Turnstile and DynamoDB help enforce usage limits.",
  ],
  [
    /mac ?cleaner/i,
    "MacCleaner is a Swift and SwiftUI macOS app. It analyzes storage and moves explicitly selected, validated cleanup candidates to Trash.",
  ],
  [
    /aws|pipeline/i,
    "Loc built serverless APIs and an analytics export at Neptune. At Envia he worked on invitation delivery using SQS, Step Functions and SES.",
  ],
  [
    /apex|racing|telemetry/i,
    "Apex experiments with feedback from racing sessions using FastAPI and local Ollama.",
  ],
  [
    /experience|aethra/i,
    "Loc is a software engineer and co-founder and CTO of Aethra Systems. His work includes backend services, cloud integrations and data pipelines.",
  ],
  [
    /education|study|history/i,
    "Loc earned a BA in History at UC Santa Cruz and studied abroad at Hanoi University.",
  ],
  [
    /contact/i,
    "You can reach Loc through the Contact page at imlocle.com/contact/.",
  ],
] as const;

export function localOutcome(
  question: string,
  scenario: keyof typeof scenarios
) {
  const delay =
    scenario === "timeout" ? 5000 : scenario === "slow" ? 2000 : 400;
  if (
    scenario === "visitor" ||
    scenario === "global" ||
    scenario === "monthly" ||
    scenario === "disabled" ||
    scenario === "unavailable" ||
    scenario === "verification"
  ) {
    return { delay, error: failures[scenario] } as const;
  }
  const reply =
    exampleReplies.find(([pattern]) => pattern.test(question))?.[1] ??
    "I don't have enough public information to answer that. Try asking about FileSling, Neptune or AI Server.";
  return { delay, reply } as const;
}
