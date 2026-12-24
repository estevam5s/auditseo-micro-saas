-- ====================================================================
-- AuditSEO — schema de domínio (auditoria SEO). Idempotente.
-- Billing (plans/subscriptions/payment_events/cancellation_feedback) é
-- aplicado separadamente pela skill /saas (setup-supabase.mjs).
-- ====================================================================

create extension if not exists pgcrypto;

-- helper de updated_at
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

-- is_admin(): claim JWT ou profiles.role (definido ANTES das policies que o usam)
create or replace function public.is_admin()
returns boolean language plpgsql stable security definer set search_path=public as $$
declare v boolean := false;
begin
  begin
    if coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'admin' then return true; end if;
  exception when others then null; end;
  begin
    select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin') into v;
  exception when others then v := false; end;
  return coalesce(v, false);
end; $$;

-- PROFILES ------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text,
  full_name     text,
  role          text not null default 'user',       -- user | admin
  plan_slug     text not null default 'inicial',
  trial_ends_at timestamptz,                          -- 7 dias a partir do signup
  credits       int not null default 0,              -- créditos avulsos de auditoria
  wl_logo_url   text,                                 -- white-label: logo do relatório
  wl_color      text,                                 -- white-label: cor primária
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);
alter table public.profiles enable row level security;
drop policy if exists profiles_self_read on public.profiles;
create policy profiles_self_read on public.profiles for select using (auth.uid() = id or public.is_admin());
drop policy if exists profiles_self_update on public.profiles;
create policy profiles_self_update on public.profiles for update using (auth.uid() = id);
drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles for each row execute function public.touch_updated_at();

-- cria profile no signup, com trial de 7 dias
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  insert into public.profiles (id, email, full_name, trial_ends_at)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'), now() + interval '7 days')
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- DOMAINS (domínios monitorados) --------------------------------------
create table if not exists public.domains (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  url         text not null,
  label       text,
  favicon     text,
  last_score  int,
  last_audit_at timestamptz,
  schedule    text,                                  -- null | daily | weekly (Pro+)
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);
alter table public.domains enable row level security;
drop policy if exists domains_owner on public.domains;
create policy domains_owner on public.domains for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id);
create index if not exists idx_domains_user on public.domains(user_id);

-- AUDITS (histórico de auditorias) ------------------------------------
create table if not exists public.audits (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  domain_id     uuid references public.domains(id) on delete set null,
  target_url    text not null,
  final_url     text,
  status        text not null default 'running',     -- running | done | error
  overall_score int,
  grade         text,
  pages_crawled int default 1,
  categories    jsonb default '[]'::jsonb,            -- CategoryScore[]
  meta          jsonb default '{}'::jsonb,            -- meta tags, headings, cwv…
  links         jsonb default '{}'::jsonb,            -- internal/external/broken
  images        jsonb default '{}'::jsonb,
  error_message text,
  scheduled     boolean default false,
  created_at    timestamptz default now(),
  finished_at   timestamptz
);
alter table public.audits enable row level security;
drop policy if exists audits_owner on public.audits;
create policy audits_owner on public.audits for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id);
create index if not exists idx_audits_user on public.audits(user_id, created_at desc);
create index if not exists idx_audits_domain on public.audits(domain_id);

-- FINDINGS (resultados de regras por auditoria) -----------------------
create table if not exists public.audit_findings (
  id          uuid primary key default gen_random_uuid(),
  audit_id    uuid not null references public.audits(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  rule_id     text,
  category    text,
  name        text,
  status      text,                                  -- pass | warn | fail
  severity    text,
  message     text,
  details     jsonb,
  created_at  timestamptz default now()
);
alter table public.audit_findings enable row level security;
drop policy if exists findings_owner on public.audit_findings;
create policy findings_owner on public.audit_findings for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id);
create index if not exists idx_findings_audit on public.audit_findings(audit_id);

-- CACHED_LINKS (cache de status de links p/ varredura de quebrados) ---
create table if not exists public.cached_links (
  id          uuid primary key default gen_random_uuid(),
  domain_id   uuid references public.domains(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  href        text not null,
  is_internal boolean default true,
  status_code int,
  is_broken   boolean default false,
  checked_at  timestamptz default now()
);
alter table public.cached_links enable row level security;
drop policy if exists cached_links_owner on public.cached_links;
create policy cached_links_owner on public.cached_links for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id);
create index if not exists idx_cached_links_domain on public.cached_links(domain_id);

-- PDF_REPORTS (relatórios gerados) ------------------------------------
create table if not exists public.pdf_reports (
  id          uuid primary key default gen_random_uuid(),
  audit_id    uuid references public.audits(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  white_label boolean default false,
  storage_path text,
  created_at  timestamptz default now()
);
alter table public.pdf_reports enable row level security;
drop policy if exists pdf_reports_owner on public.pdf_reports;
create policy pdf_reports_owner on public.pdf_reports for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id);

-- USAGE_COUNTERS (cotas mensais) --------------------------------------
create table if not exists public.usage_counters (
  user_id     uuid not null references auth.users(id) on delete cascade,
  period      text not null,                          -- YYYY-MM
  audits      int default 0,
  pdfs        int default 0,
  updated_at  timestamptz default now(),
  primary key (user_id, period)
);
alter table public.usage_counters enable row level security;
drop policy if exists usage_owner on public.usage_counters;
create policy usage_owner on public.usage_counters for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id);

-- CREDIT_PURCHASES (compra de créditos avulsos) ----------------------
create table if not exists public.credit_purchases (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  credits     int not null,
  amount      numeric(10,2),
  stripe_session text,
  created_at  timestamptz default now()
);
alter table public.credit_purchases enable row level security;
drop policy if exists credit_purchases_owner on public.credit_purchases;
create policy credit_purchases_owner on public.credit_purchases for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id);

-- ADMIN: audit_logs, expenses, promotions ----------------------------
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor uuid, action text, target text, detail jsonb, created_at timestamptz default now()
);
alter table public.audit_logs enable row level security;
drop policy if exists audit_logs_admin on public.audit_logs;
create policy audit_logs_admin on public.audit_logs for all using (public.is_admin());

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  label text, category text, amount numeric(10,2), recurring boolean default true, created_at timestamptz default now()
);
alter table public.expenses enable row level security;
drop policy if exists expenses_admin on public.expenses;
create policy expenses_admin on public.expenses for all using (public.is_admin());

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  code text unique, description text, percent_off int, active boolean default true, created_at timestamptz default now()
);
alter table public.promotions enable row level security;
drop policy if exists promotions_admin on public.promotions;
create policy promotions_admin on public.promotions for all using (public.is_admin());

-- cron_log (usada pela skill supabase-cron) --------------------------
create table if not exists public.cron_log (
  id bigserial primary key, job text, detail text, ran_at timestamptz default now()
);
