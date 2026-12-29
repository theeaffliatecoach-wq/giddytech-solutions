import Link from "next/link";
import { listQuotations, listProjects } from "../actions";
export const dynamic="force-dynamic";
export default async function QuotationsPage(){
 const [records,projects]=await Promise.all([listQuotations(),listProjects()]);
 const projectNames=new Map(projects.map(project=>[project.id,project.name]));
 return <main className="dashboard-content workspace-page">
  <div className="dashboard-heading"><div><p className="dashboard-overline">COMMERCIAL</p><h1>Quotations</h1><p>Prepare and track client proposals in KSh or USD.</p></div><Link className="workspace-primary-link" href="/dashboard/quotations/new">Create quotation</Link></div>
  <section className="workspace-panel"><h2>Quotation register <span>{records.length}</span></h2>
   {records.length===0?<p className="workspace-empty">No quotations have been created yet.</p>:<div className="workspace-list">{records.map(quote=><article key={quote.id}>
    <div><Link href={"/dashboard/quotations/"+quote.id}><strong>{quote.quoteNumber} · {quote.title}</strong></Link><small>{quote.currency} {quote.total}{quote.projectId?" · "+(projectNames.get(quote.projectId)||"Linked project"):""}</small></div>
    <span className={quote.status==="accepted"?"status-active":"status-muted"}>{quote.status}</span>
   </article>)}</div>}
  </section>
 </main>;
}
