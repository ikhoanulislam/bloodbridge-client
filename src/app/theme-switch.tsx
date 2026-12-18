"use client";

import { useSyncExternalStore } from "react";

type Preference = "light" | "dark" | "system";
const KEY = "bloodbridge-theme";
const EVENT = "bloodbridge-theme-change";
let fallback: Preference = "system";
let storageFailed = false;
function preference(value: string | null): Preference {
  return value === "light" || value === "dark" ? value : "system";
}
function read(): Preference {
  if (storageFailed) return fallback;
  try { return preference(window.localStorage.getItem(KEY)); }
  catch { return fallback; }
}
function apply(p: Preference) {
  const dark = p === "dark" || (p === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.bbTheme = dark ? "dark" : "light";
}
function subscribe(update: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const changed = () => { apply(read()); update(); };
  const storageChanged = (e: StorageEvent) => { if (e.key === KEY || e.key === null) changed(); };
  media.addEventListener("change",changed);
  window.addEventListener(EVENT,changed);
  window.addEventListener("storage",storageChanged);
  changed();
  return () => {
    media.removeEventListener("change",changed);
    window.removeEventListener(EVENT,changed);
    window.removeEventListener("storage",storageChanged);
  };
}
function set(p: Preference) {
  fallback = p;
  try { window.localStorage.setItem(KEY,p); storageFailed = false; } catch { storageFailed = true; }
  apply(p);
  window.dispatchEvent(new Event(EVENT));
}
const serverSnapshot = (): Preference => "system";

export function ThemeSwitch() {
  const value = useSyncExternalStore(subscribe,read,serverSnapshot);
  return <div className="bb-theme-switch">
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      {value==="dark" ? <path d="M20.5 15.3A9 9 0 0 1 8.7 3.5 9 9 0 1 0 20.5 15.3Z"/> : value==="light" ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></> : <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></>}
    </svg>
    <select aria-label="Color theme" title="Color theme" value={value} onChange={e=>set(preference(e.target.value))}>
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  </div>;
}