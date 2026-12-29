import Link from "next/link";

const overview = [
  { label: "Clients", value: "—", note: "Client records will appear here" },
  { label: "Quotations", value: "—", note: "Draft and sent quotations" },
  { label: "Active projects", value: "—", note: "Track work in progress" },
  { label: "Outstanding", value: "—", note: "Payments awaiting settlement" }
];

export default function DashboardPage() {
  return (
    <main className="dashboard-content">
      <div className="dashboard-heading">
        <div><p className="dashboard-overline">OVERVIEW</p><h1>Business dashboard</h1><p>Manage client relationships, quotations and project delivery from one private workspace.</p></div>
        <span className="dashboard-secure"><i /> Administrator access</span>
      </div>
      <section className="dashboard-metrics" aria-label="Business overview">
        {overview.map((item) => <article className="dashboard-metric" key={item.label}><span>{item.label}</span><strong>{item.value}</strong><small>{item.note}</small></article>)}
      </section>
      <section className="dashboard-welcome">
        <div><p className="dashboard-overline">WORKSPACE SETUP</p><h2>Your management workspace is ready for the next stage.</h2><p>Authentication and administrator-only access are in place. The next implementation stage adds persistent client records, quotation calculations, PDF proposals and project payment tracking.</p></div>
        <div className="dashboard-next"><span>01 / NEXT MODULE</span><strong>Client & quotation management</strong><small>Database-backed records · KSh and USD · Branded PDF output</small><Link href="/">View public portfolio ↗</Link></div>
      </section>
    </main>
  );
}
