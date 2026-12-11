"use client";
import { useEffect } from "react";

export default function SectionMotion() {
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const active = new Map<Element, Animation[]>();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        if (media.matches) return;
        const children = Array.from(entry.target.children).filter(el => !el.classList.contains("pp"));
        const animations = children.map((element, i) => element.animate([
          { opacity: 0, transform: `translateY(${entry.target.classList.contains("contact-content") ? 24 : 36}px)` },
          { opacity: 1, transform: "translateY(0)" }
        ], { duration: 780, delay: i * 65, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));
        active.set(entry.target, animations);
        Promise.all(animations.map(a => a.finished)).then(() => active.delete(entry.target)).catch(() => {});
      });
    }, { threshold: .12 });
    document.querySelectorAll(".hp .ab, .hp .contact-content").forEach(el => observer.observe(el));
    const stop = () => { active.forEach(batch => batch.forEach(a => a.cancel())); active.clear(); };
    const focus = (e: FocusEvent) => { active.forEach((batch, el) => { if (el.contains(e.target as Node)) { batch.forEach(a => a.cancel()); active.delete(el); } }); };
    media.addEventListener("change", stop);
    document.addEventListener("focusin", focus);
    return () => { observer.disconnect(); stop(); media.removeEventListener("change", stop); document.removeEventListener("focusin", focus); };
  }, []);
  return null;
}
