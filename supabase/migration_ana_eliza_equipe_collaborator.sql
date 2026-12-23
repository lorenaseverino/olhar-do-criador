-- ============================================================================
-- Olhar do Criador — Acesso geral da Equipe Ana Eliza (Conteúdo das Índias)
-- ============================================================================
-- Cria/vincula o colaborador compartilhado `equipe@aneliza.com` para o time
-- da Ana Eliza (Camila, editor Alê, social media Mabê), isolado apenas ao
-- cliente `ana-eliza`, sem acesso a Kickoff, Feedbacks, Checklist, Contrato ou
-- edição destrutiva de roteiros.
--
-- Pré-requisito no Supabase Dashboard -> Authentication -> Users -> Add user:
--   Email: equipe@aneliza.com | Password: <definida no onboarding> | Auto Confirm: ON
-- ============================================================================

do $$
declare
  v_ana_id bigint;
  v_uid uuid;
begin
  select id into v_ana_id
  from public.clients
  where slug = 'ana-eliza'
  limit 1;

  if v_ana_id is null then
    raise exception 'Cliente ana-eliza não encontrado em public.clients';
  end if;

  select id into v_uid
  from auth.users
  where lower(email) = 'equipe@aneliza.com'
  limit 1;

  if v_uid is null then
    raise exception 'Usuário equipe@aneliza.com não encontrado em auth.users (crie primeiro com Auto Confirm ON)';
  end if;

  insert into public.client_collaborators (
    client_id,
    email,
    display_name,
    role,
    user_id,
    invite_code,
    can_view_kickoff,
    can_view_feedbacks,
    can_view_checklist,
    can_view_contracts
  ) values (
    v_ana_id,
    'equipe@aneliza.com',
    'Equipe Ana Eliza',
    'reviewer',
    v_uid,
    null,
    false,
    false,
    false,
    false
  )
  on conflict (client_id, email) do update set
    display_name = excluded.display_name,
    role = excluded.role,
    user_id = excluded.user_id,
    invite_code = null,
    can_view_kickoff = false,
    can_view_feedbacks = false,
    can_view_checklist = false,
    can_view_contracts = false;
end $$;
