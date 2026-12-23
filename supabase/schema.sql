-- ============================================================================
-- Olhar do Criador — Database Schema, RLS Policies, Storage & Initial Seed
-- Project: olhar-do-criador (Zampri / Lorena Severino)
-- ============================================================================

-- 1. Helper trigger for updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Admin users table (authorization never relies on user_metadata)
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  display_name text not null,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

drop policy if exists "admin_users_read_own" on public.admin_users;
create policy "admin_users_read_own"
  on public.admin_users
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 3. Clients table (multi-tenant workspace per client)
create table if not exists public.clients (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  handle text not null default '',
  project_name text not null,
  subtitle text not null default '',
  client_email text not null unique,
  user_id uuid unique references auth.users(id) on delete set null,
  invite_code text,
  welcome_note text not null default '',
  kickoff_intro_json jsonb not null default '{}'::jsonb,
  status text not null default 'ativo' check (status in ('ativo', 'concluido', 'pausado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists clients_user_id_idx on public.clients (user_id);
create index if not exists clients_client_email_lower_idx on public.clients (lower(client_email));

drop trigger if exists trg_clients_updated_at on public.clients;
create trigger trg_clients_updated_at
  before update on public.clients
  for each row execute function public.set_updated_at();

alter table public.clients enable row level security;

drop policy if exists "clients_select_owner_or_admin" on public.clients;
create policy "clients_select_owner_or_admin"
  on public.clients
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "clients_insert_admin" on public.clients;
create policy "clients_insert_admin"
  on public.clients
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "clients_update_admin" on public.clients;
create policy "clients_update_admin"
  on public.clients
  for update
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "clients_delete_admin" on public.clients;
create policy "clients_delete_admin"
  on public.clients
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

-- 4. Kickoff questions
create table if not exists public.kickoff_questions (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  section_key text not null,
  section_title text not null,
  question_order integer not null,
  prompt_markdown text not null,
  helper_text text not null default '',
  allows_attachments boolean not null default false,
  created_at timestamptz not null default now(),
  unique (client_id, question_order)
);

create index if not exists kickoff_questions_client_id_idx on public.kickoff_questions (client_id, question_order);

alter table public.kickoff_questions enable row level security;

drop policy if exists "kickoff_questions_select" on public.kickoff_questions;
create policy "kickoff_questions_select"
  on public.kickoff_questions
  for select
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = kickoff_questions.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "kickoff_questions_admin_write" on public.kickoff_questions;
create policy "kickoff_questions_admin_write"
  on public.kickoff_questions
  for all
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

-- 5. Kickoff answers (cloud-saved continuously!)
create table if not exists public.kickoff_answers (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  question_id bigint not null references public.kickoff_questions(id) on delete cascade,
  answer_text text not null default '',
  attachment_urls jsonb not null default '[]'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (client_id, question_id)
);

create index if not exists kickoff_answers_client_id_idx on public.kickoff_answers (client_id);
create index if not exists kickoff_answers_question_id_idx on public.kickoff_answers (question_id);

drop trigger if exists trg_kickoff_answers_updated_at on public.kickoff_answers;
create trigger trg_kickoff_answers_updated_at
  before update on public.kickoff_answers
  for each row execute function public.set_updated_at();

alter table public.kickoff_answers enable row level security;

drop policy if exists "kickoff_answers_select" on public.kickoff_answers;
create policy "kickoff_answers_select"
  on public.kickoff_answers
  for select
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = kickoff_answers.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "kickoff_answers_insert" on public.kickoff_answers;
create policy "kickoff_answers_insert"
  on public.kickoff_answers
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.clients c
      where c.id = kickoff_answers.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "kickoff_answers_update" on public.kickoff_answers;
create policy "kickoff_answers_update"
  on public.kickoff_answers
  for update
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = kickoff_answers.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.clients c
      where c.id = kickoff_answers.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "kickoff_answers_delete_admin" on public.kickoff_answers;
create policy "kickoff_answers_delete_admin"
  on public.kickoff_answers
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

-- 6. Scripts (Roteiros: título, texto, link do Docs, status, comentários da cliente)
create table if not exists public.scripts (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  code text not null default '',
  title text not null,
  category text not null default 'Furar Bolha (FCN)',
  body_text text not null default '',
  docs_url text not null default '',
  design_url text not null default '',
  status text not null default 'em_producao' check (status in ('ideia', 'em_producao', 'aprovacao', 'aprovado', 'ajustar', 'reprovado', 'gravado', 'postado')),
  client_notes text not null default '',
  docs_tab_id text,
  clickup_task_id text,
  remessa text,
  global_number integer,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists scripts_client_id_idx on public.scripts (client_id, sort_order, id);
create index if not exists scripts_client_docs_tab_idx on public.scripts (client_id, docs_tab_id) where docs_tab_id is not null;

drop trigger if exists trg_scripts_updated_at on public.scripts;
create trigger trg_scripts_updated_at
  before update on public.scripts
  for each row execute function public.set_updated_at();

alter table public.scripts enable row level security;

drop policy if exists "scripts_select" on public.scripts;
create policy "scripts_select"
  on public.scripts
  for select
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = scripts.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "scripts_admin_all" on public.scripts;
create policy "scripts_admin_all"
  on public.scripts
  for all
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "scripts_client_update_notes" on public.scripts;
create policy "scripts_client_update_notes"
  on public.scripts
  for update
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = scripts.client_id
        and c.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.clients c
      where c.id = scripts.client_id
        and c.user_id = (select auth.uid())
    )
  );

create or replace function public.guard_client_script_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('postgres', 'supabase_admin', 'service_role') then
    return new;
  end if;
  if not exists (
    select 1 from public.admin_users au
    where au.user_id = (select auth.uid())
  ) then
    new.client_id := old.client_id;
    new.code := old.code;
    new.title := old.title;
    new.category := old.category;
    new.body_text := old.body_text;
    new.docs_url := old.docs_url;
    new.design_url := old.design_url;
    new.sort_order := old.sort_order;
    if new.status not in ('aprovacao', 'aprovado', 'ajustar', 'reprovado', 'gravado') then
      new.status := old.status;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_client_script_update on public.scripts;
create trigger trg_guard_client_script_update
  before update on public.scripts
  for each row execute function public.guard_client_script_update();

-- 7. Curations (Curadoria & Pesquisa)
create table if not exists public.curations (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  title text not null,
  tag text not null default '',
  summary text not null default '',
  thesis text not null default '',
  source_url text not null default '',
  status text not null default 'proposta' check (status in ('pesquisa', 'proposta', 'aprovada', 'virou_roteiro', 'arquivada')),
  client_reaction text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists curations_client_id_idx on public.curations (client_id, sort_order, id);

drop trigger if exists trg_curations_updated_at on public.curations;
create trigger trg_curations_updated_at
  before update on public.curations
  for each row execute function public.set_updated_at();

alter table public.curations enable row level security;

drop policy if exists "curations_select" on public.curations;
create policy "curations_select"
  on public.curations
  for select
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = curations.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "curations_admin_all" on public.curations;
create policy "curations_admin_all"
  on public.curations
  for all
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "curations_client_update_reaction" on public.curations;
create policy "curations_client_update_reaction"
  on public.curations
  for update
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = curations.client_id
        and c.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.clients c
      where c.id = curations.client_id
        and c.user_id = (select auth.uid())
    )
  );

create or replace function public.guard_client_curation_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('postgres', 'supabase_admin', 'service_role') then
    return new;
  end if;
  if not exists (
    select 1 from public.admin_users au
    where au.user_id = (select auth.uid())
  ) then
    new.client_id := old.client_id;
    new.title := old.title;
    new.tag := old.tag;
    new.summary := old.summary;
    new.thesis := old.thesis;
    new.source_url := old.source_url;
    new.sort_order := old.sort_order;
    if new.status not in ('proposta', 'aprovada', 'arquivada') then
      new.status := old.status;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_client_curation_update on public.curations;
create trigger trg_guard_client_curation_update
  before update on public.curations
  for each row execute function public.guard_client_curation_update();

-- 8. References (Referências)
create table if not exists public.references_items (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  title text not null,
  category text not null default 'Storytelling',
  url text not null default '',
  notes text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists references_items_client_id_idx on public.references_items (client_id, sort_order, id);

drop trigger if exists trg_references_items_updated_at on public.references_items;
create trigger trg_references_items_updated_at
  before update on public.references_items
  for each row execute function public.set_updated_at();

alter table public.references_items enable row level security;

drop policy if exists "references_items_select" on public.references_items;
create policy "references_items_select"
  on public.references_items
  for select
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = references_items.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.client_collaborators cc
      where cc.client_id = references_items.client_id
        and cc.user_id = (select auth.uid())
        and (cc.can_view_contracts or lower(references_items.category) <> 'contrato')
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "references_items_admin_all" on public.references_items;
create policy "references_items_admin_all"
  on public.references_items
  for all
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

-- 9. Secure invite-code claim RPC for onboarding future clients seamlessly
create or replace function public.claim_client_invite(p_invite_code text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_email text;
  v_client_id bigint;
begin
  v_uid := (select auth.uid());
  if v_uid is null then
    raise exception 'Não autenticado.';
  end if;

  select lower(email) into v_email
  from auth.users
  where id = v_uid;

  if v_email is null then
    raise exception 'Usuário inválido.';
  end if;

  update public.clients
     set user_id = v_uid,
         invite_code = null,
         updated_at = now()
   where lower(client_email) = v_email
     and invite_code is not null
     and upper(trim(invite_code)) = upper(trim(p_invite_code))
     and user_id is null
  returning id into v_client_id;

  if v_client_id is null then
    raise exception 'Código de convite inválido ou e-mail não corresponde ao cadastrado.';
  end if;

  return v_client_id;
end;
$$;

revoke execute on function public.claim_client_invite(text) from public, anon;
grant execute on function public.claim_client_invite(text) to authenticated;

-- 10. Explicit table grants for authenticated role (RLS governs row access)
revoke all on public.admin_users, public.clients, public.kickoff_questions, public.kickoff_answers, public.scripts, public.curations, public.references_items from anon;
grant select on public.admin_users to authenticated;
grant select, insert, update, delete on public.clients, public.kickoff_questions, public.kickoff_answers, public.scripts, public.curations, public.references_items to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- 11. Storage bucket for client uploads (convite, fotos de hotéis e locais)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'client-uploads',
  'client-uploads',
  false,
  26214400,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf', 'audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/mp3', 'audio/ogg', 'audio/wav', 'audio/x-m4a', 'audio/aac']
)
on conflict (id) do nothing;

drop policy if exists "client_uploads_select" on storage.objects;
create policy "client_uploads_select"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'client-uploads'
    and (
      exists (
        select 1 from public.admin_users au
        where au.user_id = (select auth.uid())
      )
      or exists (
        select 1 from public.clients c
        where c.user_id = (select auth.uid())
          and (storage.foldername(storage.objects.name))[1] = c.id::text
      )
      or exists (
        select 1 from public.client_collaborators cc
        where cc.user_id = (select auth.uid())
          and (storage.foldername(storage.objects.name))[1] = cc.client_id::text
      )
    )
  );

drop policy if exists "client_uploads_insert" on storage.objects;
create policy "client_uploads_insert"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'client-uploads'
    and (
      exists (
        select 1 from public.admin_users au
        where au.user_id = (select auth.uid())
      )
      or exists (
        select 1 from public.clients c
        where c.user_id = (select auth.uid())
          and (storage.foldername(storage.objects.name))[1] = c.id::text
      )
      or exists (
        select 1 from public.client_collaborators cc
        where cc.user_id = (select auth.uid())
          and (storage.foldername(storage.objects.name))[1] = cc.client_id::text
      )
    )
  );

drop policy if exists "client_uploads_update" on storage.objects;
create policy "client_uploads_update"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'client-uploads'
    and (
      exists (
        select 1 from public.admin_users au
        where au.user_id = (select auth.uid())
      )
      or exists (
        select 1 from public.clients c
        where c.user_id = (select auth.uid())
          and (storage.foldername(storage.objects.name))[1] = c.id::text
      )
      or exists (
        select 1 from public.client_collaborators cc
        where cc.user_id = (select auth.uid())
          and (storage.foldername(storage.objects.name))[1] = cc.client_id::text
      )
    )
  )
  with check (
    bucket_id = 'client-uploads'
    and (
      exists (
        select 1 from public.admin_users au
        where au.user_id = (select auth.uid())
      )
      or exists (
        select 1 from public.clients c
        where c.user_id = (select auth.uid())
          and (storage.foldername(storage.objects.name))[1] = c.id::text
      )
      or exists (
        select 1 from public.client_collaborators cc
        where cc.user_id = (select auth.uid())
          and (storage.foldername(storage.objects.name))[1] = cc.client_id::text
      )
    )
  );

drop policy if exists "client_uploads_delete" on storage.objects;
create policy "client_uploads_delete"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'client-uploads'
    and (
      exists (
        select 1 from public.admin_users au
        where au.user_id = (select auth.uid())
      )
      or exists (
        select 1 from public.clients c
        where c.user_id = (select auth.uid())
          and (storage.foldername(storage.objects.name))[1] = c.id::text
      )
    )
  );


-- 11. Checklist & Weekly Deliverables (Pedidos de WhatsApp + Entregas Semanais)
create table if not exists public.checklist_items (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  title text not null,
  details text not null default '',
  source_group text not null default 'Grupo VIDI',
  requested_by text not null default '',
  deliverable_type text not null default 'Geral',
  due_label text not null default '',
  week_label text not null default 'Semana de 04/12',
  priority text not null default 'normal' check (priority in ('urgente', 'alta', 'normal')),
  is_done boolean not null default false,
  completed_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists checklist_items_client_id_idx on public.checklist_items (client_id, is_done, sort_order, id);

drop trigger if exists trg_checklist_items_updated_at on public.checklist_items;
create trigger trg_checklist_items_updated_at
  before update on public.checklist_items
  for each row execute function public.set_updated_at();

alter table public.checklist_items enable row level security;
revoke all on public.checklist_items from anon;
grant select, insert, update, delete on public.checklist_items to authenticated;

drop policy if exists "checklist_items_select" on public.checklist_items;
create policy "checklist_items_select"
  on public.checklist_items
  for select
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = checklist_items.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "checklist_items_admin_all" on public.checklist_items;
create policy "checklist_items_admin_all"
  on public.checklist_items
  for all
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );


-- 12. Scoped Client Collaborators (e.g., copywriter/reviewer without sensitive data)
create table if not exists public.client_collaborators (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  email text not null,
  display_name text not null default '',
  role text not null default 'copywriter' check (role in ('copywriter', 'reviewer')),
  user_id uuid references auth.users(id) on delete set null,
  invite_code text,
  can_view_kickoff boolean not null default false,
  can_view_feedbacks boolean not null default false,
  can_view_checklist boolean not null default false,
  can_view_contracts boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, email)
);

create index if not exists client_collaborators_user_client_idx on public.client_collaborators (user_id, client_id);
create index if not exists client_collaborators_email_lower_idx on public.client_collaborators (lower(email));

drop trigger if exists trg_client_collaborators_updated_at on public.client_collaborators;
create trigger trg_client_collaborators_updated_at
  before update on public.client_collaborators
  for each row execute function public.set_updated_at();

alter table public.client_collaborators enable row level security;
revoke all on public.client_collaborators from anon;
grant select, insert, update, delete on public.client_collaborators to authenticated;
grant usage, select on all sequences in schema public to authenticated;

drop policy if exists "client_collaborators_select_own_or_admin" on public.client_collaborators;
create policy "client_collaborators_select_own_or_admin"
  on public.client_collaborators
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "client_collaborators_admin_all" on public.client_collaborators;
create policy "client_collaborators_admin_all"
  on public.client_collaborators
  for all
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );


-- 13. Unified Notifications (Google Docs <-> Olhar do Criador <-> ClickUp)
create table if not exists public.notifications (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  script_id bigint references public.scripts(id) on delete set null,
  script_code text not null default '',
  script_title text not null default '',
  source text not null default 'olhar_do_criador' check (source in ('google_docs', 'olhar_do_criador', 'clickup', 'sistema')),
  event_type text not null default 'comentario' check (event_type in ('comentario', 'aprovacao', 'ajuste', 'reprovacao', 'gravado', 'novo_roteiro', 'sync')),
  author_name text not null default '',
  quote_text text not null default '',
  message text not null default '',
  docs_url text not null default '',
  docs_tab_id text not null default '',
  external_id text,
  synced_to_docs boolean not null default false,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists notifications_client_read_created_idx
  on public.notifications (client_id, is_read, created_at desc);

create unique index if not exists notifications_client_external_id_uidx
  on public.notifications (client_id, external_id)
  where external_id is not null;

drop trigger if exists trg_notifications_updated_at on public.notifications;
create trigger trg_notifications_updated_at
  before update on public.notifications
  for each row execute function public.set_updated_at();

alter table public.notifications enable row level security;
revoke all on public.notifications from anon;
grant select, insert, update, delete on public.notifications to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- =====================================================================
-- 9. MÉTRICAS DE CONTEÚDO (Reels / YouTube / Carrosséis / Anúncios)
-- =====================================================================
create table if not exists public.content_metrics (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  script_code text not null default '',
  title text not null,
  channel text not null default 'Reels',
  editorial_line text not null default '',
  authored_by text not null default '',
  published_date text not null default '',
  duration_label text not null default '',
  views integer not null default 0,
  viewers integer not null default 0,
  avg_watch_seconds integer not null default 0,
  skip_rate numeric(5,2),
  likes integer not null default 0,
  comments integer not null default 0,
  reposts integer not null default 0,
  shares integer not null default 0,
  saves integer not null default 0,
  profile_visits integer,
  bio_link_clicks integer,
  new_followers integer not null default 0,
  feed_source_pct numeric(5,2),
  diagnosis text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists content_metrics_client_sort_idx
  on public.content_metrics (client_id, sort_order);

drop trigger if exists trg_content_metrics_updated_at on public.content_metrics;
create trigger trg_content_metrics_updated_at
  before update on public.content_metrics
  for each row execute function public.set_updated_at();

alter table public.content_metrics enable row level security;
revoke all on public.content_metrics from anon;
grant select, insert, update, delete on public.content_metrics to authenticated;

-- =====================================================================
-- 10. METAS COMERCIAIS & KPIs
-- =====================================================================
create table if not exists public.commercial_goals (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  pillar text not null default 'comercial' check (pillar in ('comercial', 'alcance', 'posicionamento', 'producao')),
  horizon text not null default 'Dezembro 2026',
  title text not null,
  current_value text not null default '',
  target_value text not null default '',
  progress_pct integer not null default 0 check (progress_pct >= 0 and progress_pct <= 100),
  owner_label text not null default '',
  notes text not null default '',
  status text not null default 'em_andamento' check (status in ('em_andamento', 'no_alvo', 'atencao', 'concluido')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists commercial_goals_client_sort_idx
  on public.commercial_goals (client_id, sort_order);

drop trigger if exists trg_commercial_goals_updated_at on public.commercial_goals;
create trigger trg_commercial_goals_updated_at
  before update on public.commercial_goals
  for each row execute function public.set_updated_at();

alter table public.commercial_goals enable row level security;
revoke all on public.commercial_goals from anon;
grant select, insert, update, delete on public.commercial_goals to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- =====================================================================
-- 11. CALENDÁRIO EDITORIAL (Multi-perfil com cores por canal)
-- =====================================================================
create table if not exists public.editorial_calendar_posts (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  post_date date not null,
  profile text not null default 'segueadi' check (profile in ('segueadi', 'daily', 'collab', 'youtube', 'marco')),
  format_label text not null default '',
  title text not null,
  status text not null default 'planejado' check (status in ('planejado', 'escrevendo', 'gravacao', 'edicao', 'revisao', 'pronto', 'publicado')),
  notes text not null default '',
  clickup_url text not null default '',
  asset_url text not null default '',
  automation_note text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists editorial_calendar_posts_client_date_idx
  on public.editorial_calendar_posts (client_id, post_date, sort_order, id);

drop trigger if exists trg_editorial_calendar_posts_updated_at on public.editorial_calendar_posts;
create trigger trg_editorial_calendar_posts_updated_at
  before update on public.editorial_calendar_posts
  for each row execute function public.set_updated_at();

alter table public.editorial_calendar_posts enable row level security;
revoke all on public.editorial_calendar_posts from anon;
grant select, insert, update, delete on public.editorial_calendar_posts to authenticated;
grant usage, select on all sequences in schema public to authenticated;

drop policy if exists "editorial_calendar_posts_select" on public.editorial_calendar_posts;
create policy "editorial_calendar_posts_select"
  on public.editorial_calendar_posts
  for select
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = editorial_calendar_posts.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.client_collaborators cc
      where cc.client_id = editorial_calendar_posts.client_id
        and cc.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "editorial_calendar_posts_admin_all" on public.editorial_calendar_posts;
create policy "editorial_calendar_posts_admin_all"
  on public.editorial_calendar_posts
  for all
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

-- =====================================================================
-- 12. CAIXA DE IDEIAS (Vídeos, links, áudios e notas soltas da cliente)
-- =====================================================================
create table if not exists public.idea_box_items (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  author_name text not null default '',
  target_profile text not null default 'indefinido' check (target_profile in ('segueadi', 'daily', 'collab', 'youtube', 'indefinido')),
  title text not null default '',
  notes text not null default '',
  link_url text not null default '',
  media_path text not null default '',
  media_mime text not null default '',
  audio_path text not null default '',
  status text not null default 'nova' check (status in ('nova', 'analisando', 'virou_pauta', 'arquivada')),
  lorena_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idea_box_items_client_status_created_idx
  on public.idea_box_items (client_id, status, created_at desc);

drop trigger if exists trg_idea_box_items_updated_at on public.idea_box_items;
create trigger trg_idea_box_items_updated_at
  before update on public.idea_box_items
  for each row execute function public.set_updated_at();

alter table public.idea_box_items enable row level security;
revoke all on public.idea_box_items from anon;
grant select, insert, update, delete on public.idea_box_items to authenticated;
grant usage, select on all sequences in schema public to authenticated;

drop policy if exists "idea_box_items_select" on public.idea_box_items;
create policy "idea_box_items_select"
  on public.idea_box_items
  for select
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = idea_box_items.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.client_collaborators cc
      where cc.client_id = idea_box_items.client_id
        and cc.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "idea_box_items_insert" on public.idea_box_items;
create policy "idea_box_items_insert"
  on public.idea_box_items
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.clients c
      where c.id = idea_box_items.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.client_collaborators cc
      where cc.client_id = idea_box_items.client_id
        and cc.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "idea_box_items_update" on public.idea_box_items;
create policy "idea_box_items_update"
  on public.idea_box_items
  for update
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = idea_box_items.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.clients c
      where c.id = idea_box_items.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "idea_box_items_delete" on public.idea_box_items;
create policy "idea_box_items_delete"
  on public.idea_box_items
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.clients c
      where c.id = idea_box_items.client_id
        and c.user_id = (select auth.uid())
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );
