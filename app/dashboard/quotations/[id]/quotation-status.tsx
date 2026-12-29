"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateQuotationStatus } from "../../actions";

type Status = "draft" | "sent" | "accepted" | "rejected" | "expired" | "cancelled";
const transitions: Record<Status, Status[]> = {
  draft: ["sent", "cancelled"], sent: ["accepted", "rejected", "expired", "cancelled"],
  accepted: ["cancelled"], rejected: [], expired: [], cancelled: []
};
export function QuotationStatus({ id, current }: { id: string; current: Status }) {
  const router = useRouter();
  const [status, setStatus] = useState(current);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const options = [current, ...transitions[current]];
  return <div className="status-control">
    <label>Status<select aria-label="Quotation status" value={status} disabled={pending || options.length === 1} onChange={(event) => {
      const next = event.target.value as Status;
      setError("");
      startTransition(async () => {
        try { await updateQuotationStatus(id, next); setStatus(next); router.refresh(); }
        catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update quotation status."); }
      });
    }}>{options.map((value) => <option key={value} value={value}>{value.replaceAll("_"," ")}</option>)}</select></label>
    {pending && <small>Saving…</small>}{error && <small className="workspace-error" role="alert">{error}</small>}
  </div>;
}
