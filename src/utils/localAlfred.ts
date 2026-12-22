export const scenarios = {
  reply: "Normal reply",
  slow: "Slow reply",
  visitor: "Visitor rate limit",
  global: "Global rate limit",
  unavailable: "Service unavailable",
  verification: "Verification failure",
  timeout: "Request timeout",
};

const failures = {
  visitor: [429, "VISITOR_MINUTE_LIMIT", 20],
  global: [429, "GLOBAL_DAY_LIMIT", 7200],
  unavailable: [503, "UNAVAILABLE"],
  verification: [403, "VERIFICATION_FAILED"],
} as const;

const exampleReplies = [
  [
    /filesling/i,
    "Loc built FileSling to move files from a Mac to a Raspberry Pi or Android device.",
  ],
  [
    /neptune|pipeline/i,
    "At Neptune, Loc led backend work and built a pipeline that exported DynamoDB events as Parquet for analytics in Athena.",
  ],
  [
    /apex|racing|telemetry/i,
    "Apex experiments with feedback from racing sessions. GT7 Telemetry captures UDP packets for later analysis.",
  ],
  [
    /experience|work|aethra|aws/i,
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
    scenario === "unavailable" ||
    scenario === "verification"
  ) {
    return { delay, error: failures[scenario] } as const;
  }
  const reply =
    exampleReplies.find(([pattern]) => pattern.test(question))?.[1] ??
    "Loc builds backend systems, data tools and personal projects. Try asking about FileSling, Neptune or racing telemetry.";
  return { delay, reply } as const;
}
