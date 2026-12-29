import { listClients } from "../actions";
import { ClientForm } from "./client-form";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const records = await listClients();
  return <main className="dashboard-content workspace-page">
    <div className="dashboard-heading"><div><p className="dashboard-overline">RELATIONSHIPS</p><h1>Clients</h1><p>Maintain client contact records for quotations and projects.</p></div></div>
    <div className="workspace-columns">
      <section className="workspace-panel"><h2>Add a client</h2><ClientForm /></section>
      <section className="workspace-panel"><h2>Client records <span>{records.length}</span></h2>
        {records.length === 0 ? <p className="workspace-empty">No clients have been added yet.</p> : <div className="workspace-list">{records.map((client) => <article key={client.id}><div><strong>{client.name}</strong><small>{client.company || "Individual client"}</small></div><div className="workspace-contact">{client.email || "No email"}<small>{client.phone || ""}</small></div><span className={client.status === "active" ? "status-active" : "status-muted"}>{client.status}</span></article>)}</div>}
      </section>
    </div>
  </main>;
}
