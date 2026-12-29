"use client";

import { useState, useTransition } from "react";
import { saveClient } from "../actions";

export function ClientForm() {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  return (
    <form className="workspace-form" action={(formData) => {
      setMessage(""); setError("");
      const input = Object.fromEntries(formData.entries());
      startTransition(async () => {
        try {
          await saveClient(input);
          setMessage("Client saved. Refresh the page to see the new record.");
          (document.querySelector(".workspace-form") as HTMLFormElement | null)?.reset();
        } catch (e) { setError(e instanceof Error ? e.message : "Could not save client."); }
      });
    }}>
      <label>Client name *<input name="name" required maxLength={180} /></label>
      <label>Company<input name="company" maxLength={180} /></label>
      <div className="workspace-form-grid">
        <label>Email<input name="email" type="email" maxLength={254} /></label>
        <label>Phone<input name="phone" maxLength={40} /></label>
      </div>
      <label>Address<textarea name="address" rows={2} /></label>
      <label>Internal notes<textarea name="notes" rows={3} /></label>
      <button disabled={pending}>{pending ? "Saving…" : "Save client"}</button>
      {message && <p className="workspace-success">{message}</p>}
      {error && <p className="workspace-error">{error}</p>}
    </form>
  );
}
