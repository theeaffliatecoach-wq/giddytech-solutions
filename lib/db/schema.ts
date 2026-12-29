import { pgEnum, pgTable, uuid, varchar, text, timestamp, date, numeric, integer, index, uniqueIndex } from "drizzle-orm/pg-core";

export const currencyEnum = pgEnum("currency", ["KES", "USD"]);
export const clientStatusEnum = pgEnum("client_status", ["active", "archived"]);
export const projectStatusEnum = pgEnum("project_status", ["planned", "in_progress", "on_hold", "completed", "cancelled"]);
export const quotationStatusEnum = pgEnum("quotation_status", ["draft", "sent", "accepted", "rejected", "expired", "cancelled"]);
export const milestoneStatusEnum = pgEnum("milestone_status", ["pending", "paid", "overdue", "waived"]);

const timestamps = () => ({
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
});

export const clients = pgTable("clients", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 180 }).notNull(),
  company: varchar("company", { length: 180 }),
  email: varchar("email", { length: 254 }),
  phone: varchar("phone", { length: 40 }),
  address: text("address"),
  notes: text("notes"),
  status: clientStatusEnum("status").notNull().default("active"),
  createdBy: varchar("created_by", { length: 64 }).notNull(),
  ...timestamps()
}, (t) => [index("clients_name_idx").on(t.name), index("clients_email_idx").on(t.email)]);

export const projects = pgTable("projects", {
  id: uuid("id").defaultRandom().primaryKey(),
  clientId: uuid("client_id").notNull().references(() => clients.id, { onDelete: "restrict" }),
  name: varchar("name", { length: 180 }).notNull(),
  description: text("description"),
  status: projectStatusEnum("status").notNull().default("planned"),
  startDate: date("start_date"),
  dueDate: date("due_date"),
  createdBy: varchar("created_by", { length: 64 }).notNull(),
  ...timestamps()
}, (t) => [index("projects_client_id_idx").on(t.clientId), index("projects_status_idx").on(t.status)]);

export const quotations = pgTable("quotations", {
  id: uuid("id").defaultRandom().primaryKey(),
  quoteNumber: varchar("quote_number", { length: 40 }).notNull(),
  clientId: uuid("client_id").notNull().references(() => clients.id, { onDelete: "restrict" }),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
  title: varchar("title", { length: 180 }).notNull(),
  scope: text("scope"),
  currency: currencyEnum("currency").notNull(),
  status: quotationStatusEnum("status").notNull().default("draft"),
  subtotal: numeric("subtotal", { precision: 14, scale: 2 }).notNull().default("0"),
  discount: numeric("discount", { precision: 14, scale: 2 }).notNull().default("0"),
  tax: numeric("tax", { precision: 14, scale: 2 }).notNull().default("0"),
  total: numeric("total", { precision: 14, scale: 2 }).notNull().default("0"),
  validUntil: date("valid_until"),
  terms: text("terms"),
  createdBy: varchar("created_by", { length: 64 }).notNull(),
  ...timestamps()
}, (t) => [uniqueIndex("quotations_quote_number_uidx").on(t.quoteNumber), index("quotations_client_id_idx").on(t.clientId), index("quotations_status_idx").on(t.status), index("quotations_created_at_idx").on(t.createdAt)]);

export const quotationItems = pgTable("quotation_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  quotationId: uuid("quotation_id").notNull().references(() => quotations.id, { onDelete: "cascade" }),
  description: varchar("description", { length: 500 }).notNull(),
  quantity: numeric("quantity", { precision: 12, scale: 3 }).notNull(),
  unit: varchar("unit", { length: 40 }).notNull().default("item"),
  unitPrice: numeric("unit_price", { precision: 14, scale: 2 }).notNull(),
  lineTotal: numeric("line_total", { precision: 14, scale: 2 }).notNull(),
  sortOrder: integer("sort_order").notNull().default(0)
}, (t) => [index("quotation_items_quotation_id_idx").on(t.quotationId)]);

export const paymentMilestones = pgTable("payment_milestones", {
  id: uuid("id").defaultRandom().primaryKey(),
  quotationId: uuid("quotation_id").notNull().references(() => quotations.id, { onDelete: "cascade" }),
  projectId: uuid("project_id").references(() => projects.id, { onDelete: "set null" }),
  label: varchar("label", { length: 160 }).notNull(),
  percentage: numeric("percentage", { precision: 5, scale: 2 }),
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  dueDate: date("due_date"),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  status: milestoneStatusEnum("status").notNull().default("pending"),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps()
}, (t) => [index("payment_milestones_quotation_id_idx").on(t.quotationId), index("payment_milestones_project_id_idx").on(t.projectId), index("payment_milestones_status_idx").on(t.status)]);
