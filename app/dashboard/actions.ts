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

const itemInput = z.object({
  description: z.string().trim().min(1).max(500),
  quantity: z.string().regex(/^\d+(\.\d{1,3})?$/).refine((value) => Number(value) > 0, "Quantity must be greater than zero"),
  unit: z.string().trim().min(1).max(40).default("item"),
  unitPrice: z.string().regex(/^\d+(\.\d{1,2})?$/)
});

const quotationInput = z.object({
  clientId: z.string().uuid(),
  projectId: z.string().uuid().optional().or(z.literal("")),
  title: z.string().trim().min(1).max(180),
  scope: z.string().max(20000).optional(),
  currency: z.enum(["KES", "USD"]),
  discount: z.string().regex(/^\d+(\.\d{1,2})?$/).default("0"),
  tax: z.string().regex(/^\d+(\.\d{1,2})?$/).default("0"),
  validUntil: z.string().optional().refine((value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value), "Invalid validity date"),
  terms: z.string().max(12000).optional(),
  items: z.array(itemInput).min(1).max(100)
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

export async function listClients() {
  await assertDashboardAdmin();
  return getDb().select().from(clients).orderBy(desc(clients.createdAt));
}

export async function saveClient(input: unknown, clientId?: string) {
  const admin = await assertDashboardAdmin();
  const data = clientInput.parse(input);
  const values = {
    name: data.name,
    company: data.company || null,
    email: data.email || null,
    phone: data.phone || null,
    address: data.address || null,
    notes: data.notes || null,
    updatedAt: new Date()
  };
  const db = getDb();

  if (clientId) {
    z.string().uuid().parse(clientId);
    const [updated] = await db.update(clients).set(values).where(eq(clients.id, clientId)).returning();
    if (!updated) throw new Error("Client not found");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/clients");
    return updated;
  }

  const [created] = await db.insert(clients).values({ ...values, createdBy: admin.id }).returning();
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/clients");
  return created;
}

export async function archiveClient(clientId: string) {
  await assertDashboardAdmin();
  const id = z.string().uuid().parse(clientId);
  const [updated] = await getDb().update(clients).set({ status: "archived", updatedAt: new Date() }).where(eq(clients.id, id)).returning({ id: clients.id });
  if (!updated) throw new Error("Client not found");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/clients");
}

export async function listProjects() {
  await assertDashboardAdmin();
  return getDb().select().from(projects).orderBy(desc(projects.createdAt));
}

export async function createProject(input: { clientId: string; name: string; description?: string; startDate?: string; dueDate?: string }) {
  const admin = await assertDashboardAdmin();
  const data = z.object({
    clientId: z.string().uuid(),
    name: z.string().trim().min(1).max(180),
    description: z.string().max(10000).optional(),
    startDate: z.string().optional(),
    dueDate: z.string().optional()
  }).parse(input);
  const [project] = await getDb().insert(projects).values({
    clientId: data.clientId, name: data.name, description: data.description || null,
    startDate: data.startDate || null, dueDate: data.dueDate || null, createdBy: admin.id
  }).returning();
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/projects");
  return project;
}

export async function listQuotations() {
  await assertDashboardAdmin();
  return getDb().select().from(quotations).orderBy(desc(quotations.createdAt));
}

export async function createQuotation(input: unknown) {
  const admin = await assertDashboardAdmin();
  const data = quotationInput.parse(input);
  const subtotalCents = data.items.reduce((sum, item) => sum + lineCents(item.quantity, item.unitPrice), 0n);
  const discountCents = cents(data.discount);
  const taxCents = cents(data.tax);
  if (discountCents > subtotalCents) throw new Error("Discount cannot exceed subtotal");
  const totalCents = subtotalCents - discountCents + taxCents;
  if (totalCents < 0n) throw new Error("Quotation total cannot be negative");

  const quoteNumber = `GTS-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  const db = getDb();
  if (data.projectId) {
    const [project] = await db.select({ clientId: projects.clientId }).from(projects).where(eq(projects.id, data.projectId)).limit(1);
    if (!project || project.clientId !== data.clientId) throw new Error("Selected project does not belong to this client");
  }

  const created = await db.transaction(async (tx) => {
    const [quote] = await tx.insert(quotations).values({
      quoteNumber, clientId: data.clientId, projectId: data.projectId || null,
      title: data.title, scope: data.scope || null, currency: data.currency,
      subtotal: money(subtotalCents), discount: money(discountCents), tax: money(taxCents),
      total: money(totalCents), validUntil: data.validUntil || null,
      terms: data.terms || null, createdBy: admin.id
    }).returning();

    await tx.insert(quotationItems).values(data.items.map((item, index) => ({
      quotationId: quote.id, description: item.description, quantity: item.quantity,
      unit: item.unit, unitPrice: item.unitPrice,
      lineTotal: money(lineCents(item.quantity, item.unitPrice)), sortOrder: index
    })));

    // Default commercial schedule: 50% commencement, 30% milestone approval, 20% handover.
    const first = (totalCents * 50n + 50n) / 100n;
    const second = (totalCents * 30n + 50n) / 100n;
    const final = totalCents - first - second;
    await tx.insert(paymentMilestones).values([
      { quotationId: quote.id, projectId: data.projectId || null, label: "Project commencement", percentage: "50.00", amount: money(first), sortOrder: 0 },
      { quotationId: quote.id, projectId: data.projectId || null, label: "Design and development milestone approval", percentage: "30.00", amount: money(second), sortOrder: 1 },
      { quotationId: quote.id, projectId: data.projectId || null, label: "Final handover and launch", percentage: "20.00", amount: money(final), sortOrder: 2 }
    ]);
    return quote;
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/quotations");
  return created;
}

export async function getQuotation(quotationId: string) {
  await assertDashboardAdmin();
  const id = z.string().uuid().parse(quotationId);
  const db = getDb();
  const [quote] = await db.select().from(quotations).where(eq(quotations.id, id)).limit(1);
  if (!quote) throw new Error("Quotation not found");
  const items = await db.select().from(quotationItems).where(eq(quotationItems.quotationId, id)).orderBy(quotationItems.sortOrder);
  const milestones = await db.select().from(paymentMilestones).where(eq(paymentMilestones.quotationId, id)).orderBy(paymentMilestones.sortOrder);
  return { ...quote, items, milestones };
}


export async function updateQuotation(quotationId: string, input: unknown) {
  await assertDashboardAdmin();
  const id = z.string().uuid().parse(quotationId);
  const data = quotationInput.parse(input);
  const subtotalCents = data.items.reduce((sum, item) => sum + lineCents(item.quantity, item.unitPrice), 0n);
  const discountCents = cents(data.discount);
  const taxCents = cents(data.tax);
  if (discountCents > subtotalCents) throw new Error("Discount cannot exceed subtotal");
  const totalCents = subtotalCents - discountCents + taxCents;
  if (totalCents < 0n) throw new Error("Quotation total cannot be negative");
  const db = getDb();
  if (data.projectId) {
    const [project] = await db.select({ clientId: projects.clientId }).from(projects).where(eq(projects.id, data.projectId)).limit(1);
    if (!project || project.clientId !== data.clientId) throw new Error("Selected project does not belong to this client");
  }

  await db.transaction(async (tx) => {
    const [existing] = await tx.select({ id: quotations.id, status: quotations.status }).from(quotations).where(eq(quotations.id, id)).limit(1);
    if (!existing) throw new Error("Quotation not found");
    if (existing.status !== "draft") throw new Error("Only draft quotations can be edited. Create a revised quotation instead.");
    await tx.update(quotations).set({
      clientId: data.clientId, projectId: data.projectId || null, title: data.title,
      scope: data.scope || null, currency: data.currency,
      subtotal: money(subtotalCents), discount: money(discountCents), tax: money(taxCents),
      total: money(totalCents), validUntil: data.validUntil || null,
      terms: data.terms || null, updatedAt: new Date()
    }).where(eq(quotations.id, id));
    await tx.delete(quotationItems).where(eq(quotationItems.quotationId, id));
    await tx.insert(quotationItems).values(data.items.map((item, index) => ({
      quotationId: id, description: item.description, quantity: item.quantity,
      unit: item.unit, unitPrice: item.unitPrice,
      lineTotal: money(lineCents(item.quantity, item.unitPrice)), sortOrder: index
    })));
    const first = (totalCents * 50n + 50n) / 100n;
    const second = (totalCents * 30n + 50n) / 100n;
    const final = totalCents - first - second;
    const existingMilestones = await tx.select({ status: paymentMilestones.status }).from(paymentMilestones).where(eq(paymentMilestones.quotationId, id));
    if (existingMilestones.some((milestone) => milestone.status === "paid")) {
      throw new Error("A quotation with recorded payments cannot be repriced. Create a revised quotation instead.");
    }
    await tx.delete(paymentMilestones).where(eq(paymentMilestones.quotationId, id));
    await tx.insert(paymentMilestones).values([
      { quotationId: id, projectId: data.projectId || null, label: "Project commencement", percentage: "50.00", amount: money(first), sortOrder: 0 },
      { quotationId: id, projectId: data.projectId || null, label: "Design and development milestone approval", percentage: "30.00", amount: money(second), sortOrder: 1 },
      { quotationId: id, projectId: data.projectId || null, label: "Final handover and launch", percentage: "20.00", amount: money(final), sortOrder: 2 }
    ]);
  });
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/quotations");
  revalidatePath(`/dashboard/quotations/${id}`);
}

export async function updateMilestoneStatus(milestoneId: string, status: "pending" | "paid" | "overdue" | "waived") {
  await assertDashboardAdmin();
  const id = z.string().uuid().parse(milestoneId);
  const safeStatus = z.enum(["pending", "paid", "overdue", "waived"]).parse(status);
  const db = getDb();
  const [current] = await db.select({ status: paymentMilestones.status }).from(paymentMilestones).where(eq(paymentMilestones.id, id)).limit(1);
  if (!current) throw new Error("Payment milestone not found");
  if (current.status === "paid" && safeStatus !== "paid") throw new Error("A recorded payment cannot be reversed from this dashboard.");
  const [updated] = await db.update(paymentMilestones).set({
    status: safeStatus, paidAt: safeStatus === "paid" ? new Date() : null, updatedAt: new Date()
  }).where(eq(paymentMilestones.id, id)).returning({ id: paymentMilestones.id });
  if (!updated) throw new Error("Payment milestone not found");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/projects");
  revalidatePath("/dashboard/quotations");
}
