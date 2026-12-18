"use client";

import { useId, useRef, useState, type ReactNode, type KeyboardEvent, type MouseEvent } from "react";

export function MobileNavigation({children}: {children: ReactNode}) {
  const [open,setOpen] = useState(false);
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  function escape(e: KeyboardEvent) {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    }
  }
  function closeOnLink(e: MouseEvent<HTMLDivElement>) {
    if (e.target instanceof Element && e.target.closest("a[href]")) {
      // Only close the responsive disclosure; leave normal navigation intact.
      setOpen(false);
    }
  }
  return <>
    <button ref={trigger} type="button" className="bb-mobile-menu" aria-controls={id} aria-expanded={open}
      onClick={()=>setOpen(v=>!v)} onKeyDown={escape}>
      <span>{open ? "Close" : "Menu"}</span>
      <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" aria-hidden="true">
        {open ? <path d="m6 6 12 12M18 6 6 18"/> : <path d="M4 6h16M4 12h16M4 18h16"/>}
      </svg>
    </button>
    <div id={id} className={"bb-mobile-nav-panel"+(open?" bb-mobile-nav-open":"")} onClick={closeOnLink} onKeyDown={escape}>{children}</div>
  </>;
}