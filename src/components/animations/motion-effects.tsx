"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function MotionEffects() {
  const pathname = usePathname();

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const elements = document.querySelectorAll<HTMLElement>(`
      .impact-intro,
      .impact-item,
      .section-heading,
      .feature-card,
      .how-heading,
      .step-card,
      .cta-content,
      .cta-art,
      .bb-blood-card,
      .bb-story-photo,
      .bb-story-copy,
      .bb-community-card,
      .footer-main > div
    `);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("bb-reveal-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((element) => {
      if (!element.classList.contains("bb-reveal-in")) {
        observer.observe(element);
      }
    });

    const art = document.querySelector<HTMLElement>(".hero-art");
    const canTilt = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
    function tilt(event: PointerEvent) {
      if (!art || event.pointerType === "touch") return;
      const bounds = art.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      art.style.setProperty("--bb-tilt-x", (-y * 12).toFixed(2) + "deg");
      art.style.setProperty("--bb-tilt-y", (x * 12).toFixed(2) + "deg");
    }
    function resetTilt() {
      art?.style.removeProperty("--bb-tilt-x");
      art?.style.removeProperty("--bb-tilt-y");
    }
    if (canTilt && art) {
      art.addEventListener("pointermove", tilt);
      art.addEventListener("pointerleave", resetTilt);
    }
    return () => {
      observer.disconnect();
      art?.removeEventListener("pointermove", tilt);
      art?.removeEventListener("pointerleave", resetTilt);
      resetTilt();
    };
  }, [pathname]);

  return null;
}
