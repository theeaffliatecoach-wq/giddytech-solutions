"use client";

import { useEffect } from "react";

export default function MotionEffects() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>(
      ".section .heading, .service, .project, .steps article, .capabilities .capinner, .contact, .coming"
    );
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("motion-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("motion-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    targets.forEach((target) => {
      target.classList.add("motion-reveal");
      observer.observe(target);
    });
    return () => observer.disconnect();
  }, []);
  return null;
}
