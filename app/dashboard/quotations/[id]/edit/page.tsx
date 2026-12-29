import { notFound } from "next/navigation";
import { getQuotation, listClients, listProjects } from "../../../actions";
import { QuotationForm } from "../../new/quotation-form";
export const dynamic="force-dynamic";
export default async function EditQuotationPage({params}:{params:Promise<{id:string}>}){
 const {id}=await params;let quote;
 try{quote=await getQuotation(id);}catch{notFound();}
 const [allClients,projects]=await Promise.all([listClients(),listProjects()]);
 const clients=allClients.filter(client=>client.status==="active"||client.id===quote.clientId);
 return <main className="dashboard-content workspace-page">
  <div className="dashboard-heading"><div><p className="dashboard-overline">{quote.quoteNumber}</p><h1>Edit quotation</h1><p>Update draft scope, pricing, project association and line items.</p></div></div>
  <QuotationForm clients={clients.map(client=>({id:client.id,name:client.name}))} projects={projects.map(project=>({id:project.id,name:project.name,clientId:project.clientId}))} initial={{
   id:quote.id,clientId:quote.clientId,projectId:quote.projectId,title:quote.title,scope:quote.scope,currency:quote.currency,discount:quote.discount,tax:quote.tax,validUntil:quote.validUntil,terms:quote.terms,
   items:quote.items.map(item=>({description:item.description,quantity:item.quantity,unit:item.unit,unitPrice:item.unitPrice}))
  }}/>
 </main>;
}
