import { useEffect, useRef, useState } from "react";

import { navigation } from "@/routes";

export default function Navbar({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 761px)");
    const closeOnDesktop = () => {
      if (desktop.matches) drawer.current?.close();
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  const links = navigation.map(({ path: link, label }) => (
    <a
      key={link}
      href={link}
      aria-current={
        path === link ? "page" : path.startsWith(link) ? "location" : undefined
      }
      onClick={() => drawer.current?.close()}
    >
      {label}
    </a>
  ));

  return (
    <header className="site-header">
      <div className="header-inner">
        <a className="wordmark" href="/" aria-label="Loc Le, home">
          <img src="/brand/loc-le-01b.svg" width="438" height="123" alt="" />
        </a>
        <button
          className="menu-button"
          type="button"
          ref={button}
          aria-label="Open navigation menu"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => {
            if (!drawer.current) return;
            drawer.current.showModal();
            setOpen(true);
          }}
        >
          <span className="menu-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
        <nav id="primary-navigation" className="primary-nav" aria-label="Main">
          {links}
        </nav>
      </div>

      <dialog
        id="mobile-navigation"
        className="mobile-drawer"
        ref={drawer}
        aria-label="Site navigation"
        onClose={() => {
          setOpen(false);
          button.current?.focus({ preventScroll: true });
        }}
        onClick={event => {
          const panel = event.currentTarget;
          if (
            event.target === panel &&
            event.clientX < panel.getBoundingClientRect().left
          ) {
            panel.close();
          }
        }}
      >
        <button
          type="button"
          className="mobile-drawer-close"
          aria-label="Close navigation menu"
          onClick={() => drawer.current?.close()}
        >
          <span aria-hidden="true">×</span>
        </button>
        <nav className="drawer-nav" aria-label="Main">
          {links}
        </nav>
      </dialog>
    </header>
  );
}
