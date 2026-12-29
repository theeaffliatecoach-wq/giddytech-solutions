import { listClients, listProjects } from "../../actions";
import { QuotationForm } from "./quotation-form";
export const dynamic="force-dynamic";
export default async function NewQuotationPage(){
 const [allClients,projects]=await Promise.all([listClients(),listProjects()]);
 const clients=allClients.filter(client=>client.status==="active");
 return <main className="dashboard-content workspace-page">
  <div className="dashboard-heading"><div><p className="dashboard-overline">COMMERCIAL</p><h1>New quotation</h1><p>Build an itemized proposal, optionally linked to a client project.</p></div></div>
  {clients.length===0?<section className="workspace-panel"><p className="workspace-empty">Add an active client before creating a quotation.</p></section>:<QuotationForm clients={clients.map(client=>({id:client.id,name:client.name}))} projects={projects.map(project=>({id:project.id,name:project.name,clientId:project.clientId}))}/>}
 </main>;
}
