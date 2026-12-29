import Link from "next/link";
import { notFound } from "next/navigation";
import { getQuotation, listClients } from "../../actions";
import { MilestoneStatus } from "./milestone-status";
export const dynamic = "force-dynamic";

export default async function QuotationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let quote;
  try { quote = await getQuotation(id); } catch { notFound(); }
  const clients = await listClients();
  const client = clients.find((record) => record.id === quote.clientId);
  return <main className="dashboard-content workspace-page">
    <div className="dashboard-heading"><div><p className="dashboard-overline">{quote.quoteNumber}</p><h1>{quote.title}</h1><p>{client?.name ?? "Client"} · {quote.currency} {quote.total} · {quote.status}</p></div>
      <div className="workspace-actions"><Link className="workspace-primary-link" href={`/dashboard/quotations/${id}/edit`}>Edit quotation</Link><a className="workspace-primary-link" href={`/api/dashboard/quotations/${id}/pdf`}>Download PDF</a></div>
    </div>
    <section className="workspace-panel"><h2>Quotation items</h2><div className="workspace-list">{quote.items.map((item) => <article key={item.id}><div><strong>{item.description}</strong><small>{item.quantity} {item.unit} × {quote.currency} {item.unitPrice}</small></div><strong>{quote.currency} {item.lineTotal}</strong></article>)}</div>
      <div className="workspace-total">Total <strong>{quote.currency} {quote.total}</strong></div>
    </section>
    <section className="workspace-panel workspace-milestones"><h2>Payment milestones</h2>{quote.milestones.map((milestone) => <article key={milestone.id}><div><strong>{milestone.label}</strong><small>{milestone.percentage ?? "—"}% · <MilestoneStatus id={milestone.id} current={milestone.status} /></small></div><strong>{quote.currency} {milestone.amount}</strong></article>)}</section>
    {quote.terms && <section className="workspace-panel"><h2>Terms and conditions</h2><p>{quote.terms}</p></section>}
  </main>;
}
