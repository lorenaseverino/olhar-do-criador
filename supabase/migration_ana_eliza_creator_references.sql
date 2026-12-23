-- ============================================================================
-- Olhar do Criador: Referências de Filmagem & Edição para Ana Eliza (Conteúdo das Índias)
-- Apenas prévia do vídeo, creator e link para assistir (+ leitura liberada para equipe)
-- ============================================================================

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

do $$
declare
  v_ana_id bigint;
begin
  select id into v_ana_id
  from public.clients
  where slug = 'ana-eliza'
  limit 1;

  if v_ana_id is null then
    raise exception 'Cliente ana-eliza não encontrado em public.clients';
  end if;

  update public.references_items
     set sort_order = 70
   where client_id = v_ana_id
     and url = 'https://www.instagram.com/marinaguaragna/reel/DC_-0wVOV60/';

  -- 1. Marina Guaragna (TikTok Índia)
  if exists (
    select 1 from public.references_items
    where client_id = v_ana_id
      and url = 'https://www.tiktok.com/@marinaguaragna/video/7419752588310105349?q=marina%20guaragna%20india&t=1797317953453'
  ) then
    update public.references_items
       set title = 'Marina Guaragna (Índia)',
           category = 'Filmagem & Edição',
           notes = '[creator:@marinaguaragna]' || chr(10) || '[video:refs/7419752588310105349.mp4]' || chr(10) || '[poster:refs/7419752588310105349.jpg]',
           sort_order = 10
     where client_id = v_ana_id
       and url = 'https://www.tiktok.com/@marinaguaragna/video/7419752588310105349?q=marina%20guaragna%20india&t=1797317953453';
  else
    insert into public.references_items (client_id, title, category, url, notes, sort_order)
    values (
      v_ana_id,
      'Marina Guaragna (Índia)',
      'Filmagem & Edição',
      'https://www.tiktok.com/@marinaguaragna/video/7419752588310105349?q=marina%20guaragna%20india&t=1797317953453',
      '[creator:@marinaguaragna]' || chr(10) || '[video:refs/7419752588310105349.mp4]' || chr(10) || '[poster:refs/7419752588310105349.jpg]',
      10
    );
  end if;

  -- 2. Ponto Azul (Wuhan)
  if exists (
    select 1 from public.references_items
    where client_id = v_ana_id
      and url = 'https://www.instagram.com/reel/DLNLIFrSTuv/'
  ) then
    update public.references_items
       set title = 'Ponto Azul (Wuhan)',
           category = 'Filmagem & Edição',
           notes = '[creator:@pontoazulbr]' || chr(10) || '[video:refs/DLNLIFrSTuv.mp4]' || chr(10) || '[poster:refs/DLNLIFrSTuv.jpg]',
           sort_order = 20
     where client_id = v_ana_id
       and url = 'https://www.instagram.com/reel/DLNLIFrSTuv/';
  else
    insert into public.references_items (client_id, title, category, url, notes, sort_order)
    values (
      v_ana_id,
      'Ponto Azul (Wuhan)',
      'Filmagem & Edição',
      'https://www.instagram.com/reel/DLNLIFrSTuv/',
      '[creator:@pontoazulbr]' || chr(10) || '[video:refs/DLNLIFrSTuv.mp4]' || chr(10) || '[poster:refs/DLNLIFrSTuv.jpg]',
      20
    );
  end if;

  -- 3. Marê / Nossa UOL (Ushuaia)
  if exists (
    select 1 from public.references_items
    where client_id = v_ana_id
      and url = 'https://www.instagram.com/reel/Dbc_--pByOm/'
  ) then
    update public.references_items
       set title = 'Marê · Nossa UOL (Ushuaia)',
           category = 'Filmagem & Edição',
           notes = '[creator:@mare]' || chr(10) || '[video:refs/Dbc_--pByOm.mp4]' || chr(10) || '[poster:refs/Dbc_--pByOm.jpg]',
           sort_order = 30
     where client_id = v_ana_id
       and url = 'https://www.instagram.com/reel/Dbc_--pByOm/';
  else
    insert into public.references_items (client_id, title, category, url, notes, sort_order)
    values (
      v_ana_id,
      'Marê · Nossa UOL (Ushuaia)',
      'Filmagem & Edição',
      'https://www.instagram.com/reel/Dbc_--pByOm/',
      '[creator:@mare]' || chr(10) || '[video:refs/Dbc_--pByOm.mp4]' || chr(10) || '[poster:refs/Dbc_--pByOm.jpg]',
      30
    );
  end if;

  -- 4. Marina Guaragna (Ilha povoada)
  if exists (
    select 1 from public.references_items
    where client_id = v_ana_id
      and url = 'https://www.tiktok.com/@marinaguaragna/video/7543761320911441208?q=marina%20guaragna%20india&t=1797317953453'
  ) then
    update public.references_items
       set title = 'Marina Guaragna (Ilha mais povoada)',
           category = 'Filmagem & Edição',
           notes = '[creator:@marinaguaragna]' || chr(10) || '[video:refs/7543761320911441208.mp4]' || chr(10) || '[poster:refs/7543761320911441208.jpg]',
           sort_order = 40
     where client_id = v_ana_id
       and url = 'https://www.tiktok.com/@marinaguaragna/video/7543761320911441208?q=marina%20guaragna%20india&t=1797317953453';
  else
    insert into public.references_items (client_id, title, category, url, notes, sort_order)
    values (
      v_ana_id,
      'Marina Guaragna (Ilha mais povoada)',
      'Filmagem & Edição',
      'https://www.tiktok.com/@marinaguaragna/video/7543761320911441208?q=marina%20guaragna%20india&t=1797317953453',
      '[creator:@marinaguaragna]' || chr(10) || '[video:refs/7543761320911441208.mp4]' || chr(10) || '[poster:refs/7543761320911441208.jpg]',
      40
    );
  end if;

  -- 5. Tupi Saravia (Coreia)
  if exists (
    select 1 from public.references_items
    where client_id = v_ana_id
      and url = 'https://www.instagram.com/reel/DdckdaoIhi5/'
  ) then
    update public.references_items
       set title = 'Tupi Saravia (Coreia)',
           category = 'Filmagem & Edição',
           notes = '[creator:@tupisaravia]' || chr(10) || '[video:refs/DdckdaoIhi5.mp4]' || chr(10) || '[poster:refs/DdckdaoIhi5.jpg]',
           sort_order = 50
     where client_id = v_ana_id
       and url = 'https://www.instagram.com/reel/DdckdaoIhi5/';
  else
    insert into public.references_items (client_id, title, category, url, notes, sort_order)
    values (
      v_ana_id,
      'Tupi Saravia (Coreia)',
      'Filmagem & Edição',
      'https://www.instagram.com/reel/DdckdaoIhi5/',
      '[creator:@tupisaravia]' || chr(10) || '[video:refs/DdckdaoIhi5.mp4]' || chr(10) || '[poster:refs/DdckdaoIhi5.jpg]',
      50
    );
  end if;

  -- 6. Ponto Azul (China)
  if exists (
    select 1 from public.references_items
    where client_id = v_ana_id
      and url = 'https://www.instagram.com/reel/DKKUSzvykeD/'
  ) then
    update public.references_items
       set title = 'Ponto Azul (China)',
           category = 'Filmagem & Edição',
           notes = '[creator:@pontoazulbr]' || chr(10) || '[video:refs/DKKUSzvykeD.mp4]' || chr(10) || '[poster:refs/DKKUSzvykeD.jpg]',
           sort_order = 60
     where client_id = v_ana_id
       and url = 'https://www.instagram.com/reel/DKKUSzvykeD/';
  else
    insert into public.references_items (client_id, title, category, url, notes, sort_order)
    values (
      v_ana_id,
      'Ponto Azul (China)',
      'Filmagem & Edição',
      'https://www.instagram.com/reel/DKKUSzvykeD/',
      '[creator:@pontoazulbr]' || chr(10) || '[video:refs/DKKUSzvykeD.mp4]' || chr(10) || '[poster:refs/DKKUSzvykeD.jpg]',
      60
    );
  end if;
end $$;
