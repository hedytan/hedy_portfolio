"use client";

import { useLayoutEffect, useRef } from "react";
import Badge from "./Badge";

export default function PortfolioIntro() {
  const title = useRef<HTMLDivElement>(null);
  const badge = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (navigation?.type === "reload") {
      history.scrollRestoration = "manual";
      history.replaceState(history.state, "", location.pathname + location.search);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    if (!title.current || !badge.current || media.matches || location.hash || scrollY > 80) return;
    const words = Array.from(title.current.querySelectorAll("h1 span"));
    const boxes = words.map(word => word.getBoundingClientRect());
    const gap = 18;
    const start = innerWidth / 2 - (boxes[0].width + boxes[1].width + gap) / 2;
    const spread = words.map((word, i) => word.animate([
      { transform: `translateX(${start + (i ? boxes[0].width + gap : 0) - boxes[i].left}px)` },
      { transform: "translateX(0)" }
    ], { duration: 950, delay: 400, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));
    const heading = title.current.querySelector("p")!.animate([
      { opacity: 1 }, { opacity: 0 }
    ], { duration: 120, delay: 750, fill: "backwards" });
    const drop = badge.current.animate([
      { transform: "translateY(-115svh)" },
      { transform: "translateY(0)" }
    ], { duration: 850, delay: 750, easing: "cubic-bezier(.45,0,.8,.55)", fill: "backwards" });
    const landing = window.setTimeout(() => window.dispatchEvent(new Event("badge-land")), 1600);
    const stop = () => { clearTimeout(landing); heading.cancel(); spread.forEach(animation => animation.cancel()); drop.cancel(); };
    const scroll = () => { if (window.scrollY > 80) stop(); };
    // Let visitors interact immediately, without competing with the entrance.
    badge.current.addEventListener("pointerdown", stop);
    badge.current.addEventListener("focusin", stop);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", stop);
    media.addEventListener("change", stop);
    const node = badge.current;
    return () => { stop(); node.removeEventListener("pointerdown", stop); node.removeEventListener("focusin", stop); window.removeEventListener("scroll", scroll); window.removeEventListener("resize", stop); media.removeEventListener("change", stop); };
  }, []);

  return <section className="screen-intro auto-drop-intro" aria-label="Meet Hedy">
    <div className="screen-intro-sticky">
      <div className="screen-intro-title" ref={title}>
        <p>HEDY TAN · SYDNEY</p>
        <h1><span>UX/UI</span><span>Designer</span></h1>
      </div>
      <div className="screen-intro-badge" ref={badge}>
        <Badge />
      </div>
    </div>
  </section>;
}
