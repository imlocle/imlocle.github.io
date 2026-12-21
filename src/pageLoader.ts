import type { ComponentType } from "react";
import { createElement } from "react";

import { experiencePath } from "@data/experience";
import { projectsPath } from "@data/projects";
import { stories, storyPath } from "@data/stories";
import Home from "@pages/Home";

const pages: Record<string, () => Promise<{ default: ComponentType }>> = {
  [experiencePath]: () => import("@pages/Experience"),
  [projectsPath]: () => import("@pages/Projects"),
  "/writing/": () => import("@pages/Writing"),
  "/about/": () => import("@pages/About"),
  "/contact/": () => import("@pages/Contact"),
  "/consulting/": () => import("@pages/Consulting"),
  "/work/": () => import("@pages/Work"),
  "/404.html": () => import("@pages/NotFound"),
};

export async function loadPage(path: string): Promise<ComponentType> {
  if (path === "/") return Home;
  const story = stories.find(item => storyPath(item.id) === path);
  if (story) {
    const { default: StoryPage } = await import("@pages/Story");
    return function LoadedStory() {
      return createElement(StoryPage, { story });
    };
  }
  return (await (pages[path] ?? pages["/404.html"])()).default;
}
