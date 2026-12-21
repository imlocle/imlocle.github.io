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
  story?: "filesling" | "alfred" | "code-intelligence";
  sources?: readonly SourceLink[];
}

export const projects: readonly Project[] = [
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
    summary: "Ask a chatbot about the projects on this site.",
    category: "Portfolio chatbot",
    story: "alfred",
  },
  {
    id: "maccleaner",
    name: "MacCleaner",
    summary: "Review what is taking up disk space before removing anything.",
    category: "SwiftUI prototype",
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

export const projectsPath = "/projects/";
export const projectAnchor = (id: string) => projectsPath + "#" + id;
export const projectMark = (id: string) => "/projects/marks/" + id + ".svg";
export const sourceUrl = (slug: string) => GITHUB_LINK + "/" + slug;
export type { Project };
