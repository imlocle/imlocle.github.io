import { type ComponentType, useRef } from "react";

import Navbar from "@components/bar/Navbar";
import Footer from "@components/page/Footer";
import { useScrollReveal } from "@utils/useScrollReveal";

export default function App({
  path,
  Page,
}: {
  path: string;
  Page: ComponentType;
}) {
  const main = useRef<HTMLElement>(null);
  useScrollReveal(main);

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
