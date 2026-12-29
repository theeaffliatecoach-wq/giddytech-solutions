import { listClients } from "../../actions";
import { QuotationForm } from "./quotation-form";
export const dynamic = "force-dynamic";

export default async function NewQuotationPage() {
  const clients = await listClients();
  return <main className="dashboard-content workspace-page">
    <div className="dashboard-heading"><div><p className="dashboard-overline">COMMERCIAL</p><h1>New quotation</h1><p>Build an itemized proposal with an explicit currency and total.</p></div></div>
    {clients.length === 0 ? <section className="workspace-panel"><p className="workspace-empty">Add a client before creating a quotation.</p></section> : <QuotationForm clients={clients.map((client) => ({ id: client.id, name: client.name }))} />}
  </main>;
}
