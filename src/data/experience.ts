import aethra from "@assets/Aethra-Avatar-Teal.png";
import envia from "@assets/envia-logo.jpeg";
import neptune from "@assets/neptune-logo.svg";
import rackspace from "@assets/rax-logo-2020.svg";
import method from "@assets/mds.png";
import exsilio from "@assets/exsilio-logo.jpeg";
import wayvia from "@assets/wayvia-logo.svg";

export const AETHRA_URL = "https://aethrasystems.com/";

interface Experience {
  id: string;
  name: string;
  title: string;
  dates: string;
  mark: string;
  summary: string;
  companyUrl?: string;
  story?: "envia" | "neptune";
}

export const experience: readonly Experience[] = [
  {
    id: "aethra",
    name: "Aethra Systems",
    title: "Co-founder and CTO",
    dates: "May 2026 to present",
    mark: aethra,
    summary:
      "I lead technical discovery and architecture, connect systems, and build tools for our team.",
    companyUrl: AETHRA_URL,
  },
  {
    id: "envia",
    name: "Envia",
    title: "Lead Software Engineer (contract)",
    dates: "Feb to May 2026",
    mark: envia,
    summary:
      "I worked on the account and notification services behind shared family calendars.",
    story: "envia",
  },
  {
    id: "neptune",
    name: "The Neptune App",
    title: "Founding engineer and backend lead",
    dates: "Nov 2024 to Jan 2026",
    mark: neptune,
    summary:
      "I led backend engineering for an iOS social video app that reached more than 12,000 users and built the AWS analytics pipeline behind its usage reporting.",
    story: "neptune",
  },
  {
    id: "rackspace",
    name: "Rackspace Technology",
    title: "Software Engineer, Cloud and Backend Systems",
    dates: "Feb 2021 to Nov 2024",
    mark: rackspace,
    summary:
      "I helped build cloud systems that collected and processed data from connected devices and scientific instruments.",
  },
  {
    id: "method",
    name: "Method Data Science",
    title: "Full Stack Engineer",
    dates: "Mar 2020 to Jan 2021",
    mark: method,
    summary:
      "I built data pipelines, prepared inputs for models, and worked on CRM imports.",
  },
  {
    id: "exsilio",
    name: "Exsilio Solutions",
    title: "Application Developer",
    dates: "Apr 2019 to Mar 2020",
    mark: exsilio,
    summary: "I worked on billing across multiple currencies in C# and .NET.",
  },
  {
    id: "wayvia",
    name: "Wayvia",
    title: "Software Developer",
    dates: "Jan 2017 to Apr 2019",
    mark: wayvia,
    summary:
      "I worked on distributed retail product data collection when the company was called PriceSpider.",
  },
];

export const experiencePath = "/experience/";
export const experienceAnchor = (id: string) => experiencePath + "#" + id;
