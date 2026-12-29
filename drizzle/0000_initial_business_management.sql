CREATE TYPE "currency" AS ENUM('KES', 'USD');
--> statement-breakpoint
CREATE TYPE "client_status" AS ENUM('active', 'archived');
--> statement-breakpoint
CREATE TYPE "project_status" AS ENUM('planned', 'in_progress', 'on_hold', 'completed', 'cancelled');
--> statement-breakpoint
CREATE TYPE "quotation_status" AS ENUM('draft', 'sent', 'accepted', 'rejected', 'expired', 'cancelled');
--> statement-breakpoint
CREATE TYPE "milestone_status" AS ENUM('pending', 'paid', 'overdue', 'waived');
--> statement-breakpoint
CREATE TABLE "clients" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "name" varchar(180) NOT NULL, "company" varchar(180), "email" varchar(254),
  "phone" varchar(40), "address" text, "notes" text,
  "status" "client_status" DEFAULT 'active' NOT NULL, "created_by" varchar(64) NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "clients_name_idx" ON "clients" ("name");
--> statement-breakpoint
CREATE INDEX "clients_email_idx" ON "clients" ("email");
--> statement-breakpoint
CREATE TABLE "projects" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "client_id" uuid NOT NULL REFERENCES "clients"("id") ON DELETE restrict,
  "name" varchar(180) NOT NULL, "description" text,
  "status" "project_status" DEFAULT 'planned' NOT NULL,
  "start_date" date, "due_date" date, "created_by" varchar(64) NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "projects_client_id_idx" ON "projects" ("client_id");
--> statement-breakpoint
CREATE INDEX "projects_status_idx" ON "projects" ("status");
--> statement-breakpoint
CREATE TABLE "quotations" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "quote_number" varchar(40) NOT NULL,
  "client_id" uuid NOT NULL REFERENCES "clients"("id") ON DELETE restrict,
  "project_id" uuid REFERENCES "projects"("id") ON DELETE set null,
  "title" varchar(180) NOT NULL, "scope" text, "currency" "currency" NOT NULL,
  "status" "quotation_status" DEFAULT 'draft' NOT NULL,
  "subtotal" numeric(14,2) DEFAULT '0' NOT NULL, "discount" numeric(14,2) DEFAULT '0' NOT NULL,
  "tax" numeric(14,2) DEFAULT '0' NOT NULL, "total" numeric(14,2) DEFAULT '0' NOT NULL,
  "valid_until" date, "terms" text, "created_by" varchar(64) NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "quotations_quote_number_uidx" ON "quotations" ("quote_number");
--> statement-breakpoint
CREATE INDEX "quotations_client_id_idx" ON "quotations" ("client_id");
--> statement-breakpoint
CREATE INDEX "quotations_status_idx" ON "quotations" ("status");
--> statement-breakpoint
CREATE INDEX "quotations_created_at_idx" ON "quotations" ("created_at");
--> statement-breakpoint
CREATE TABLE "quotation_items" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "quotation_id" uuid NOT NULL REFERENCES "quotations"("id") ON DELETE cascade,
  "description" varchar(500) NOT NULL, "quantity" numeric(12,3) NOT NULL,
  "unit" varchar(40) DEFAULT 'item' NOT NULL, "unit_price" numeric(14,2) NOT NULL,
  "line_total" numeric(14,2) NOT NULL, "sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE INDEX "quotation_items_quotation_id_idx" ON "quotation_items" ("quotation_id");
--> statement-breakpoint
CREATE TABLE "payment_milestones" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "quotation_id" uuid NOT NULL REFERENCES "quotations"("id") ON DELETE cascade,
  "project_id" uuid REFERENCES "projects"("id") ON DELETE set null,
  "label" varchar(160) NOT NULL, "percentage" numeric(5,2),
  "amount" numeric(14,2) NOT NULL, "due_date" date, "paid_at" timestamptz,
  "status" "milestone_status" DEFAULT 'pending' NOT NULL, "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL, "updated_at" timestamptz DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "payment_milestones_quotation_id_idx" ON "payment_milestones" ("quotation_id");
--> statement-breakpoint
CREATE INDEX "payment_milestones_project_id_idx" ON "payment_milestones" ("project_id");
--> statement-breakpoint
CREATE INDEX "payment_milestones_status_idx" ON "payment_milestones" ("status");
