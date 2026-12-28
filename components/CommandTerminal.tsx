"use client";

import { useEffect, useState } from "react";

const script = [
  { command: '$requirements = "Services + business goals + success criteria"', output: "Requirements captured. Scope can now be defined." },
  { command: 'if ($requirements -and $scopeConfirmed) {', output: "BUSINESS SOLUTION CONFIRMED" },
  { command: '} else { "REFINE REQUIREMENTS" }', output: "Clear requirements lead to a stronger solution." },
  { command: 'while (-not $clientSatisfied) { Improve-Solution }', output: "IMPROVEMENT CYCLE: REVIEW · REFINE · VERIFY" },
  { command: 'Write-Output "BEST-FIT BUSINESS SOLUTION CONFIRMED"', output: "READY FOR THE NEXT STEP." }
];

export default function CommandTerminal() {
  const [line, setLine] = useState(0);
  const [typed, setTyped] = useState("");
  const [showOutput, setShowOutput] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setLine(script.length - 1);
      setTyped(script[script.length - 1].command);
      setShowOutput(true);
      return;
    }

    const current = script[line];
    if (!current) return;
    if (typed.length < current.command.length) {
      const timer = window.setTimeout(() => setTyped(current.command.slice(0, typed.length + 1)), 24);
      return () => window.clearTimeout(timer);
    }
    if (!showOutput) {
      const timer = window.setTimeout(() => setShowOutput(true), 320);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(() => {
      setLine((value) => (value + 1) % script.length);
      setTyped("");
      setShowOutput(false);
    }, line === script.length - 1 ? 2600 : 1450);
    return () => window.clearTimeout(timer);
  }, [line, typed, showOutput, reducedMotion]);

  const current = script[line];

  return (
    <section className="terminal-section wrap" aria-label="Illustrative GiddyTech solution workflow">
      <div className="terminal-intro">
        <p className="eyebrow">FROM REQUIREMENTS TO RESULTS</p>
        <h2>Define the need.<br/><em>Engineer the solution.</em></h2>
        <p>Clear requirements, thoughtful implementation and room to refine. That is how a useful business solution takes shape.</p>
      </div>
      <div className="terminal-window">
        <div className="terminal-top">
          <div className="terminal-lights"><i/><i/><i/></div>
          <span>PowerShell · GiddyTech workflow</span>
          <span className="terminal-live"><b/> LIVE PREVIEW</span>
        </div>
        <div className="terminal-body" aria-live="off">
          <p className="terminal-path">PS C:\GiddyTech\Projects&gt;</p>
          <p className="terminal-command"><span>PS&gt; </span>{typed}<i className="terminal-caret"/></p>
          <div className="terminal-output">
            {showOutput ? <><span className={line === 2 ? "terminal-warn" : "terminal-success"}>✓ {current.output}</span>{line === script.length - 1 && <strong>BEST-FIT BUSINESS SOLUTION CONFIRMED</strong>}</> : <span className="terminal-wait">Awaiting command execution...</span>}
          </div>
          <div className="terminal-progress"><span style={{ width: `${((line + 1) / script.length) * 100}%` }}/></div>
          <div className="terminal-foot"><span>REQUIREMENTS → BUILD → REVIEW → REFINE</span><span>GIDDYTECH / 001</span></div>
        </div>
      </div>
    </section>
  );
}
