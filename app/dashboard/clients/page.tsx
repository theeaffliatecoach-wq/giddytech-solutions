import { listClients } from "../actions";
import { ClientForm } from "./client-form";
export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const records = await listClients();
  return <main className="dashboard-content workspace-page">
    <div className="dashboard-heading"><div><p className="dashboard-overline">RELATIONSHIPS</p><h1>Clients</h1><p>Maintain client contact records for quotations and projects. Archived records remain available for historical reference.</p></div></div>
    <div className="workspace-columns">
      <section className="workspace-panel"><h2>Add a client</h2><ClientForm /></section>
      <section className="workspace-panel"><h2>Client records <span>{records.length}</span></h2>
        {records.length === 0 ? <p className="workspace-empty">No clients have been added yet.</p> : <div className="workspace-list">{records.map((client) => <article key={client.id} className="workspace-record">
          <div><strong>{client.name}</strong><small>{client.company || "Individual client"}</small><small>{client.email || "No email"} · {client.phone || "No phone"}</small></div>
          <div className="workspace-contact"><span className={client.status === "active" ? "status-active" : "status-muted"}>{client.status}</span><details><summary>Edit record</summary><ClientForm initial={{...client,status:client.status}} /></details></div>
        </article>)}</div>}
      </section>
    </div>
  </main>;
}
