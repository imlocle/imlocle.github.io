import { useEffect, type RefObject } from "react";

export function useScrollReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!root.current || !("IntersectionObserver" in window)) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const viewport = window.innerHeight;
    const targets = root.current.querySelectorAll<HTMLElement>("[data-reveal]");
    const observer = new IntersectionObserver(
      entries => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (
            !motion.matches &&
            !target.contains(document.activeElement) &&
            !target.matches(":target") &&
            !target.querySelector(":target")
          ) {
            target.classList.add("reveal-entered");
          }
        }
      },
      { rootMargin: "0px 0px 24px" }
    );
    // Elements already visible on arrival and anchor jumps should stay readable.
    for (const target of targets) {
      if (
        target.getBoundingClientRect().top >= viewport &&
        !target.matches(".reveal-entered, :target") &&
        !target.querySelector(":target")
      ) {
        observer.observe(target);
      }
    }
    return () => observer.disconnect();
  }, [root]);
}
