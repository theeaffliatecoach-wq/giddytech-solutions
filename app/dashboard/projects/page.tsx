import { listProjects, listClients } from "../actions";
import { ProjectForm } from "./project-form";
export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const [records, clients] = await Promise.all([listProjects(), listClients()]);
  const clientNames = new Map(clients.map((client) => [client.id, client.name]));
  return <main className="dashboard-content workspace-page">
    <div className="dashboard-heading"><div><p className="dashboard-overline">DELIVERY</p><h1>Projects</h1><p>Track delivery work and link each project to a client.</p></div></div>
    <div className="workspace-columns">
      <section className="workspace-panel"><h2>Create a project</h2>{clients.length ? <ProjectForm clients={clients.map((client) => ({ id: client.id, name: client.name }))} /> : <p className="workspace-empty">Add a client before creating a project.</p>}</section>
      <section className="workspace-panel"><h2>Project register <span>{records.length}</span></h2>
        {records.length === 0 ? <p className="workspace-empty">No projects have been created yet.</p> : <div className="workspace-list">{records.map((project) => <article key={project.id}><div><strong>{project.name}</strong><small>{clientNames.get(project.clientId) || "Client record"}</small></div><span className="status-active">{project.status.replace("_", " ")}</span></article>)}</div>}
      </section>
    </div>
  </main>;
}
