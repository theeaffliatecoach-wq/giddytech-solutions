import { listProjects } from "../actions";
import { listClients } from "../actions";
export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const [records, clients] = await Promise.all([listProjects(), listClients()]);
  const clientNames = new Map(clients.map((client) => [client.id, client.name]));
  return <main className="dashboard-content workspace-page">
    <div className="dashboard-heading"><div><p className="dashboard-overline">DELIVERY</p><h1>Projects</h1><p>Project records are linked to clients and can be created alongside a quotation.</p></div></div>
    <section className="workspace-panel"><h2>Project register <span>{records.length}</span></h2>
      {records.length === 0 ? <p className="workspace-empty">No projects yet. Create a project from the quotation workflow after adding a client.</p> : <div className="workspace-list">{records.map((project) => <article key={project.id}><div><strong>{project.name}</strong><small>{clientNames.get(project.clientId) || "Client record"}</small></div><span className="status-active">{project.status.replace("_", " ")}</span></article>)}</div>}
    </section>
  </main>;
}
