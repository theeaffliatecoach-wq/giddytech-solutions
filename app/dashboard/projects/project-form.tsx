"use client";

import { useState, useTransition } from "react";
import { createProject } from "../actions";

type Client = { id: string; name: string };

export function ProjectForm({ clients }: { clients: Client[] }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  return <form className="workspace-form" onSubmit={(event) => {
    event.preventDefault(); setError(""); setMessage("");
    const form = new FormData(event.currentTarget);
    const input = {
      clientId: String(form.get("clientId")), name: String(form.get("name")),
      description: String(form.get("description") || ""),
      startDate: String(form.get("startDate") || ""), dueDate: String(form.get("dueDate") || "")
    };
    startTransition(async () => {
      try { await createProject(input); setMessage("Project created."); (event.target as HTMLFormElement).reset(); }
      catch (e) { setError(e instanceof Error ? e.message : "Could not create project."); }
    });
  }}>
    <label>Client *<select name="clientId" required>{clients.map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}</select></label>
    <label>Project name *<input name="name" required maxLength={180} /></label>
    <label>Description<textarea name="description" rows={3} /></label>
    <div className="workspace-form-grid"><label>Start date<input type="date" name="startDate" /></label><label>Due date<input type="date" name="dueDate" /></label></div>
    <button disabled={pending}>{pending ? "Creating…" : "Create project"}</button>
    {message && <p className="workspace-success">{message}</p>}{error && <p className="workspace-error">{error}</p>}
  </form>;
}
