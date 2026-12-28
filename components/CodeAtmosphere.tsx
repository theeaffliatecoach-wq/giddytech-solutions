"use client";

import { useEffect, useRef } from "react";

const codeRows = [
  "const response = await api.get('/projects');",
  "function buildSolution(requirements) {",
  "  return validate(scope).then(deliver);",
  "import { useState, useEffect } from 'react';",
  "SELECT * FROM systems WHERE status = 'ready';",
  "if (tests.passed) deploy(application);",
  "class IntegrationService extends BaseService {",
  "  await database.transaction(async (db) => {",
  "git commit -m \"ship a better solution\"",
  "export const workflow = defineProcess(config);",
  "try { await synchronize(services); }",
  "const result = data.map(transform).filter(Boolean);",
];

const symbols = ["{ }", "</>", "=>", "01", "[]", "&&", "λ", "API", "git", "SQL", "fn()", "++"];

export default function CodeAtmosphere() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (layer) layer.style.setProperty("--scroll-drift", `${window.scrollY * -0.12}px`);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div className="code-atmosphere" aria-hidden="true">
      <div className="code-atmosphere-grid" />
      <div className="code-atmosphere-glow code-glow-one" />
      <div className="code-atmosphere-glow code-glow-two" />
      <div className="code-atmosphere-content" ref={layerRef}>
        <div className="code-stream code-stream-left">
          {codeRows.map((line, i) => <span key={i} style={{ animationDelay: `${i * -1.7}s` }}>{line}</span>)}
        </div>
        <div className="code-stream code-stream-right">
          {[...codeRows].reverse().map((line, i) => <span key={i} style={{ animationDelay: `${i * -2.1}s` }}>{line}</span>)}
        </div>
        <div className="code-symbols">
          {symbols.map((symbol, i) => <span key={symbol} className={`code-symbol code-symbol-${i + 1}`}>{symbol}</span>)}
        </div>
        <svg className="code-network" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
          <path d="M80 140 L290 260 L470 170 L690 310 L910 190 L1120 330 M130 650 L330 510 L540 620 L760 470 L980 590 L1150 470 M290 260 L330 510 M470 170 L540 620 M690 310 L760 470 M910 190 L980 590" />
          <g><circle cx="80" cy="140" r="4"/><circle cx="290" cy="260" r="5"/><circle cx="470" cy="170" r="4"/><circle cx="690" cy="310" r="5"/><circle cx="910" cy="190" r="4"/><circle cx="1120" cy="330" r="4"/><circle cx="130" cy="650" r="4"/><circle cx="330" cy="510" r="5"/><circle cx="540" cy="620" r="4"/><circle cx="760" cy="470" r="5"/><circle cx="980" cy="590" r="4"/><circle cx="1150" cy="470" r="4"/></g>
        </svg>
        <div className="code-scanline" />
      </div>
    </div>
  );
}
