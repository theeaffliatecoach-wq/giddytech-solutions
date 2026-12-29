"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateMilestoneStatus } from "../../actions";

type Status = "pending" | "paid" | "overdue" | "waived";
export function MilestoneStatus({ id, current }: { id: string; current: Status }) {
  const router = useRouter();
  const [status, setStatus] = useState(current);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  return <span className="status-control">
    <select aria-label="Payment milestone status" value={status} disabled={pending || status === "paid"} onChange={(event) => {
      const next = event.target.value as Status;
      setError("");
      startTransition(async () => {
        try { await updateMilestoneStatus(id, next); setStatus(next); router.refresh(); }
        catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update payment status."); }
      });
    }}>
      <option value="pending">Pending</option><option value="paid">Paid</option><option value="overdue">Overdue</option><option value="waived">Waived</option>
    </select>
    {pending && <small>Saving…</small>}{error && <small className="workspace-error" role="alert">{error}</small>}
  </span>;
}
