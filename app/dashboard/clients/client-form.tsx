"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { saveClient, setClientStatus } from "../actions";

type Client = { id:string; name:string; company:string|null; email:string|null; phone:string|null; address:string|null; notes:string|null; status:"active"|"archived" };
export function ClientForm({ initial }: { initial?: Client }) {
  const router = useRouter();
  const [pending,startTransition] = useTransition();
  const [message,setMessage] = useState("");
  const [error,setError] = useState("");
  function submit(formData: FormData) {
    setMessage(""); setError("");
    const input = Object.fromEntries(formData.entries());
    startTransition(async () => {
      try { await saveClient(input, initial?.id); setMessage(initial ? "Client changes saved." : "Client created."); router.refresh(); if (!initial) (document.querySelector(".client-create-form") as HTMLFormElement|null)?.reset(); }
      catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save client."); }
    });
  }
  return <form className={initial ? "workspace-form" : "workspace-form client-create-form"} action={submit}>
    <label>Client name *<input name="name" required maxLength={180} defaultValue={initial?.name ?? ""} /></label>
    <label>Company<input name="company" maxLength={180} defaultValue={initial?.company ?? ""} /></label>
    <div className="workspace-form-grid">
      <label>Email<input name="email" type="email" maxLength={254} defaultValue={initial?.email ?? ""} /></label>
      <label>Phone<input name="phone" maxLength={40} defaultValue={initial?.phone ?? ""} /></label>
    </div>
    <label>Address<textarea name="address" rows={2} defaultValue={initial?.address ?? ""} /></label>
    <label>Internal notes<textarea name="notes" rows={3} defaultValue={initial?.notes ?? ""} /></label>
    <div className="workspace-actions">
      <button disabled={pending}>{pending ? "Saving…" : initial ? "Save client changes" : "Save client"}</button>
      {initial && <button type="button" className="workspace-secondary" disabled={pending} onClick={() => {
        const next = initial.status === "active" ? "archived" : "active";
        if (!window.confirm(next === "archived" ? "Archive this client? Existing quotations and projects will be retained." : "Restore this client?")) return;
        setError(""); setMessage("");
        startTransition(async () => { try { await setClientStatus(initial.id,next); setMessage(next === "archived" ? "Client archived." : "Client restored."); router.refresh(); } catch(cause) { setError(cause instanceof Error ? cause.message : "Could not update client."); } });
      }}>{initial.status === "active" ? "Archive client" : "Restore client"}</button>}
    </div>
    {message && <p className="workspace-success" role="status">{message}</p>}{error && <p className="workspace-error" role="alert">{error}</p>}
  </form>;
}
