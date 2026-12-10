-- Trilha Python: progresso de cada pessoa.
-- Rode uma vez no Supabase: SQL Editor -> New query -> cole tudo -> Run.

create table if not exists public.progresso (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  dados      jsonb not null default '{}'::jsonb,
  atualizado timestamptz not null default now()
);

-- Libera a tabela para a API só para quem fez login (o projeto não libera tabelas novas sozinho).
grant select, insert, update on public.progresso to authenticated;

-- Cada pessoa só lê e grava a própria linha.
alter table public.progresso enable row level security;

drop policy if exists "ler o proprio progresso" on public.progresso;
create policy "ler o proprio progresso" on public.progresso
  for select to authenticated using (auth.uid() = user_id);

drop policy if exists "criar o proprio progresso" on public.progresso;
create policy "criar o proprio progresso" on public.progresso
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "atualizar o proprio progresso" on public.progresso;
create policy "atualizar o proprio progresso" on public.progresso
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
