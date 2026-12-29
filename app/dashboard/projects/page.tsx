import { listProjects, listClients } from "../actions";
import { ProjectForm } from "./project-form";
export const dynamic = "force-dynamic";
export default async function ProjectsPage() {
 const [records,allClients]=await Promise.all([listProjects(),listClients()]);
 const clients=allClients.filter(client=>client.status==="active");
 const clientNames=new Map(allClients.map(client=>[client.id,client.name]));
 return <main className="dashboard-content workspace-page">
  <div className="dashboard-heading"><div><p className="dashboard-overline">DELIVERY</p><h1>Projects</h1><p>Manage project ownership, delivery dates and progress statuses.</p></div></div>
  <div className="workspace-columns">
   <section className="workspace-panel"><h2>Create a project</h2>{clients.length?<ProjectForm clients={clients.map(client=>({id:client.id,name:client.name}))}/>:<p className="workspace-empty">Add an active client before creating a project.</p>}</section>
   <section className="workspace-panel"><h2>Project register <span>{records.length}</span></h2>
    {records.length===0?<p className="workspace-empty">No projects have been created yet.</p>:<div className="workspace-list">{records.map(project=><article key={project.id} className="workspace-record">
     <div><strong>{project.name}</strong><small>{clientNames.get(project.clientId)||"Client record"}</small><small>{project.startDate?"Start "+project.startDate:"Start date not set"} · {project.dueDate?"Due "+project.dueDate:"No due date"}</small></div>
     <div className="workspace-contact"><span className={project.status==="completed"?"status-active":"status-muted"}>{project.status.replaceAll("_"," ")}</span><details><summary>Edit project</summary><ProjectForm clients={allClients.map(client=>({id:client.id,name:client.name}))} initial={{...project,status:project.status}}/></details></div>
    </article>)}</div>}
   </section>
  </div>
 </main>;
}
