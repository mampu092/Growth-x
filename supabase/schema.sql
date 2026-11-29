-- GrowthX — DRAFT Supabase/PostgreSQL schema (Phase 2, not active yet).
-- Mirrors "GrowthX Calculator & Backend Requirements v1.0".
-- Money: NUMERIC(14,2). Rates: decimal fractions (0.025 = 2.5%). Timestamps: timestamptz (UTC).
-- Enable Row Level Security on every table before using the anon key.

create type objective as enum ('awareness','traffic','leads','sales');
create type pricing_model as enum ('cpm','cpc','ots','fixed_fee','quoted');
create type cost_type as enum ('media','growthx_fee','production','vendor','operations','other');
create type source_type as enum ('user_input','vendor_quote','internal_benchmark','illustrative');
create type confidence_label as enum ('low','medium','high','unvalidated');

create table clients (
  id uuid primary key default gen_random_uuid(),
  business_name text, industry text, contact_email text,
  created_at timestamptz not null default now()
);
create table campaigns (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  name text not null, objective objective not null, product_name text, target_audience text,
  location text, campaign_type text, conversion_action text,
  start_date date, duration_days int check (duration_days > 0), status text not null default 'estimate',
  created_at timestamptz not null default now()
);
create table calculator_estimates (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid references campaigns(id) on delete cascade,
  version int not null default 1, currency char(3) not null default 'INR',
  budget_basis text check (budget_basis in ('total','monthly')),
  gst_rate numeric(6,4) check (gst_rate between 0 and 1), gst_included boolean not null default false,
  engine_version text, assumption_version text,
  created_at timestamptz not null default now(), created_by text
);
create table estimate_channels (
  id uuid primary key default gen_random_uuid(),
  estimate_id uuid references calculator_estimates(id) on delete cascade,
  channel text not null, media_budget numeric(14,2) check (media_budget >= 0),
  pricing_model pricing_model, cpm numeric(12,2), cpc numeric(12,2),
  ctr numeric(7,6) check (ctr between 0 and 1), interaction_rate numeric(7,6) check (interaction_rate between 0 and 1),
  allocation_pct numeric(7,6) check (allocation_pct between 0 and 1)
);
create table estimate_costs (
  id uuid primary key default gen_random_uuid(),
  estimate_id uuid references calculator_estimates(id) on delete cascade,
  cost_type cost_type not null, description text, amount numeric(14,2) check (amount >= 0), taxable boolean default true
);
create table estimate_funnel (
  id uuid primary key default gen_random_uuid(),
  estimate_id uuid references calculator_estimates(id) on delete cascade,
  impressions bigint, estimated_reach bigint, clicks bigint, interactions bigint, leads bigint, orders numeric(14,2),
  aov numeric(14,2), gross_margin_pct numeric(7,6), refund_rate_pct numeric(7,6), orders_source text
);
create table assumption_sources (
  id uuid primary key default gen_random_uuid(),
  estimate_id uuid references calculator_estimates(id) on delete cascade,
  metric_name text not null, value text, unit text,
  source_type source_type not null default 'illustrative', source_name text, source_date text,
  confidence_label confidence_label not null default 'unvalidated', notes text
);
create table estimate_results (
  id uuid primary key default gen_random_uuid(),
  estimate_id uuid references calculator_estimates(id) on delete cascade,
  gross_revenue numeric(14,2), net_revenue numeric(14,2), gross_profit numeric(14,2),
  media_spend numeric(14,2), growthx_fee numeric(14,2), production_cost numeric(14,2), other_costs numeric(14,2),
  tax_amount numeric(14,2), total_campaign_cost numeric(14,2), net_contribution numeric(14,2),
  roas numeric(10,4), cpa numeric(14,2), break_even_orders numeric(14,2)
);
-- Website entities
create table contact_enquiries (
  id uuid primary key default gen_random_uuid(),
  type text not null, payload jsonb not null, created_at timestamptz not null default now()
);
create table studio_uploads (
  id uuid primary key default gen_random_uuid(),
  storage_path text, file_name text, mime_type text, size_bytes int, created_at timestamptz not null default now()
);
create table generated_banners (
  id uuid primary key default gen_random_uuid(),
  upload_id uuid references studio_uploads(id) on delete set null,
  brief jsonb, mode text check (mode in ('ai','local')), storage_path text, created_at timestamptz not null default now()
);
