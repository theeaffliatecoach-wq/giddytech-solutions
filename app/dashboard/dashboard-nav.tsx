"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/clients", label: "Clients" },
  { href: "/dashboard/quotations", label: "Quotations" },
  { href: "/dashboard/projects", label: "Projects" }
];

export function DashboardNav() {
  const pathname = usePathname();
  return <nav aria-label="Dashboard navigation" className="dashboard-nav">
    {links.map((item) => {
      const active = item.href === "/dashboard" ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + "/");
      return <Link key={item.href} href={item.href} className={active ? "dashboard-nav-active" : "dashboard-nav-link"} aria-current={active ? "page" : undefined}>{item.label}</Link>;
    })}
  </nav>;
}
