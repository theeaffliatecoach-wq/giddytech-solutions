"use client";

import { useState, useTransition } from "react";
import { updateMilestoneStatus } from "../../actions";

export function MilestoneStatus({ id, current }: { id: string; current: "pending" | "paid" | "overdue" | "waived" }) {
  const [status, setStatus] = useState(current);
  const [pending, startTransition] = useTransition();
  return <select aria-label="Payment milestone status" value={status} disabled={pending} onChange={(event) => {
    const next = event.target.value as typeof status;
    setStatus(next);
    startTransition(async () => {
      try { await updateMilestoneStatus(id, next); }
      catch { setStatus(current); }
    });
  }}>
    <option value="pending">Pending</option><option value="paid">Paid</option><option value="overdue">Overdue</option><option value="waived">Waived</option>
  </select>;
}
