import { GITHUB_LINK } from "@utils/constants";

interface SourceLink {
  slug: string;
  label?: string;
}

interface Project {
  id: string;
  name: string;
  summary: string;
  category?: string;
  story?:
    | "ai-server"
    | "filesling"
    | "alfred"
    | "maccleaner"
    | "code-intelligence";
  sources?: readonly SourceLink[];
}

export const projects: readonly Project[] = [
  {
    id: "ai-server",
    name: "AI Server",
    summary:
      "A 2013 MacBook Pro repurposed into a self-hosted Ubuntu server for local AI inference, transcription, embeddings, and web extraction.",
    category: "Self-hosted AI infrastructure",
    story: "ai-server",
    sources: [{ slug: "ai-server" }],
  },
  {
    id: "filesling",
    name: "FileSling",
    summary: "Move files from a Mac to a Raspberry Pi or Android device.",
    category: "Desktop app",
    story: "filesling",
    sources: [{ slug: "filesling" }],
  },
  {
    id: "alfred",
    name: "Alfred",
    summary:
      "A portfolio assistant built with Amazon Bedrock and AWS serverless infrastructure, with controls for AI usage, reliability, and operating costs.",
    category: "Applied AI and cloud engineering",
    story: "alfred",
    sources: [{ slug: "alfred-ai-assistant" }],
  },
  {
    id: "maccleaner",
    name: "MacCleaner",
    summary:
      "A native macOS app for exploring disk usage, reviewing developer caches, and deciding which eligible files to move to Trash.",
    category: "Native macOS application",
    story: "maccleaner",
    sources: [{ slug: "mac-cleaner" }],
  },
  {
    id: "ecfr-analyzer",
    name: "eCFR Regulation Analyzer",
    summary: "Compare regulatory text and amendment history across agencies.",
    sources: [{ slug: "ecfr-regulation-analyzer" }],
  },
  {
    id: "code-intelligence",
    name: "Code Intelligence",
    summary: "Retrieve relevant source context for questions about a codebase.",
    category: "Command-line experiment",
    story: "code-intelligence",
    sources: [{ slug: "code-intelligence-platform" }],
  },
  {
    id: "self-growth",
    name: "Self-Growth",
    summary:
      "A habit tracking prototype with React Native, Expo, Cognito, Lambda, and DynamoDB.",
    sources: [
      { slug: "self-growth-client", label: "Client source on GitHub" },
      { slug: "self-growth-backend", label: "Backend source on GitHub" },
    ],
  },
  {
    id: "apex",
    name: "Apex AI Race Engineer",
    summary:
      "Experiment with racing session feedback using FastAPI and local Ollama.",
    sources: [{ slug: "apex-ai-race-engineer" }],
  },
  {
    id: "gt7-telemetry",
    name: "GT7 Telemetry",
    summary: "Capture UDP telemetry packets for analysis.",
    sources: [{ slug: "gt7-telemetry-parser" }],
  },
  {
    id: "stock-tracker",
    name: "Stock Tracker",
    summary:
      "Explore market data with FastAPI, Next.js, Alpha Vantage, and sample data.",
    sources: [{ slug: "stock-tracker" }],
  },
  {
    id: "grooveforge",
    name: "GrooveForge",
    summary: "Generate drum and melody patterns as MIDI with Python and Click.",
    sources: [{ slug: "groove-forge" }],
  },
  {
    id: "book-manager",
    name: "Book Manager CLI",
    summary: "Search a local book collection using Python and SQLite.",
    sources: [{ slug: "book-manager-cli" }],
  },
  {
    id: "my-collection",
    name: "My Collection",
    summary: "Keep a personal inventory of purchased items.",
    sources: [{ slug: "personal-inventory-manager" }],
  },
];

const featuredProjectIds = ["ai-server", "alfred", "filesling", "maccleaner"];

export const featuredProjects = featuredProjectIds.map(id => {
  const project = projects.find(item => item.id === id);
  if (!project) throw new Error("Missing featured project: " + id);
  return project;
});

export const remainingProjects = projects.filter(
  project => !featuredProjectIds.includes(project.id)
);

export const projectsPath = "/projects/";
export const projectAnchor = (id: string) => projectsPath + "#" + id;
export const projectMark = (id: string) => "/projects/marks/" + id + ".svg";
export const sourceUrl = (slug: string) => GITHUB_LINK + "/" + slug;
export type { Project };
