"use client";

import { useEffect, useState } from "react";

type Branch = "clear" | "refine";

const workflows = {
  clear: [
    { command: '$servicesDefined = $true', output: "Required services have been identified." },
    { command: '$needsExplicitlyStated = $true', output: "Business needs and success criteria are clear." },
    { command: 'if ($servicesDefined -and $needsExplicitlyStated) {', output: "Conditions satisfied. Proceeding with the agreed scope." },
    { command: '  Write-Output "BUSINESS SOLUTION CONFIRMED"', output: "BUSINESS SOLUTION CONFIRMED" },
    { command: '}', output: "Scope is ready for implementation." }
  ],
  refine: [
    { command: '$clientSatisfied = $false', output: "Review indicates that the solution needs refinement." },
    { command: 'if (-not $clientSatisfied) {', output: "Improvement path selected." },
    { command: '  Write-Output "STILL ROOM TO IMPROVE"', output: "STILL ROOM TO IMPROVE" },
    { command: '  while (-not $clientSatisfied) { Improve-Solution }', output: "REVIEW  →  REFINE  →  VERIFY" },
    { command: '  Write-Output "BEST BUSINESS SOLUTION CONFIRMED"', output: "BEST BUSINESS SOLUTION CONFIRMED" },
    { command: '}', output: "Refinement cycle complete." }
  ]
} satisfies Record<Branch, { command: string; output: string }[]>;

export default function CommandTerminal() {
  const [branch, setBranch] = useState<Branch>("clear");
  const [step, setStep] = useState(0);
  const [typed, setTyped] = useState("");
  const [showOutput, setShowOutput] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const script = workflows[branch];
  const current = script[step];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (!current) return;

    if (reducedMotion) {
      const timer = window.setTimeout(() => {
        setTyped(current.command);
        setShowOutput(true);
      }, 0);
      return () => window.clearTimeout(timer);
    }

    if (typed.length < current.command.length) {
      const timer = window.setTimeout(
        () => setTyped(current.command.slice(0, typed.length + 1)),
        19
      );
      return () => window.clearTimeout(timer);
    }

    if (!showOutput) {
      const timer = window.setTimeout(() => setShowOutput(true), 280);
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(() => {
      setStep((value) => (value + 1) % script.length);
      setTyped("");
      setShowOutput(false);
    }, step === script.length - 1 ? 2300 : 850);

    return () => window.clearTimeout(timer);
  }, [branch, current, reducedMotion, script.length, showOutput, step, typed]);

  function selectBranch(next: Branch) {
    setBranch(next);
    setStep(0);
    setTyped("");
    setShowOutput(false);
  }

  return (
    <section className="terminal-section wrap" aria-label="Interactive illustration of the GiddyTech project workflow">
      <div className="terminal-intro">
        <p className="eyebrow">FROM REQUIREMENTS TO RESULTS</p>
        <h2>Define the need.<br/><em>Engineer the solution.</em></h2>
        <p>When the services and requirements are clear, the work can move forward. When they are not, the solution gets reviewed and refined until it meets the agreed need.</p>
        <div className="terminal-branch-controls" aria-label="Choose a workflow scenario">
          <button type="button" className={branch === "clear" ? "active" : ""} onClick={() => selectBranch("clear")}>Clear requirements</button>
          <button type="button" className={branch === "refine" ? "active" : ""} onClick={() => selectBranch("refine")}>Needs refinement</button>
        </div>
      </div>
      <div className="terminal-window">
        <div className="terminal-top">
          <div className="terminal-lights"><i/><i/><i/></div>
          <span>PowerShell · GiddyTech workflow</span>
          <span className="terminal-live"><b/> SIMULATED WORKFLOW</span>
        </div>
        <div className="terminal-body" aria-live="polite" aria-atomic="false">
          <p className="terminal-path">PS C:\GiddyTech\Projects&gt;</p>
          <p className="terminal-command"><span>PS&gt; </span>{typed}<i className="terminal-caret"/></p>
          <div className="terminal-output">
            {showOutput ? <span className={branch === "refine" && step < 4 ? "terminal-warn" : "terminal-success"}>✓ {current.output}</span> : <span className="terminal-wait">Processing workflow step...</span>}
          </div>
          <div className="terminal-progress"><span style={{ width: `${((step + 1) / script.length) * 100}%` }}/></div>
          <div className="terminal-foot"><span>{branch === "clear" ? "DEFINE → CONFIRM → BUILD" : "REVIEW → REFINE → VERIFY"}</span><span>GIDDYTECH / 001</span></div>
        </div>
      </div>
    </section>
  );
}
