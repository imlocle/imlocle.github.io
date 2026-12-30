import { AETHRA_URL, experienceAnchor, experiencePath } from "@data/experience";
import { projectsPath } from "@data/projects";
import { storyPath } from "@data/stories";

export interface ReviewedAnswer {
  id: string;
  question: string;
  answer: string;
  links: readonly { label: string; href: string; external?: boolean }[];
}

// Review against the linked portfolio records when experience or projects change.
export const alfredAnswers: readonly ReviewedAnswer[] = [
  {
    id: "engineering",
    question: "What kind of engineer is Loc?",
    answer:
      "Loc is a software engineer focused on backend systems, cloud integrations and data pipelines. He led backend engineering at Neptune and leads technical discovery and architecture as co-founder and CTO of Aethra Systems.",
    links: [{ label: "Professional experience", href: experiencePath }],
  },
  {
    id: "neptune",
    question: "What did Loc build at Neptune?",
    answer:
      "Loc led the backend for Neptune's iOS social video app. He worked on its TypeScript and Node.js API and built a scheduled Python export so the team could query app usage in Athena.",
    links: [{ label: "Neptune case study", href: storyPath("neptune") }],
  },
  {
    id: "aws",
    question: "What has Loc built with AWS?",
    answer:
      "At Neptune, Loc worked with Lambda, API Gateway and DynamoDB on the mobile API and used S3, Glue and Athena for analytics. At Envia, he worked on invitation delivery using SQS, Step Functions and SES.",
    links: [
      { label: "Neptune case study", href: storyPath("neptune") },
      { label: "Envia case study", href: storyPath("envia") },
    ],
  },
  {
    id: "ai",
    question: "How has Loc implemented AI?",
    answer:
      "Loc built Alfred’s custom-question backend with Amazon Bedrock and reviewed portfolio material. He also repurposed a 2013 MacBook Pro to run local generation and embeddings with Ollama and transcription with whisper.cpp.",
    links: [
      { label: "How Alfred works", href: storyPath("alfred") },
      { label: "Local AI Server case study", href: storyPath("ai-server") },
    ],
  },
  {
    id: "backend",
    question: "What backend engineering has Loc done?",
    answer:
      "Loc worked on account and notification services for shared family calendars at Envia. At Rackspace, he helped build cloud systems that collected and processed data from connected devices and scientific instruments.",
    links: [
      { label: "Envia case study", href: storyPath("envia") },
      { label: "Rackspace experience", href: experienceAnchor("rackspace") },
    ],
  },
  {
    id: "aethra",
    question: "What is Aethra Systems?",
    answer:
      "Aethra Systems is where Loc serves as co-founder and CTO. His work includes technical discovery, designing how systems connect and building tools for the team.",
    links: [
      { label: "Loc's role at Aethra", href: experienceAnchor("aethra") },
      { label: "Aethra Systems website", href: AETHRA_URL, external: true },
    ],
  },
  {
    id: "projects",
    question: "What personal projects has Loc built?",
    answer:
      "FileSling transfers files from a Mac to a Raspberry Pi or Android device. MacCleaner helps people inspect Mac storage and review what to move to Trash. You can explore both projects and their design decisions in the portfolio.",
    links: [
      { label: "FileSling case study", href: storyPath("filesling") },
      { label: "MacCleaner case study", href: storyPath("maccleaner") },
      { label: "All projects", href: projectsPath },
    ],
  },
  {
    id: "contact",
    question: "How can I contact Loc?",
    answer:
      "Use the Contact page to send Loc a message or find his public LinkedIn and GitHub profiles.",
    links: [{ label: "Contact Loc", href: "/contact/" }],
  },
];

function normalizeQuestion(question: string) {
  return question
    .trim()
    .replace(/\?$/, "")
    .trimEnd()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function findReviewedAnswer(question: string) {
  const normalized = normalizeQuestion(question);
  return alfredAnswers.find(
    answer => normalizeQuestion(answer.question) === normalized
  );
}
