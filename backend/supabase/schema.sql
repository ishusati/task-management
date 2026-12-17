-- Run this in the Supabase SQL Editor (Project -> SQL Editor -> New query)
-- to create the tasks table used by this application.

create table if not exists public.tasks (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    description text default '',
    completed boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- Automatically keep updated_at current on every row update
create or replace function public.set_updated_at()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

drop trigger if exists tasks_set_updated_at on public.tasks;

create trigger tasks_set_updated_at
before update on public.tasks
for each row
execute function public.set_updated_at();

-- Row Level Security: enabled by default on new Supabase projects.
-- Our backend talks to Supabase using the SERVICE ROLE key, which bypasses
-- RLS, so no policies are strictly required for this app to function.
-- Enabling RLS here still protects the table from being queried directly
-- by the public anon key (e.g. if it were ever exposed on the frontend).
alter table public.tasks enable row level security;
