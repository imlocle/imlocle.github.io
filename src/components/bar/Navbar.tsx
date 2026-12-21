import { useEffect, useRef, useState } from "react";

import { navigation } from "@/routes";

export default function Navbar({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 761px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <header
      className="site-header"
      onKeyDown={event => {
        if (open && event.key === "Escape") {
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <div className="header-inner">
        <a className="wordmark" href="/" aria-label="Loc Le, home">
          <img src="/brand/loc-le-01b.svg" width="438" height="123" alt="" />
        </a>
        <button
          className="menu-button"
          type="button"
          ref={button}
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen(value => !value)}
        >
          Menu <span aria-hidden="true" className="menu-icon" />
        </button>
        <nav
          id="primary-navigation"
          aria-label="Main"
          className={open ? "primary-nav is-open" : "primary-nav"}
        >
          {navigation.map(({ path: link, label }) => (
            <a
              key={link}
              href={link}
              aria-current={
                path === link
                  ? "page"
                  : path.startsWith(link)
                    ? "location"
                    : undefined
              }
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
