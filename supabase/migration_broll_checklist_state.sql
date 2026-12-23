/* Tabela para salvar o checklist de B-rolls extras na nuvem + limpeza de vocabulário nos roteiros R01 e R02 */
create table if not exists public.broll_checklist_state (
  client_id bigint primary key references public.clients(id) on delete cascade,
  checked_ids text[] not null default '{}',
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_broll_checklist_state_updated_at on public.broll_checklist_state;
create trigger trg_broll_checklist_state_updated_at
  before update on public.broll_checklist_state
  for each row execute function public.set_updated_at();

alter table public.broll_checklist_state enable row level security;
revoke all on public.broll_checklist_state from anon;
grant select, insert, update on public.broll_checklist_state to authenticated;

drop policy if exists "broll_checklist_select" on public.broll_checklist_state;
create policy "broll_checklist_select"
  on public.broll_checklist_state
  for select
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = broll_checklist_state.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.client_collaborators cc
      where cc.client_id = broll_checklist_state.client_id
        and cc.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "broll_checklist_upsert" on public.broll_checklist_state;
create policy "broll_checklist_upsert"
  on public.broll_checklist_state
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.clients c
      where c.id = broll_checklist_state.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.client_collaborators cc
      where cc.client_id = broll_checklist_state.client_id
        and cc.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "broll_checklist_update" on public.broll_checklist_state;
create policy "broll_checklist_update"
  on public.broll_checklist_state
  for update
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = broll_checklist_state.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.client_collaborators cc
      where cc.client_id = broll_checklist_state.client_id
        and cc.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.clients c
      where c.id = broll_checklist_state.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.client_collaborators cc
      where cc.client_id = broll_checklist_state.client_id
        and cc.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

update public.scripts
set body_text = replace(body_text, 'espelhando/flipando levemente os cortes', 'espelhando/flipando alguns cortes')
where client_id = (select id from public.clients where slug = 'ana-eliza')
  and code = 'R01';

update public.scripts
set body_text = replace(
  replace(
    replace(
      replace(
        replace(body_text, '2 saídas leves', '2 saídas práticas'),
        'espelhando levemente alguns B-rolls', 'espelhando alguns B-rolls'
      ),
      'como numa conversa leve', 'como numa conversa solta'
    ),
    'dando leve zoom lento', 'dando um zoom lento'
  ),
  'Trilha sobe de leve num tom reflexivo', 'Trilha cresce aos poucos num tom reflexivo'
)
where client_id = (select id from public.clients where slug = 'ana-eliza')
  and code = 'R02';
