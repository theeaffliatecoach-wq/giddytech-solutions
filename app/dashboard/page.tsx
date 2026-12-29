import Link from "next/link";
import { getDashboardMetrics } from "./actions";
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const metrics = await getDashboardMetrics();
  const overview = [
    { label: "Active clients", value: String(metrics.clients), note: "Current client records" },
    { label: "Quotations", value: String(metrics.quotations), note: "All quotation statuses" },
    { label: "Active projects", value: String(metrics.activeProjects), note: "Planned and in progress" },
    { label: "Outstanding", value: `KSh ${metrics.outstandingKES} · USD ${metrics.outstandingUSD}`, note: "Pending and overdue milestones" }
  ];
  return <main className="dashboard-content">
    <div className="dashboard-heading">
      <div><p className="dashboard-overline">OVERVIEW</p><h1>Business dashboard</h1><p>Manage client relationships, quotations and project delivery from one private workspace.</p></div>
      <span className="dashboard-secure"><i /> Administrator access</span>
    </div>
    <section className="dashboard-metrics" aria-label="Business overview">
      {overview.map((item) => <article className="dashboard-metric" key={item.label}><span>{item.label}</span><strong className={item.label === "Outstanding" ? "dashboard-metric-amount" : ""}>{item.value}</strong><small>{item.note}</small></article>)}
    </section>
    <section className="dashboard-welcome">
      <div><p className="dashboard-overline">BUSINESS OPERATIONS</p><h2>Your management workspace is operational.</h2><p>Manage client records, prepare quotations in KSh or USD, monitor project delivery and track payment milestones from one private workspace.</p></div>
      <div className="dashboard-next"><span>QUICK ACTIONS</span><strong>Manage your business</strong><small>Keep client information, project progress and commercial records up to date.</small><Link href="/dashboard/quotations/new">Create a quotation →</Link><Link href="/dashboard/clients">Manage clients →</Link></div>
    </section>
  </main>;
}
