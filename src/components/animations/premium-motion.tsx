"use client";

import { useEffect } from "react";
import "./premium-motion.css";

const targets = ".bb-blood-card, .feature-card, .step-card, .bb-community-card, .bb-impact-metric, .bb-feed-request, .bb-feed-donor, .hero-actions .button, .cta-section .button";
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function PremiumMotion() {
  useEffect(() => {
    const root = document.getElementById("bb-home-top");
    const hero = root?.querySelector<HTMLElement>(".hero");
    const art = root?.querySelector<HTMLElement>(".hero-art");
    if (!root || !hero || !art) return;

    const media = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 761px) and (prefers-reduced-motion: no-preference)");
    let hovered: HTMLElement | null = null;
    let frame = 0;
    let pointer: { x: number; y: number; target: HTMLElement | null; onHero: boolean } | null = null;
    let scrollPending = true;

    function clearCard() {
      if (!hovered) return;
      hovered.classList.remove("bb-premium-hover");
      for (const v of ["--bb-px", "--bb-py", "--bb-rx", "--bb-ry", "--bb-mx", "--bb-my"]) hovered.style.removeProperty(v);
      hovered = null;
    }
    function clearHero() {
      hero?.style.removeProperty("--bb-hero-x");
      hero?.style.removeProperty("--bb-hero-y");
      art?.style.removeProperty("--bb-art-x");
      art?.style.removeProperty("--bb-art-y");
    }
    function reset() {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0; pointer = null; scrollPending = true;
      clearCard(); clearHero(); art?.style.removeProperty("--bb-art-scroll");
    }
    function update() {
      frame = 0;
      if (!media.matches || document.hidden || !hero || !art) { reset(); return; }
      if (scrollPending) {
        scrollPending = false;
        const rect = hero.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          const shift = clamp(-rect.top * 0.035, 0, 18);
          art.style.setProperty("--bb-art-scroll", shift.toFixed(2) + "px");
        } else {
          art.style.removeProperty("--bb-art-scroll");
        }
      }
      if (!pointer) return;
      const p = pointer;
      pointer = null;
      if (p.target !== hovered) { clearCard(); hovered = p.target; }
      if (hovered && root?.contains(hovered)) {
        const r = hovered.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          const x = clamp((p.x - r.left) / r.width, 0, 1);
          const y = clamp((p.y - r.top) / r.height, 0, 1);
          hovered.style.setProperty("--bb-px", (x * 100).toFixed(1) + "%");
          hovered.style.setProperty("--bb-py", (y * 100).toFixed(1) + "%");
          hovered.style.setProperty("--bb-rx", ((0.5 - y) * 6).toFixed(2) + "deg");
          hovered.style.setProperty("--bb-ry", ((x - 0.5) * 6).toFixed(2) + "deg");
          hovered.style.setProperty("--bb-mx", ((x - 0.5) * 6).toFixed(2) + "px");
          hovered.style.setProperty("--bb-my", ((y - 0.5) * 4).toFixed(2) + "px");
          hovered.classList.add("bb-premium-hover");
        }
      } else { clearCard(); }
      if (p.onHero) {
        const r = hero.getBoundingClientRect();
        const x = clamp((p.x - r.left) / Math.max(r.width, 1), 0, 1);
        const y = clamp((p.y - r.top) / Math.max(r.height, 1), 0, 1);
        hero.style.setProperty("--bb-hero-x", (x * 100).toFixed(1) + "%");
        hero.style.setProperty("--bb-hero-y", (y * 100).toFixed(1) + "%");
        art.style.setProperty("--bb-art-x", ((x - 0.5) * 12).toFixed(2) + "px");
        art.style.setProperty("--bb-art-y", ((y - 0.5) * 8).toFixed(2) + "px");
      } else { clearHero(); }
    }
    function schedule() { if (!frame && media.matches && !document.hidden) frame = window.requestAnimationFrame(update); }
    function move(event: PointerEvent) {
      if (!media.matches || event.pointerType !== "mouse" || !(event.target instanceof Element)) return;
      const target = event.target.closest<HTMLElement>(targets);
      const onHero = !!hero?.contains(event.target);
      if (!target && !onHero && !hovered) return;
      pointer = { x: event.clientX, y: event.clientY, target: target && root?.contains(target) ? target : null, onHero };
      schedule();
    }
    function out(event: PointerEvent) {
      const related = event.relatedTarget;
      if (!(related instanceof Node) || !root?.contains(related)) { reset(); return; }
      if (hovered && !hovered.contains(related)) { pointer = null; clearCard(); }
      if (!hero?.contains(related)) { if (pointer?.onHero) pointer = null; clearHero(); }
    }
    function scroll() {
      if (!media.matches) return;
      clearCard(); pointer = null; scrollPending = true; schedule();
    }
    function mediaChange() { reset(); if (media.matches) schedule(); }
    function visibility() { reset(); if (!document.hidden) schedule(); }
    root.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerout", out, { passive: true });
    root.addEventListener("pointercancel", reset);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", mediaChange, { passive: true });
    window.addEventListener("blur", reset);
    media.addEventListener("change", mediaChange);
    document.addEventListener("visibilitychange", visibility);
    schedule();
    return () => {
      reset();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerout", out);
      root.removeEventListener("pointercancel", reset);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", mediaChange);
      window.removeEventListener("blur", reset);
      media.removeEventListener("change", mediaChange);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return <div className="bb-premium-particles" aria-hidden="true">
    <span className="bb-particle bb-particle-heart">&#9829;</span>
    <span className="bb-particle bb-particle-star">&#10022;</span>
    <span className="bb-particle bb-particle-cross">+</span>
    <span className="bb-particle bb-particle-dot"/>
    <span className="bb-particle bb-particle-mini">&#9825;</span>
    <span className="bb-particle bb-particle-spark">&#10022;</span>
  </div>;
}
