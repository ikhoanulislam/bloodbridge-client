"use client";

import { animate } from "motion";
import { useEffect, useState, useSyncExternalStore } from "react";

const KEY = "bloodbridge-motion";
const CHANGE = "bloodbridge-motion-change";
let localPaused = false;
let storageFailed = false;
const serverSnapshot = () => false;
function paused() {
  let stored = localPaused;
  if (!storageFailed) {
    try { stored = window.localStorage.getItem(KEY) === "paused"; }
    catch { /* use in-memory preference */ }
  }
  return stored || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function syncMotion() {
  document.documentElement.dataset.bbMotion = paused() ? "paused" : "running";
}
function subscribe(update: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  const change = () => { syncMotion(); update(); };
  const storage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) change(); };
  mq.addEventListener("change", change);
  window.addEventListener("storage", storage);
  window.addEventListener(CHANGE, change);
  change();
  return () => {
    mq.removeEventListener("change", change);
    window.removeEventListener("storage", storage);
    window.removeEventListener(CHANGE, change);
  };
}
function toggle() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  localPaused = !paused();
  try { window.localStorage.setItem(KEY, localPaused ? "paused" : "running"); storageFailed = false; }
  catch { storageFailed = true; }
  syncMotion();
  window.dispatchEvent(new Event(CHANGE));
}
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const selectors = [
  ".bb-impact-heading", ".bb-impact-metric", ".bb-impact-explorer",
  ".bb-community-heading", ".bb-blood-heading", ".bb-feed-heading",
  ".bb-feed-subhead", ".bb-feed-rail>article", ".bb-feed-invite",
  ".bb-contact-copy", ".bb-contact-form", ".bb-p7-quick", ".bb-p7-chart-panel",
  ".bb-page-title", ".bb-p7-welcome", ".bb-welcome", ".bb-stat",
  ".bb-panel", ".bd-hero", ".bd-heading", ".bd-card", ".bd-detail",
  ".bd-filter", ".bf-hero", ".bf-card", ".bf-summary>div", ".bf-community-head",
  ".auth-visual-content"
].join(",");

export function MotionExperience() {
  const isPaused = useSyncExternalStore(subscribe, paused, serverSnapshot);
  const systemReduced = useSyncExternalStore(subscribe, reduced, serverSnapshot);
  useEffect(() => {
    if (isPaused || !("IntersectionObserver" in window)) return;
    const observed = new WeakSet<Element>();
    const running = new Set<ReturnType<typeof animate>>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const animation = animate(entry.target, { opacity: [0.22, 1], y: [16, 0] }, { duration: 0.63, ease: [0.17, 0.72, 0.25, 1] });
          running.add(animation);
          void animation.then(() => { running.delete(animation); });
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.10 });
    function scan() {
      for (const node of document.querySelectorAll(selectors)) {
        if (observed.has(node)) continue;
        // Avoid animating a card and its containing section at the same time.
        if (node.parentElement?.closest(selectors)) continue;
        observed.add(node);
        observer.observe(node);
      }
    }
    scan();
    let pending = 0;
    const mutations = new MutationObserver(() => {
      if (!pending) pending = window.requestAnimationFrame(() => { pending = 0; scan(); });
    });
    mutations.observe(document.body, {childList:true, subtree:true});
    return () => {
      observer.disconnect();
      for (const animation of running) animation.complete();
      running.clear();
      mutations.disconnect();
      if (pending) window.cancelAnimationFrame(pending);
    };
  }, [isPaused]);
  return <button type="button" className="bb-motion-toggle" onClick={toggle} disabled={systemReduced}
    aria-pressed={isPaused} aria-label={systemReduced ? "Motion reduced by system preference" : isPaused ? "Resume motion" : "Pause motion"}
    title={systemReduced ? "Reduced motion: system setting" : isPaused ? "Resume motion" : "Pause motion"}>
    {isPaused ? <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7Z"/></svg> : <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>}
  </button>;
}

const fmt = new Intl.NumberFormat("en-BD");
export function AnimatedMetric({value}: {value:number|string|undefined}) {
  const isPaused = useSyncExternalStore(subscribe, paused, serverSnapshot);
  const [display,setDisplay] = useState<{target:number; current:number}|null>(null);
  useEffect(() => {
    if (isPaused || typeof value !== "number" || value <= 0 || !Number.isFinite(value)) return;
    let raf = 0;
    let start: number | null = null;
    function tick(now: number) {
      if (typeof value !== "number") return;
      if (start === null) start = now;
      const p = Math.min(1, (now-start)/900);
      setDisplay({target:value,current:Math.round(value*(1-Math.pow(1-p,3)))});
      if (p < 1) raf = window.requestAnimationFrame(tick);
    }
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [value,isPaused]);
  if (typeof value !== "number") return <>{value ?? "-"}</>;
  const current = isPaused || value <= 0 ? value : display?.target === value ? display.current : 0;
  return <><span className="bb-motion-sr">{fmt.format(value)}</span><span aria-hidden="true">{fmt.format(current)}</span></>;
}
