"use server";

import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assertDashboardAdmin } from "@/lib/admin-auth";
import { getDb } from "@/lib/db";
import { clients, projects, quotations, quotationItems, paymentMilestones } from "@/lib/db/schema";

const clientInput = z.object({
  name: z.string().trim().min(1).max(180),
  company: z.string().trim().max(180).optional(),
  email: z.string().trim().email().max(254).optional().or(z.literal("")),
  phone: z.string().trim().max(40).optional(),
  address: z.string().trim().max(4000).optional(),
  notes: z.string().trim().max(10000).optional()
});
const projectInput = z.object({
  clientId: z.string().uuid(), name: z.string().trim().min(1).max(180),
  description: z.string().max(10000).optional(), startDate: z.string().optional(),
  dueDate: z.string().optional(), status: z.enum(["planned","in_progress","on_hold","completed","cancelled"]).optional()
});
const itemInput = z.object({
  description: z.string().trim().min(1).max(500),
  quantity: z.string().regex(/^\\d+(\\.\\d{1,3})?$/).refine((value) => Number(value) > 0, "Quantity must be greater than zero"),
  unit: z.string().trim().min(1).max(40).default("item"),
  unitPrice: z.string().regex(/^\\d+(\\.\\d{1,2})?$/)
});
const quotationInput = z.object({
  clientId: z.string().uuid(), projectId: z.string().uuid().optional().or(z.literal("")),
  title: z.string().trim().min(1).max(180), scope: z.string().max(20000).optional(),
  currency: z.enum(["KES", "USD"]),
  discount: z.string().regex(/^\\d+(\\.\\d{1,2})?$/).default("0"),
  tax: z.string().regex(/^\\d+(\\.\\d{1,2})?$/).default("0"),
  validUntil: z.string().optional().refine((value) => !value || /^\\d{4}-\\d{2}-\\d{2}$/.test(value), "Invalid validity date"),
  terms: z.string().max(12000).optional(), items: z.array(itemInput).min(1).max(100)
});
function cents(value: string): bigint {
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole) * 100n + BigInt((fraction + "00").slice(0, 2));
}
function lineCents(quantity: string, unitPrice: string): bigint {
  const [whole, fraction = ""] = quantity.split(".");
  const thousandths = BigInt(whole) * 1000n + BigInt((fraction + "000").slice(0, 3));
  return (thousandths * cents(unitPrice) + 500n) / 1000n;
}
function money(value: bigint): string {
  return (value / 100n).toString() + "." + (value % 100n).toString().padStart(2, "0");
}

export async function getDashboardMetrics() {
  await assertDashboardAdmin();
  const db = getDb();
  const [clientRows, quoteRows, projectRows, milestoneRows] = await Promise.all([
    db.select({ status: clients.status }).from(clients),
    db.select({ status: quotations.status }).from(quotations),
    db.select({ status: projects.status }).from(projects),
    db.select({ amount: paymentMilestones.amount, status: paymentMilestones.status, currency: quotations.currency })
      .from(paymentMilestones).innerJoin(quotations, eq(paymentMilestones.quotationId, quotations.id))
  ]);
  const outstanding = { KES: 0n, USD: 0n };
  for (const row of milestoneRows) {
    if (row.status === "pending" || row.status === "overdue") outstanding[row.currency] += cents(row.amount);
  }
  return {
    clients: clientRows.filter((row) => row.status === "active").length,
    quotations: quoteRows.length,
    activeProjects: projectRows.filter((row) => row.status === "planned" || row.status === "in_progress").length,
    outstandingKES: money(outstanding.KES),
    outstandingUSD: money(outstanding.USD)
  };
}

export async function listClients() {
  await assertDashboardAdmin();
  return getDb().select().from(clients).orderBy(desc(clients.createdAt));
}
export async function saveClient(input: unknown, clientId?: string) {
  const admin = await assertDashboardAdmin();
  const data = clientInput.parse(input);
  const values = { name: data.name, company: data.company || null, email: data.email || null,
    phone: data.phone || null, address: data.address || null, notes: data.notes || null, updatedAt: new Date() };
  const db = getDb();
  if (clientId) {
    const id = z.string().uuid().parse(clientId);
    const [updated] = await db.update(clients).set(values).where(eq(clients.id, id)).returning();
    if (!updated) throw new Error("Client not found");
    revalidatePath("/dashboard"); revalidatePath("/dashboard/clients");
    return updated;
  }
  const [created] = await db.insert(clients).values({ ...values, createdBy: admin.id }).returning();
  revalidatePath("/dashboard"); revalidatePath("/dashboard/clients");
  return created;
}
export async function setClientStatus(clientId: string, status: "active" | "archived") {
  await assertDashboardAdmin();
  const id = z.string().uuid().parse(clientId);
  const safeStatus = z.enum(["active", "archived"]).parse(status);
  const [updated] = await getDb().update(clients).set({ status: safeStatus, updatedAt: new Date() })
    .where(eq(clients.id, id)).returning({ id: clients.id });
  if (!updated) throw new Error("Client not found");
  revalidatePath("/dashboard"); revalidatePath("/dashboard/clients");
}
export async function archiveClient(clientId: string) {
  return setClientStatus(clientId, "archived");
}

export async function listProjects() {
  await assertDashboardAdmin();
  return getDb().select().from(projects).orderBy(desc(projects.createdAt));
}
export async function saveProject(input: unknown, projectId?: string) {
  const admin = await assertDashboardAdmin();
  const data = projectInput.parse(input);
  const [client] = await getDb().select({ id: clients.id, status: clients.status }).from(clients).where(eq(clients.id, data.clientId)).limit(1);
  if (!client || client.status !== "active") throw new Error("Select an active client");
  const values = { clientId: data.clientId, name: data.name, description: data.description || null,
    startDate: data.startDate || null, dueDate: data.dueDate || null, status: data.status ?? "planned" as const, updatedAt: new Date() };
  if (projectId) {
    const id = z.string().uuid().parse(projectId);
    const [updated] = await getDb().update(projects).set(values).where(eq(projects.id, id)).returning();
    if (!updated) throw new Error("Project not found");
    revalidatePath("/dashboard"); revalidatePath("/dashboard/projects");
    return updated;
  }
  const [created] = await getDb().insert(projects).values({ ...values, createdBy: admin.id }).returning();
  revalidatePath("/dashboard"); revalidatePath("/dashboard/projects");
  return created;
}
export async function createProject(input: unknown) { return saveProject(input); }

export async function listQuotations() {
  await assertDashboardAdmin();
  return getDb().select().from(quotations).orderBy(desc(quotations.createdAt));
}
function calculateQuote(data: z.infer<typeof quotationInput>) {
  const subtotal = data.items.reduce((sum, item) => sum + lineCents(item.quantity, item.unitPrice), 0n);
  const discount = cents(data.discount), tax = cents(data.tax);
  if (discount > subtotal) throw new Error("Discount cannot exceed subtotal");
  const total = subtotal - discount + tax;
  if (total < 0n) throw new Error("Quotation total cannot be negative");
  return { subtotal, discount, tax, total };
}
async function assertProjectBelongsToClient(projectId: string | undefined, clientId: string) {
  if (!projectId) return;
  const [project] = await getDb().select({ clientId: projects.clientId }).from(projects).where(eq(projects.id, projectId)).limit(1);
  if (!project || project.clientId !== clientId) throw new Error("Selected project does not belong to this client");
}
function milestoneValues(quotationId: string, projectId: string | undefined, total: bigint) {
  const first = (total * 50n + 50n) / 100n, second = (total * 30n + 50n) / 100n;
  return [
    { quotationId, projectId: projectId || null, label: "Project commencement", percentage: "50.00", amount: money(first), sortOrder: 0 },
    { quotationId, projectId: projectId || null, label: "Design and development milestone approval", percentage: "30.00", amount: money(second), sortOrder: 1 },
    { quotationId, projectId: projectId || null, label: "Final handover and launch", percentage: "20.00", amount: money(total - first - second), sortOrder: 2 }
  ];
}
export async function createQuotation(input: unknown) {
  const admin = await assertDashboardAdmin(), data = quotationInput.parse(input);
  const totals = calculateQuote(data);
  await assertProjectBelongsToClient(data.projectId || undefined, data.clientId);
  const quoteNumber = `GTS-${new Date().toISOString().slice(0,10).replaceAll("-","")}-${crypto.randomUUID().slice(0,6).toUpperCase()}`;
  const created = await getDb().transaction(async (tx) => {
    const [quote] = await tx.insert(quotations).values({ quoteNumber, clientId: data.clientId, projectId: data.projectId || null,
      title: data.title, scope: data.scope || null, currency: data.currency, subtotal: money(totals.subtotal),
      discount: money(totals.discount), tax: money(totals.tax), total: money(totals.total),
      validUntil: data.validUntil || null, terms: data.terms || null, createdBy: admin.id }).returning();
    await tx.insert(quotationItems).values(data.items.map((item,index) => ({ quotationId: quote.id, description: item.description,
      quantity: item.quantity, unit: item.unit, unitPrice: item.unitPrice, lineTotal: money(lineCents(item.quantity,item.unitPrice)), sortOrder: index })));
    await tx.insert(paymentMilestones).values(milestoneValues(quote.id, data.projectId || undefined, totals.total));
    return quote;
  });
  revalidatePath("/dashboard"); revalidatePath("/dashboard/quotations");
  return created;
}
export async function getQuotation(quotationId: string) {
  await assertDashboardAdmin();
  const id = z.string().uuid().parse(quotationId), db = getDb();
  const [quote] = await db.select().from(quotations).where(eq(quotations.id,id)).limit(1);
  if (!quote) throw new Error("Quotation not found");
  const [items, milestones] = await Promise.all([
    db.select().from(quotationItems).where(eq(quotationItems.quotationId,id)).orderBy(quotationItems.sortOrder),
    db.select().from(paymentMilestones).where(eq(paymentMilestones.quotationId,id)).orderBy(paymentMilestones.sortOrder)
  ]);
  return { ...quote, items, milestones };
}
export async function updateQuotation(quotationId: string, input: unknown) {
  await assertDashboardAdmin();
  const id = z.string().uuid().parse(quotationId), data = quotationInput.parse(input), totals = calculateQuote(data);
  await assertProjectBelongsToClient(data.projectId || undefined, data.clientId);
  await getDb().transaction(async (tx) => {
    const [existing] = await tx.select({ status: quotations.status }).from(quotations).where(eq(quotations.id,id)).for("update").limit(1);
    if (!existing) throw new Error("Quotation not found");
    if (existing.status !== "draft") throw new Error("Only draft quotations can be edited. Create a revised quotation instead.");
    const paid = await tx.select({ id: paymentMilestones.id }).from(paymentMilestones)
      .where(eq(paymentMilestones.quotationId,id)).then(rows => rows.filter(row => row.id));
    const statuses = await tx.select({ status: paymentMilestones.status }).from(paymentMilestones).where(eq(paymentMilestones.quotationId,id));
    if (statuses.some(row => row.status === "paid")) throw new Error("A quotation with recorded payments cannot be repriced. Create a revised quotation instead.");
    await tx.update(quotations).set({ clientId:data.clientId, projectId:data.projectId || null, title:data.title,
      scope:data.scope || null, currency:data.currency, subtotal:money(totals.subtotal), discount:money(totals.discount),
      tax:money(totals.tax), total:money(totals.total), validUntil:data.validUntil || null, terms:data.terms || null,
      updatedAt:new Date() }).where(eq(quotations.id,id));
    await tx.delete(quotationItems).where(eq(quotationItems.quotationId,id));
    await tx.insert(quotationItems).values(data.items.map((item,index) => ({ quotationId:id, description:item.description,
      quantity:item.quantity, unit:item.unit, unitPrice:item.unitPrice, lineTotal:money(lineCents(item.quantity,item.unitPrice)), sortOrder:index })));
    await tx.delete(paymentMilestones).where(eq(paymentMilestones.quotationId,id));
    await tx.insert(paymentMilestones).values(milestoneValues(id,data.projectId || undefined,totals.total));
  });
  revalidatePath("/dashboard"); revalidatePath("/dashboard/quotations"); revalidatePath(`/dashboard/quotations/${id}`);
}
export async function updateQuotationStatus(quotationId: string, status: "draft" | "sent" | "accepted" | "rejected" | "expired" | "cancelled") {
  await assertDashboardAdmin();
  const id = z.string().uuid().parse(quotationId), next = z.enum(["draft","sent","accepted","rejected","expired","cancelled"]).parse(status);
  await getDb().transaction(async (tx) => {
    const [current] = await tx.select({ status: quotations.status }).from(quotations).where(eq(quotations.id,id)).for("update").limit(1);
    if (!current) throw new Error("Quotation not found");
    const allowed: Record<string,string[]> = { draft:["sent","cancelled"], sent:["accepted","rejected","expired","cancelled"], accepted:["cancelled"], rejected:[], expired:[], cancelled:[] };
    if (current.status !== next && !allowed[current.status].includes(next)) throw new Error(`Status cannot move from ${current.status} to ${next}.`);
    await tx.update(quotations).set({ status:next, updatedAt:new Date() }).where(eq(quotations.id,id));
  });
  revalidatePath("/dashboard"); revalidatePath("/dashboard/quotations"); revalidatePath(`/dashboard/quotations/${id}`);
}
export async function updateMilestoneStatus(milestoneId: string, status: "pending" | "paid" | "overdue" | "waived") {
  await assertDashboardAdmin();
  const id = z.string().uuid().parse(milestoneId), next = z.enum(["pending","paid","overdue","waived"]).parse(status);
  await getDb().transaction(async (tx) => {
    const [current] = await tx.select({ status:paymentMilestones.status }).from(paymentMilestones).where(eq(paymentMilestones.id,id)).for("update").limit(1);
    if (!current) throw new Error("Payment milestone not found");
    if (current.status === "paid" && next !== "paid") throw new Error("A recorded payment cannot be reversed from this dashboard.");
    await tx.update(paymentMilestones).set({ status:next, paidAt:next === "paid" ? new Date() : current.status === "paid" ? undefined : null, updatedAt:new Date() }).where(eq(paymentMilestones.id,id));
  });
  revalidatePath("/dashboard"); revalidatePath("/dashboard/projects"); revalidatePath("/dashboard/quotations");
}
