# Database migrations

The initial schema is in `0000_initial_business_management.sql`. It creates clients, projects, quotations, quotation items and payment milestones.

Before applying it, provision separate Neon databases/branches for Preview and Production. The current Vercel Neon integration has supplied Development and Production connection variables; do not run this migration from Preview until a dedicated Preview database connection is provisioned.

Apply migrations only from a trusted environment with the intended `DATABASE_URL` explicitly selected. Never commit connection strings.
