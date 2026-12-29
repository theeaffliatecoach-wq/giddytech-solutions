"use client";

import { useEffect } from "react";

export default function MotionEffects() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>(
      ".section .heading, .terminal-intro, .terminal-window, .stripinner, .service, .project, .steps article, .capabilities .capinner, .contact, .coming"
    );
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = document.querySelector<HTMLElement>(".scroll-progress");
    const header = document.querySelector<HTMLElement>(".header");

    const updateScrollState = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const amount = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      if (progress) progress.style.transform = `scaleX(${amount})`;
      header?.classList.toggle("header-scrolled", window.scrollY > 12);
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);

    if (reduced || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("motion-visible"));
      return () => {
        window.removeEventListener("scroll", updateScrollState);
        window.removeEventListener("resize", updateScrollState);
      };
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("motion-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -42px 0px" });

    targets.forEach((target, index) => {
      target.style.setProperty("--reveal-delay", `${(index % 3) * 85}ms`);
      target.classList.add("motion-reveal");
      observer.observe(target);
    });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  return null;
}
