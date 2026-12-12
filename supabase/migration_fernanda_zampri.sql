-- ============================================================================
-- Zampri × Fernanda Lima Pediatria (@fernandalimapediatria)
-- Migração idempotente no Supabase do projeto olhar-do-criador
-- ============================================================================
-- SEGURANÇA TOTAL:
--   * Idempotente: segura para rodar mais de uma vez sem duplicar dados.
--   * Isolamento multi-tenant via RLS (Fernanda vê só o espaço dela; outros
--     clientes nunca veem a Fernanda).
--   * RLS estrito: TO authenticated, USING + WITH CHECK, zero user_metadata.
--   * Inclui bloco pronto no final para promover o Matheus a Admin!
-- ============================================================================

begin;

-- 1. Tabela estruturada para os módulos Zampri (CRM 1:1, Financeiro, Workshop 16/01,
--    Espelhamento Meta API, Padrão de compras, Naming Lab, Melhorias e Blindspots)
create table if not exists public.zampri_workspace_state (
  id bigint generated always as identity primary key,
  client_id bigint not null references public.clients(id) on delete cascade,
  state_key text not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (client_id, state_key)
);

create index if not exists zampri_workspace_state_client_id_idx
  on public.zampri_workspace_state (client_id);

drop trigger if exists trg_zampri_workspace_state_updated_at on public.zampri_workspace_state;
create trigger trg_zampri_workspace_state_updated_at
  before update on public.zampri_workspace_state
  for each row execute function public.set_updated_at();

alter table public.zampri_workspace_state enable row level security;
revoke all on public.zampri_workspace_state from anon;
grant select, insert, update, delete on public.zampri_workspace_state to authenticated;
grant usage, select on all sequences in schema public to authenticated;

drop policy if exists "zampri_state_select_owner_or_admin" on public.zampri_workspace_state;
create policy "zampri_state_select_owner_or_admin"
  on public.zampri_workspace_state
  for select
  to authenticated
  using (
    (
      zampri_workspace_state.state_key not like 'blindspots%'
      and exists (
        select 1 from public.clients c
        where c.id = zampri_workspace_state.client_id
          and c.user_id = (select auth.uid())
      )
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "zampri_state_insert_owner_or_admin" on public.zampri_workspace_state;
create policy "zampri_state_insert_owner_or_admin"
  on public.zampri_workspace_state
  for insert
  to authenticated
  with check (
    (
      zampri_workspace_state.state_key not like 'blindspots%'
      and exists (
        select 1 from public.clients c
        where c.id = zampri_workspace_state.client_id
          and c.user_id = (select auth.uid())
      )
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "zampri_state_update_owner_or_admin" on public.zampri_workspace_state;
create policy "zampri_state_update_owner_or_admin"
  on public.zampri_workspace_state
  for update
  to authenticated
  using (
    (
      zampri_workspace_state.state_key not like 'blindspots%'
      and exists (
        select 1 from public.clients c
        where c.id = zampri_workspace_state.client_id
          and c.user_id = (select auth.uid())
      )
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  )
  with check (
    (
      zampri_workspace_state.state_key not like 'blindspots%'
      and exists (
        select 1 from public.clients c
        where c.id = zampri_workspace_state.client_id
          and c.user_id = (select auth.uid())
      )
    )
    or exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

drop policy if exists "zampri_state_delete_admin" on public.zampri_workspace_state;
create policy "zampri_state_delete_admin"
  on public.zampri_workspace_state
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.admin_users au
      where au.user_id = (select auth.uid())
    )
  );

-- 2. Seed completo da cliente Fernanda Lima Pediatria (tema Zampri)
do $do$
declare
  v_fer_id bigint;
begin
  insert into public.clients (
    slug,
    name,
    handle,
    project_name,
    subtitle,
    client_email,
    invite_code,
    welcome_note,
    status
  )
  values (
    'fernanda-lima',
    'Fernanda Lima',
    '@fernandalimapediatria',
    'Zampri · Operação 2027',
    'Posicionamento 2027, Workshop 16/01, comercial 1:1, tráfego e Mamaoca',
    'fernandalimapediatra@gmail.com',
    'FERPROSPERA27',
    'Bem-vinda ao portal Zampri da operação Fernanda Lima 2027. Aqui concentramos o mapa de 4 quadrantes, naming, Workshop de 16/01, comercial 1:1, espelhamento de anúncios e financeiro.',
    'ativo'
  )
  on conflict (slug) do update set
    name = excluded.name,
    handle = excluded.handle,
    project_name = excluded.project_name,
    subtitle = excluded.subtitle,
    invite_code = case
      when public.clients.user_id is null then excluded.invite_code
      else public.clients.invite_code
    end,
    welcome_note = excluded.welcome_note,
    updated_at = now()
  returning id into v_fer_id;

  -- Remover qualquer link antigo do Dossiê interno de IA (uso exclusivo da equipe)
  delete from public.references_items
   where client_id = v_fer_id
     and url like '%1Kdjnp7f9nVJidKVHrTXe7DrBpn-PL2BniJZBWj1-0nc%';

  -- Links oficiais do ClickUp da Fernanda (@fernandalimapediatria) em Nossos links
  if not exists (
    select 1 from public.references_items
    where client_id = v_fer_id
      and url like '%1100730000003578%'
  ) then
    insert into public.references_items (client_id, title, category, url, notes, sort_order)
    values
      (
        v_fer_id,
        'Entregas e roteiros no ClickUp',
        'Documento',
        'https://app.clickup.com/90182538463/v/li/1100730000003578',
        'Lista principal de roteiros, aprovações e entregas semanais da @fernandalimapediatria.',
        1
      ),
      (
        v_fer_id,
        'Banco de assuntos da Fernanda (ClickUp)',
        'Documento',
        'https://app.clickup.com/90182538463/v/li/901818287772',
        'Pautas, temas e ideias organizadas para os próximos vídeos.',
        2
      ),
      (
        v_fer_id,
        'Funil de produtos (ClickUp)',
        'Documento',
        'https://app.clickup.com/90182538463/v/li/901820299907',
        'Organização dos produtos, aulas e entregas da esteira.',
        3
      ),
      (
        v_fer_id,
        'Fluxo de produção de conteúdo (ClickUp)',
        'Documento',
        'https://app.clickup.com/90182538463/docs/2kzmrn6z-1158/2kzmrn6z-318',
        'Passo a passo combinado para roteiros, gravações e aprovação.',
        4
      ),
      (
        v_fer_id,
        'Legenda de status do ClickUp',
        'Documento',
        'https://app.clickup.com/90182538463/docs/2kzmrn6z-5718/2kzmrn6z-478',
        'Guia rápido do significado de cada etapa dentro do ClickUp.',
        5
      ),
      (
        v_fer_id,
        'Pasta VSL editada (Google Drive)',
        'Documento',
        'https://drive.google.com/drive/folders/1QAuoFifL_1ykfYVXbbcMNm_LhjWcbYUm?usp=drive_link',
        'Pasta oficial da VSL editada fixada no grupo Funil.',
        6
      ),
      (
        v_fer_id,
        'Anúncios editados Leva 01 (Google Drive)',
        'Documento',
        'https://drive.google.com/drive/folders/1qL_CSWwlvrzM6PgcvIZSoGR7LSPE9gcD?usp=drive_link',
        'Criativos Ad01 a Ad11 editados e prontos para tráfego.',
        7
      ),
      (
        v_fer_id,
        '4 Microleads + Anúncios Leva 02 (Google Drive)',
        'Documento',
        'https://drive.google.com/drive/folders/1_n8JKo96Z8hvdbcX8gOl-aTgW7pRtFfs?usp=sharing',
        'Microleads 1 a 4 e novos anúncios gravados para o relançamento.',
        8
      ),
      (
        v_fer_id,
        'Aulas editadas do curso (Google Drive)',
        'Documento',
        'https://drive.google.com/drive/folders/1_e-dgLo_yajJ625WhGQor7vc-xJoPrrQ?usp=drive_link',
        'Aulas editadas prontas para revisão e subida na Hubla.',
        9
      ),
      (
        v_fer_id,
        'Plataforma Mamaoca (App)',
        'Apresentação',
        'https://mamaoca.lovable.app',
        'Ferramenta e vitrine do produto Mamaoca.',
        10
      ),
      (
        v_fer_id,
        'Sala Google Meet recorrente (Produtos digitais)',
        'Documento',
        'https://meet.google.com/xou-odsi-npi',
        'Sala fixa das reuniões de segunda 09h e sábado 08h (horário de Brasília).',
        11
      ),
      (
        v_fer_id,
        'Pasta de depoimentos (Google Drive)',
        'Documento',
        'https://drive.google.com/drive/folders/13nYxpBAu1Y5ibx59XaM1bNxJRPUBeG-6?usp=sharing',
        'Depoimentos de mães e pacientes para provas sociais e anúncios.',
        12
      );
  end if;

  -- Entregas críticas da semana (Admin checklist), incluindo Carrossel de objeções (humano)
  if not exists (select 1 from public.checklist_items where client_id = v_fer_id) then
    insert into public.checklist_items (
      client_id, title, details, source_group, requested_by, deliverable_type, due_label, week_label, priority, is_done, sort_order
    )
    values
      (
        v_fer_id,
        'Carrossel de anúncio com objeções do orgânico e DMs (redação 100% humana)',
        'Produção exclusivamente humana (Lorena e equipe) usando as objeções literais recebidas diariamente nas DMs e comentários "gabaritei" do orgânico.',
        'Tráfego pago',
        'Lorena',
        'Carrossel anúncio',
        '17/12',
        'Semana atual',
        'urgente',
        false,
        1
      ),
      (
        v_fer_id,
        'Enviar repasse das comissões das 4 vendas Hubla + contrato revisado (meta 10 vendas)',
        'Calcular divisão de lucros na aba Financeiro, enviar primeiro Pix à Fernanda e formalizar marco das 10 primeiras vendas para sociedade.',
        'Financeiro',
        'Lorena + Matheus',
        'Repasse',
        '15/12',
        'Semana atual',
        'urgente',
        false,
        2
      ),
      (
        v_fer_id,
        'Publicar formulário de qualificação de matrícula para as 4 compradoras da Hubla',
        'Usar as 10 perguntas prontas na aba Comercial > Formulário de matrícula e disparar no WhatsApp/e-mail das compradoras.',
        'Produto',
        'Lorena',
        'Formulário',
        '18/12',
        'Semana atual',
        'alta',
        false,
        3
      ),
      (
        v_fer_id,
        'Semana 1 do Workshop 16/01/2027: escrever 6 anúncios + página de ingresso + 12 stories',
        'Captação de gestantes para a aula fechada de sábado 16/01/2027 (As primeiras 48 horas da amamentação) vendendo o Grupo 0 a 3 anos.',
        'Lançamento 16/01/2027',
        'Lorena',
        'Copy lançamento',
        '20/12',
        'Semana 1 (14 a 20/12)',
        'urgente',
        false,
        4
      ),
      (
        v_fer_id,
        'Reescrita da VSL (Derick Carneiro + Carta de 16 palavras) cortando queda do minuto 18',
        'Reduzir de 30 a 38 min para 12 a 16 min com pitch aos 10 a 12 min + teste paralelo de página escrita curta.',
        'Funil perpétuo',
        'Lorena',
        'VSL',
        '12/01',
        'Janeiro',
        'alta',
        false,
        5
      ),
      (
        v_fer_id,
        'Conectar Meta Marketing API oficial (System User ads_read + Hubla webhook)',
        'Configuração técnica do Matheus para espelhamento seguro dos anúncios (estilo UTMify) sem risco de robô.',
        'Infraestrutura Meta',
        'Matheus',
        'Integração API',
        '05/01',
        'Janeiro',
        'alta',
        false,
        6
      );
  end if;

  -- Card rastreado em Roteiros > Anúncios para o Carrossel de Objeções (redação humana)
  if not exists (
    select 1 from public.scripts
    where client_id = v_fer_id and code = 'AD-CAR-01'
  ) then
    insert into public.scripts (
      client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order
    )
    values (
      v_fer_id,
      'AD-CAR-01',
      'Carrossel de anúncio: objeções do orgânico e DMs (redação humana)',
      'Anúncio',
      'ESCOPO TRAVADO: Redação 100% humana (Lorena / equipe). Não delegar escrita final para IA.\n\nBase obrigatória:\n1. Coletar as 5 objeções mais frequentes das DMs diárias da Fernanda (ex: cesárea agendada, 2ª viagem com trauma anterior, medo de pouco tempo, "meu bebê não pega").\n2. Cruzar com comentários literais do orgânico ("gabaritei", intervenções na maternidade).\n3. Destino: Workshop pago 16/01/2027 (gestantes) e front-end de amamentação na Mamaoca.',
      '',
      'em_producao',
      'Espaço reservado para a copy humana final.',
      1
    );
  end if;

  -- Metas comerciais estruturantes (aba Métricas)
  if not exists (select 1 from public.commercial_goals where client_id = v_fer_id) then
    insert into public.commercial_goals (
      client_id, pillar, horizon, title, current_value, target_value, progress_pct, owner_label, notes, status, sort_order
    )
    values
      (v_fer_id, 'comercial', 'Dez/2026', 'Validar 10 primeiras vendas (marco de sociedade)', '4 vendas', '10 vendas', 40, 'Lorena + Matheus', '4 vendas Hubla concluídas; faltam 6 para ativar sociedade.', 'em_andamento', 1),
      (v_fer_id, 'comercial', '16/01/2027', 'Workshop pago para gestantes (aula fechada Zoom)', 'Planejado', '160 inscritas · 18 vendas Grupo', 15, 'Fernanda + Zampri', '2 semanas de captação (28/12 a 15/01) + venda do Grupo 0 a 3 anos.', 'em_andamento', 2),
      (v_fer_id, 'comercial', 'Diário', 'Operação comercial no Direct', 'Iniciando', '20 abordagens/dia', 25, 'Comercial', 'Planilha CRM e gráfico de conversão na aba Comercial.', 'em_andamento', 3),
      (v_fer_id, 'alcance', '2027', 'Escalar @fernandalimapediatria para 100k+ seguidores', '~100k', '150k+ qualificados', 65, 'Fernanda + Lorena', 'Pilares Autópsias da indústria e série Lado B do berço.', 'no_alvo', 4);
  end if;
end $do$;

commit;

-- ============================================================================
-- PASSO PARA TORNAR O MATHEUS ADMIN TOTAL DE TODAS AS CLIENTES
-- ============================================================================
-- 1. No Supabase > Authentication > Users > Add user > Create new user:
--    cadastre matheus.oliver353@gmail.com (marque Auto Confirm User).
-- 2. Execute este bloco no SQL Editor (dá acesso Admin total a todas as clientes):
--
-- insert into public.admin_users (user_id, email, display_name)
-- select id, email, 'Matheus'
-- from auth.users
-- where lower(email) in (
--   lower('matheus.oliver353@gmail.com'),
--   lower('grupozampri@gmail.com'),
--   lower('gruposzampri@gmail.com')
-- )
-- on conflict (user_id) do update set display_name = excluded.display_name;
-- ============================================================================
