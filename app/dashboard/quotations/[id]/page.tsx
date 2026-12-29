import Link from "next/link";
import { notFound } from "next/navigation";
import { getQuotation, listClients, listProjects } from "../../actions";
import { MilestoneStatus } from "./milestone-status";
import { QuotationStatus } from "./quotation-status";
export const dynamic="force-dynamic";
export default async function QuotationDetailPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;let quote;
 try{quote=await getQuotation(id);}catch{notFound();}
 const [clients,projects]=await Promise.all([listClients(),listProjects()]);
 const client=clients.find(record=>record.id===quote.clientId);
 const project=projects.find(record=>record.id===quote.projectId);
 return <main className="dashboard-content workspace-page">
  <div className="dashboard-heading"><div><p className="dashboard-overline">{quote.quoteNumber}</p><h1>{quote.title}</h1><p>{client?.name??"Client"} · {quote.currency} {quote.total}</p><QuotationStatus id={id} current={quote.status}/></div>
   <div className="workspace-actions">{quote.status==="draft"&&<Link className="workspace-primary-link" href={"/dashboard/quotations/"+id+"/edit"}>Edit quotation</Link>}<a className="workspace-primary-link" href={"/api/dashboard/quotations/"+id+"/pdf"}>Download PDF</a></div>
  </div>
  {project&&<section className="workspace-panel"><h2>Linked project</h2><p>{project.name} · {project.status.replaceAll("_"," ")}</p></section>}
  <section className="workspace-panel"><h2>Quotation items</h2><div className="workspace-list">{quote.items.map(item=><article key={item.id}><div><strong>{item.description}</strong><small>{item.quantity} {item.unit} × {quote.currency} {item.unitPrice}</small></div><strong>{quote.currency} {item.lineTotal}</strong></article>)}</div>
   <div className="workspace-total">Subtotal <strong>{quote.currency} {quote.subtotal}</strong></div>
   {Number(quote.discount)>0&&<div className="workspace-total">Discount <strong>−{quote.currency} {quote.discount}</strong></div>}
   {Number(quote.tax)>0&&<div className="workspace-total">Tax <strong>{quote.currency} {quote.tax}</strong></div>}
   <div className="workspace-total">Total <strong>{quote.currency} {quote.total}</strong></div>
  </section>
  <section className="workspace-panel workspace-milestones"><h2>Payment milestones</h2>{quote.milestones.map(milestone=><article key={milestone.id}><div><strong>{milestone.label}</strong><small>{milestone.percentage??"—"}% · <MilestoneStatus id={milestone.id} current={milestone.status}/></small></div><strong>{quote.currency} {milestone.amount}</strong></article>)}</section>
  {quote.terms&&<section className="workspace-panel"><h2>Terms and conditions</h2><p>{quote.terms}</p></section>}
 </main>;
}
