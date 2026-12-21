import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";

import App from "@/App";
import { loadPage } from "@/pageLoader";
import { legacyDestination, normalizePath } from "@/routes";
import "@styles/theme.css";

function redirectLegacyLink() {
  const { pathname, search, hash } = window.location;
  const redirect = legacyDestination(pathname, search, hash);
  if (redirect) {
    window.location.replace(redirect);
    return true;
  }
  return false;
}

async function start() {
  if (redirectLegacyLink()) return;
  window.addEventListener("hashchange", redirectLegacyLink);

  const { pathname } = window.location;
  const root = document.getElementById("root");
  if (!root) return;
  const path = root.dataset.path ?? normalizePath(pathname);
  const Page = await loadPage(path);
  const app = (
    <StrictMode>
      <App Page={Page} path={path} />
    </StrictMode>
  );
  if (root.dataset.path) hydrateRoot(root, app);
  else createRoot(root).render(app);
}

void start();
