import type { ReactNode } from "react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { requireDashboardAdmin } from "@/lib/admin-auth";
import { DashboardNav } from "./dashboard-nav";
import "./dashboard.css";
import "./workspace.css";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireDashboardAdmin();
  return <div className="dashboard-shell">
    <aside className="dashboard-sidebar">
      <Link className="dashboard-brand" href="/">GiddyTech <span>Solutions</span></Link>
      <p className="dashboard-nav-label">WORKSPACE</p>
      <DashboardNav />
      <div className="dashboard-sidebar-foot">PRIVATE ADMIN AREA</div>
    </aside>
    <div className="dashboard-main">
      <header className="dashboard-topbar">
        <div><span className="dashboard-overline">GIDDYTECH SOLUTIONS</span><strong>Management workspace</strong></div>
        <div className="dashboard-account"><span>{user.firstName || user.emailAddresses[0]?.emailAddress}</span><UserButton /></div>
      </header>
      {children}
    </div>
  </div>;
}
