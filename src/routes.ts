import { experiencePath } from "@data/experience";
import { projectsPath } from "@data/projects";
import { stories, storyPath } from "@data/stories";

export const navigation = [
  { path: experiencePath, label: "Experience" },
  { path: projectsPath, label: "Personal projects" },
  { path: "/writing/", label: "Writing" },
  { path: "/about/", label: "About" },
  { path: "/contact/", label: "Contact" },
] as const;

export const canonicalPages = [
  {
    path: "/",
    title: "Loc Le",
    schemaType: "ProfilePage",
    description:
      "I'm Loc Le, a software engineer and co-founder and CTO of Aethra Systems. I build backend systems, data tools, and apps in my own time.",
  },
  {
    path: experiencePath,
    title: "Experience",
    description:
      "My professional timeline, from retail data collection to backend engineering and systems integration.",
  },
  {
    path: projectsPath,
    title: "Personal Projects",
    description:
      "Tools I've built in my own time, including AI Server, Alfred, FileSling, and MacCleaner.",
  },
  {
    path: "/writing/",
    title: "Writing",
    description:
      "My writing on education, learning, and what working on production software teaches me.",
  },
  {
    path: "/about/",
    title: "About",
    description:
      "Before software, I studied history, contributed to a book about work in Vietnam, and taught English in Japan.",
  },
  {
    path: "/contact/",
    title: "Contact",
    description: "Send a note to Loc Le.",
  },
  {
    path: "/consulting/",
    title: "Consulting",
    description: "Find my consulting work through Aethra Systems.",
  },
  ...stories.map(story => ({
    path: storyPath(story.id),
    title: story.title + " | " + story.name,
    schemaType: "Article",
    description: story.description ?? story.intro,
    social: story.social,
  })),
];

export const workDirectory = {
  path: "/work/",
  title: "Work directory",
  description: "Find my professional experience and personal projects.",
};

export const notFound = {
  path: "/404.html",
  title: "Page not found",
  description: "Find your way back to Loc Le's website.",
};

const legacyStoryIds = [
  "envia",
  "neptune",
  "filesling",
  "alfred",
  "code-intelligence",
] as const;
const oldStoryLinks = Object.fromEntries(
  legacyStoryIds.map(id => ["/work/case-study/" + id + "/", storyPath(id)])
);
const oldAlfredPath = "/work/technical/alfred/";
export const legacyPaths: Record<string, string> = {
  ...oldStoryLinks,
  [oldAlfredPath]: storyPath("alfred"),
};

export const normalizePath = (path: string) =>
  path === notFound.path ? path : path.replace(/\/+$/, "") + "/";

export function legacyDestination(path: string, search: string, hash: string) {
  const current = normalizePath(path);
  const legacyPage = legacyPaths[current];
  if (legacyPage) return legacyPage + search + hash;
  if (current !== "/" && current !== workDirectory.path) return;

  if (current === "/" && hash === "#/") return "/" + search;

  // HashRouter links can carry their own query and a second fragment.
  const match = /^#(\/?[^?#]+)(\?[^#]*)?(#.*)?$/.exec(hash);
  if (!match || match[1].startsWith("//")) {
    if (
      current === "/" &&
      !hash &&
      new URLSearchParams(search).get("chat") === "true"
    ) {
      return storyPath("alfred") + search + "#ask-alfred";
    }
    return;
  }
  const [, rawPath, hashQuery, anchor] = match;
  let fragment = anchor || "";
  const route = normalizePath(
    rawPath.startsWith("/") ? rawPath : "/" + rawPath
  );
  const previousPage = [
    "/work/",
    "/writing/",
    "/consulting/",
    "/about/",
    "/contact/",
  ].includes(route);
  let destination = legacyPaths[route] ?? (previousPage ? route : undefined);
  if (route === "/work/client/" || route === "/work/technical/") {
    const parent = route === "/work/client/" ? experiencePath : projectsPath;
    const story = stories.find(
      item => item.parentPath === parent && "#" + item.id === anchor
    );
    if (story) {
      destination = storyPath(story.id);
      fragment = "";
    }
  }
  if (!destination) return;
  const query =
    search && hashQuery
      ? search + "&" + hashQuery.slice(1)
      : search || hashQuery || "";
  return destination + query + fragment;
}
