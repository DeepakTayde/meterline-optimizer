create table public.reports (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  company_name text,
  role text,
  spend_band text,
  workload_lines jsonb not null,
  summary jsonb not null,
  total_annual_savings numeric not null,
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;
