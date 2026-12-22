import { type ComponentType, useEffect, useRef } from "react";

import Navbar from "@components/bar/Navbar";
import Footer from "@components/page/Footer";
import { useScrollReveal } from "@utils/useScrollReveal";

function openMacCleaner() {
  let id: string;
  try {
    id = decodeURIComponent(window.location.hash.slice(1));
  } catch {
    return;
  }
  if (id !== "maccleaner") return;
  const target = document.getElementById(id);
  const details = target?.querySelector("details");
  if (!target || !details) return;
  details.open = true;
  target.focus({ preventScroll: true });
  target.scrollIntoView();
}

export default function App({
  path,
  Page,
}: {
  path: string;
  Page: ComponentType;
}) {
  const main = useRef<HTMLElement>(null);
  useScrollReveal(main);

  useEffect(() => {
    if (path !== "/projects/") return;
    openMacCleaner();
    const sameAnchor = (event: MouseEvent) => {
      const link =
        event.target instanceof Element ? event.target.closest("a") : null;
      if (
        !event.defaultPrevented &&
        link?.href === window.location.href &&
        link.hash
      ) {
        openMacCleaner();
      }
    };
    window.addEventListener("hashchange", openMacCleaner);
    document.addEventListener("click", sameAnchor);
    return () => {
      window.removeEventListener("hashchange", openMacCleaner);
      document.removeEventListener("click", sameAnchor);
    };
  }, [path]);

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar path={path} />
      <main id="main" tabIndex={-1} ref={main}>
        <Page />
      </main>
      <Footer />
    </div>
  );
}
