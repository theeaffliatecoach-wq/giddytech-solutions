"use client";

import { useEffect, useMemo, useState } from "react";

type Stage = {
  command: string;
  output: string;
  tone?: "success" | "warn" | "info";
  label: string;
};

const stages: Stage[] = [
  { label: "SCENARIO 01 · REQUIREMENTS ARE CLEAR", command: '$servicesDefined = $true', output: "Services have been identified.", tone: "info" },
  { label: "SCENARIO 01 · REQUIREMENTS ARE CLEAR", command: '$needsExplicitlyStated = $true', output: "Business needs and success criteria are explicit.", tone: "info" },
  { label: "SCENARIO 01 · EVALUATE CONDITION", command: 'if ($servicesDefined -and $needsExplicitlyStated) {', output: "TRUE — all required conditions are satisfied.", tone: "success" },
  { label: "SCENARIO 01 · EXECUTE TRUE BRANCH", command: '  Write-Output "BUSINESS SOLUTION CONFIRMED"', output: "✓ BUSINESS SOLUTION CONFIRMED", tone: "success" },
  { label: "SCENARIO 01 · CLOSE BLOCK", command: "}", output: "Scope confirmed. Ready to build, test and deliver.", tone: "success" },
  { label: "SCENARIO 02 · REQUIREMENTS NEED WORK", command: '$clientSatisfied = $false', output: "Review feedback indicates there is still room to improve.", tone: "warn" },
  { label: "SCENARIO 02 · EVALUATE ALTERNATIVE", command: 'if (-not $clientSatisfied) {', output: "FALSE — the solution needs another improvement cycle.", tone: "warn" },
  { label: "SCENARIO 02 · EXECUTE ELSE PATH", command: '  Write-Output "STILL ROOM TO IMPROVE"', output: "STILL ROOM TO IMPROVE", tone: "warn" },
  { label: "SCENARIO 02 · ITERATE", command: "  while (-not $clientSatisfied) {", output: "REVIEW  →  REFINE  →  VERIFY", tone: "info" },
  { label: "SCENARIO 02 · CONFIRM ACCEPTANCE", command: "    $clientSatisfied = Test-Solution", output: "Acceptance criteria checked. Solution refined and verified.", tone: "info" },
  { label: "SCENARIO 02 · COMPLETE", command: '  Write-Output "BEST BUSINESS SOLUTION CONFIRMED"', output: "✓ BEST BUSINESS SOLUTION CONFIRMED", tone: "success" },
  { label: "SCENARIO 02 · CLOSE BLOCK", command: "}", output: "Both paths demonstrated. Restarting workflow…", tone: "info" }
];

export default function CommandTerminal() {
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<"typing" | "executing" | "output" | "pause">("typing");
  const [reducedMotion, setReducedMotion] = useState(false);
  const current = stages[index];
  const progress = useMemo(() => ((index + 1) / stages.length) * 100, [index]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    let timer: number;
    if (reducedMotion) {
      timer = window.setTimeout(() => {
        setTyped(current.command);
        setPhase("output");
      }, 0);
      return () => window.clearTimeout(timer);
    }
    if (phase === "typing") {
      if (typed.length < current.command.length) {
        timer = window.setTimeout(() => setTyped(current.command.slice(0, typed.length + 1)), 34);
      } else {
        timer = window.setTimeout(() => setPhase("executing"), 260);
      }
    } else if (phase === "executing") {
      timer = window.setTimeout(() => setPhase("output"), 520);
    } else if (phase === "output") {
      timer = window.setTimeout(() => setPhase("pause"), 1250);
    } else {
      timer = window.setTimeout(() => {
        setIndex((value) => (value + 1) % stages.length);
        setTyped("");
        setPhase("typing");
      }, 480);
    }
    return () => window.clearTimeout(timer);
  }, [current.command, phase, reducedMotion, typed]);

  return (
    <section className="terminal-section wrap" aria-label="Automatically animated GiddyTech workflow demonstration">
      <div className="terminal-intro">
        <p className="eyebrow">FROM REQUIREMENTS TO RESULTS</p>
        <h2>Define the need.<br/><em>Engineer the solution.</em></h2>
        <p>Watch both decision paths run: clear requirements move into delivery; unclear or unsatisfactory results return for review, refinement and verification.</p>
        <div className="terminal-cycle-note"><span className="cycle-pulse" /> AUTOMATED DEMONSTRATION <span>·</span> REPEATS CONTINUOUSLY</div>
      </div>
      <div className="terminal-window">
        <div className="terminal-top">
          <div className="terminal-lights"><i/><i/><i/></div>
          <span>PowerShell · GiddyTech workflow</span>
          <span className="terminal-live"><b/> LIVE SIMULATION</span>
        </div>
        <div className="terminal-body" aria-live="off">
          <div className="terminal-stage-label">{current.label}</div>
          <p className="terminal-path">PS C:\GiddyTech\Projects&gt;</p>
          <p className="terminal-command"><span>PS&gt; </span>{typed}<i className={phase === "typing" ? "terminal-caret" : "terminal-caret terminal-caret-idle"}/></p>
          <div className="terminal-execution">{phase === "executing" ? <><span className="execution-spinner"/> Executing condition…</> : phase === "output" || phase === "pause" ? <span className={`terminal-${current.tone ?? "info"}`}>{current.output}</span> : <span className="terminal-wait">Waiting for command…</span>}</div>
          <div className="terminal-progress"><span style={{ width: `${progress}%` }}/></div>
          <div className="terminal-foot"><span>DEFINE → EVALUATE → IMPROVE → DELIVER</span><span>STEP {String(index + 1).padStart(2, "0")} / {String(stages.length).padStart(2, "0")}</span></div>
        </div>
      </div>
    </section>
  );
}
