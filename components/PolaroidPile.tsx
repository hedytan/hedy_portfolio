"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

type Shot = { src: string; alt: string; caption: string; x: number; y: number; r: number; focus?: string };

// Drag the polaroids around; whichever you pick up comes to the top.
export default function PolaroidPile({ shots }: { shots: Shot[] }) {
  const pile = useRef<HTMLDivElement>(null);
  const active = useRef<number | null>(null);
  const [pos, setPos] = useState(() => shots.map(s => ({ x: s.x, y: s.y })));
  const [z, setZ] = useState(() => shots.map((_, i) => i + 1));
  const [held, setHeld] = useState<number | null>(null);
  const grab = useRef({ px: 0, py: 0, x: 0, y: 0 });
  const top = useRef(shots.length + 1);

  const constrain = (i: number, x: number, y: number) => {
    const parent = pile.current;
    const card = parent?.children[i] as HTMLElement | undefined;
    const area = parent?.closest(".ab") as HTMLElement | null;
    const origin = parent?.getBoundingClientRect();
    const bounds = (area ?? parent)?.getBoundingClientRect();
    const minX = bounds && origin ? bounds.left - origin.left + 12 : 8;
    const minY = bounds && origin ? bounds.top - origin.top + 72 : 8;
    const maxX = bounds && origin ? bounds.right - origin.left - (card?.offsetWidth ?? 155) - 12 : 180;
    const maxY = bounds && origin ? bounds.bottom - origin.top - (card?.offsetHeight ?? 220) - 12 : 250;
    return { x: Math.max(minX, Math.min(x, maxX)), y: Math.max(minY, Math.min(y, maxY)) };
  };
  useEffect(() => {
    const observer = new ResizeObserver(() => setPos(ps => ps.map((p, i) => constrain(i, p.x, p.y))));
    if (pile.current) observer.observe(pile.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const node = pile.current;
    if (!node) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let animations: Animation[] = [];
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(e => e.isIntersecting)) return;
      observer.disconnect();
      if (media.matches) return;
      animations = Array.from(node.children).map((card, i) => card.animate([
        { opacity: 0, translate: "0 32px" }, { opacity: 1, translate: "0 0" }
      ], { duration: 950, delay: i * 160, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" }));
    }, { threshold: .2 });
    observer.observe(node);
    const stop = () => animations.forEach(a => a.cancel());
    node.addEventListener("pointerdown", stop);
    node.addEventListener("focusin", stop);
    media.addEventListener("change", stop);
    return () => { observer.disconnect(); stop(); node.removeEventListener("pointerdown", stop); node.removeEventListener("focusin", stop); media.removeEventListener("change", stop); };
  }, []);
  const down = (i: number) => (e: React.PointerEvent) => {
    if (!e.isPrimary || e.button !== 0) return;
    active.current = i;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* synthetic or lost pointer */ }
    grab.current = { px: e.clientX, py: e.clientY, x: pos[i].x, y: pos[i].y };
    setHeld(i);
    setZ(zs => zs.map((v, k) => (k === i ? top.current++ : v)));
  };
  const move = (i: number) => (e: React.PointerEvent) => {
    if (active.current !== i) return;
    const g = grab.current;
    setPos(ps => ps.map((p, k) => (k === i ? constrain(i, g.x + e.clientX - g.px, g.y + e.clientY - g.py) : p)));
  };
  const up = () => { active.current = null; setHeld(null); };

  return <div ref={pile} className="pp" aria-label="Photos of Hedy. Drag them around.">
    {shots.map((s, i) => <figure key={s.src} className={`pp-card${held === i ? " is-held" : ""}`}
      style={{ transform: `translate(${pos[i].x}px, ${pos[i].y}px) rotate(${held === i ? s.r * 0.4 : s.r}deg)${held === i ? " scale(1.04)" : ""}`, zIndex: z[i] }}
      tabIndex={0} aria-label={`${s.caption}. Drag or use arrow keys to move; Home to reset.`}
      onKeyDown={e => {
        const moves: Record<string, [number, number]> = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] };
        if (e.key !== "Home" && !moves[e.key]) return;
        e.preventDefault();
        const delta = moves[e.key];
        setPos(ps => ps.map((p, k) => k !== i ? p : e.key === "Home" ? constrain(i, s.x, s.y) : constrain(i, p.x + delta[0], p.y + delta[1])));
        setZ(zs => zs.map((v, k) => k === i ? top.current++ : v));
      }} onLostPointerCapture={up} onPointerDown={down(i)} onPointerMove={move(i)} onPointerUp={up} onPointerCancel={up}>
      <div className="pp-img"><Image src={s.src} alt={s.alt} fill sizes="220px" draggable={false} unoptimized style={{ objectPosition: s.focus ?? "50% 50%" }} /></div>
      <figcaption>{s.caption}</figcaption>
    </figure>)}
  </div>;
}
