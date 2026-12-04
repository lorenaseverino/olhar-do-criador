-- ============================================================================
-- Olhar do Criador — Migração Completa: Ambiente Diandra Santos (@segueadi)
-- ============================================================================
-- SEGURO PARA ANA ELIZA:
--   * Não altera, apaga nem toca em nenhum registro da Ana Eliza (ou outros clientes).
--   * Atualiza apenas o CHECK de status de roteiros, os triggers de revisão da cliente
--     (para o Modo Tinder funcionar salvando Aprovado / Ajustar / Reprovado) e cria/popula
--     exclusivamente o espaço da Diandra Santos (slug = 'diandra-santos').
--   * Idempotente: pode ser rodado mais de uma vez sem duplicar dados da Diandra.
-- ============================================================================

begin;

-- 1. Atualizar constraint de status na tabela public.scripts para aceitar 'ajustar' e 'reprovado'
do $$
declare
  v_conname text;
begin
  for v_conname in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'scripts'
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ilike '%status%'
  loop
    execute format('alter table public.scripts drop constraint %I', v_conname);
  end loop;
end $$;

alter table public.scripts
  add constraint scripts_status_check
  check (status in ('ideia', 'em_producao', 'aprovacao', 'aprovado', 'ajustar', 'reprovado', 'gravado', 'postado'));

-- 2. Atualizar triggers de proteção para permitir que clientes aprovem/ajustem/reprovem no Modo Tinder
--    mantendo todos os campos editoriais (título, texto, links, ordem) 100% protegidos contra alteração.
create or replace function public.guard_client_script_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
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
    new.sort_order := old.sort_order;
    if new.status not in ('aprovacao', 'aprovado', 'ajustar', 'reprovado') then
      new.status := old.status;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.guard_client_curation_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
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

-- 3. Criar ou atualizar exclusivamente o cliente Diandra Santos e popular seus dados
do $$
declare
  v_diandra_id bigint;
  v_q_id bigint;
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
    kickoff_intro_json,
    status
  )
  values (
    'diandra-santos',
    'Diandra Santos',
    '@segueadi',
    'Segue a Di · VIDI',
    'Marca Pessoal · Posicionamento · Vendas de Alto Valor',
    'diandrasantosrp@gmail.com',
    'SEGUEADI2026',
    'Bem-vinda ao seu QG editorial no Olhar do Criador! Aqui estão suas 3 linhas editoriais, o Modo Tinder para aprovar roteiros e anúncios em segundos, seu Kickoff vivo e o novo Radar focado 100% em marcas pessoais.',
    $json${"intro_paragraphs": ["Este é o seu espaço vivo de Kickoff e Bíblia da Marca dentro do Olhar do Criador. Tudo o que já mapeamos na nossa reunião de 23/10 e no debriefing de 27/11 já está registrado aqui para consulta rápida.", "Sempre que voltar de uma mentoria, fechar uma decisão nova na empresa ou lembrar de uma história boa para virar roteiro, você pode editar ou complementar qualquer bloco aqui. Tudo salva na nuvem na hora."], "objectives": ["Manter a história real, as 4 bandeiras e os limites de marca da Diandra sempre claros para toda a equipe.", "Centralizar regras inegociáveis de posicionamento (como zero palavrão no feed e foco em executivos e empresários).", "Servir de banco vivo para novas histórias de bastidores, reuniões, mentorias e produtos."], "wispr_tip": "Quer responder falando em vez de digitar? Use o ditado de voz do celular ou o Wispr Flow para jogar ideias soltas aqui.", "no_ai_warning": "Sem texto de robô: escreva exatamente do jeito que você falaria numa conversa franca com a Lorena."}$json$::jsonb,
    'ativo'
  )
  on conflict (slug) do update set
    name = excluded.name,
    handle = excluded.handle,
    project_name = excluded.project_name,
    subtitle = excluded.subtitle,
    welcome_note = excluded.welcome_note,
    kickoff_intro_json = excluded.kickoff_intro_json,
    invite_code = case
      when public.clients.user_id is null then coalesce(public.clients.invite_code, excluded.invite_code)
      else null
    end,
    updated_at = now()
  returning id into v_diandra_id;

  -- Limpar apenas dados anteriores da Diandra para manter o script idempotente
  delete from public.kickoff_answers where client_id = v_diandra_id;
  delete from public.kickoff_questions where client_id = v_diandra_id;
  delete from public.scripts where client_id = v_diandra_id;
  delete from public.curations where client_id = v_diandra_id;
  delete from public.references_items where client_id = v_diandra_id;

  -- 3A. Docs & Links + Referências Visuais
  insert into public.references_items (client_id, title, category, url, notes, sort_order) values (
    v_diandra_id, $t$Roteiros Instagram | Segue a Di$t$, $t$Documento$t$, $t$https://docs.google.com/document/d/1TAJR5NUMxnKVVEjVYqCdb7zpPuA4T07CGETwFOQleVA/edit$t$, $t$Documento central de todos os Reels (Segredinhos Sujos, Decifra e Lo-Fi) no padrão AMP.$t$, 10
  );
  insert into public.references_items (client_id, title, category, url, notes, sort_order) values (
    v_diandra_id, $t$Carrosséis | Segue a Di$t$, $t$Documento$t$, $t$https://docs.google.com/document/d/1pYGIG4DnDdfJ1BKxgwbCK6FReuoZ017NsfpxHZxJTrw/edit$t$, $t$Todos os carrosséis (C1 a C5), referências visuais e legendas.$t$, 20
  );
  insert into public.references_items (client_id, title, category, url, notes, sort_order) values (
    v_diandra_id, $t$YouTube | Segue a Di$t$, $t$Documento$t$, $t$https://docs.google.com/document/d/1LlmFJG4adA_ou4uAd6h3kpAQ64iP_mGHj2KIHYr6KB4/edit$t$, $t$Roteiros longos de YouTube (Y1 a Y7), sugestões de título e thumbnail.$t$, 30
  );
  insert into public.references_items (client_id, title, category, url, notes, sort_order) values (
    v_diandra_id, $t$Anúncios | @segueadi$t$, $t$Documento$t$, $t$https://docs.google.com/document/d/1b6OIO8Of_0vSYxZpy_zovJEZkaz2cXIb68nabYaXrdc/edit$t$, $t$Roteiros de anúncios pagos (R1-#1 a R1-#5) com hooks e orientações de gravação.$t$, 40
  );
  insert into public.references_items (client_id, title, category, url, notes, sort_order) values (
    v_diandra_id, $t$Ads 9/11 · Referência de formatação de parágrafos (Braz)$t$, $t$Documento$t$, $t$https://docs.google.com/document/d/1-hHfRrR58JemL9cQhuk-U1GNK-I98tv_VJ2gK0VTeWs/edit?tab=t.0$t$, $t$Referência enviada pelo Braz no grupo para padrão de parágrafos e ritmo de leitura.$t$, 50
  );
  insert into public.references_items (client_id, title, category, url, notes, sort_order) values (
    v_diandra_id, $t$Tela Verde 4 Fotos · Referência de colagem (Segredinhos Sujos)$t$, $t$Formato$t$, $t$https://www.instagram.com/p/DfgmXuXSAXx/$t$, $t$Modelo visual ágil para a Série de IA e testes de Segredinhos Sujos.$t$, 110
  );
  insert into public.references_items (client_id, title, category, url, notes, sort_order) values (
    v_diandra_id, $t$Formato Isabela Matte · Escritório com mídia no centro$t$, $t$Formato$t$, $t$https://www.instagram.com/p/DgQjdm2SBGI/$t$, $t$Preferência visual da Diandra: bem vestida no escritório, imagens aparecendo abaixo do rosto.$t$, 120
  );
  insert into public.references_items (client_id, title, category, url, notes, sort_order) values (
    v_diandra_id, $t$Diva na Cadeira · Estética de estante e stickers (@sciuraglam / R9)$t$, $t$Visual$t$, $t$https://www.instagram.com/reel/DdXYG5Sxh4h/$t$, $t$Referência de composição para R9 (velhinhas italianas e presença no Instagram).$t$, 130
  );
  insert into public.references_items (client_id, title, category, url, notes, sort_order) values (
    v_diandra_id, $t$Carrossel Tela Dividida · Referência para C5 (Seita)$t$, $t$Visual$t$, $t$https://www.instagram.com/p/DMm2uzPy0R3/?img_index=1$t$, $t$Referência visual de contraste lado a lado (Virgínia/WePink vs. CEO da NVIDIA).$t$, 140
  );

  -- 3B. Kickoff (8 perguntas + respostas documentadas das reuniões)
  insert into public.kickoff_questions (client_id, section_key, section_title, question_order, prompt_markdown, helper_text, allows_attachments)
  values (v_diandra_id, $t$parte-1$t$, $t$Parte 1 | História Real e Viradas de Chave$t$, 1, $t$Quais histórias reais da sua trajetória mostram quem você é como empresária e quebram a imagem de "menininha da internet"?$t$, $t$Base registrada do nosso Kickoff de 23/10. Pode editar ou incluir episódios novos quando lembrar.$t$, false)
  returning id into v_q_id;
  insert into public.kickoff_answers (client_id, question_id, answer_text)
  values (v_diandra_id, v_q_id, $t$- Começou cedo: menor aprendiz em farmácia aos 14 (criou método de checar estoque por foto), reabriu e geriu o bar da escola no ensino médio para bancar parte da formatura, trabalhou no clube Recreio da Juventude em Caxias do Sul (primeiro contato com a elite econômica).
- Acelera Serra e startups antes dos 22: quebrou/encerrou 3 negócios (Booking Hair, Bar de Gelo no shopping, MURB) e realizou evento de startups para 3.000 pessoas e 50+ palestrantes nacionais via abordagem direta no LinkedIn.
- Traders Club (TC): desconvidou Rafael Ferri por transparência, depois encarou ele no celular ("você vai prestar atenção em mim ou vou embora"), recusou VTEX, entrou no comercial e montou o marketing do zero com 30 pessoas.
- VIDI e BTG: fundou a agência para sentar à mesa com grandes líderes (como Marta no BTG, onde aprendeu diplomacia corporativa).
- Virada com Hyeser e sociedade com Braz: saiu do burnout de operar para os outros, enxergou o potencial do Braz e montou a própria empresa com ele.$t$);
  insert into public.kickoff_questions (client_id, section_key, section_title, question_order, prompt_markdown, helper_text, allows_attachments)
  values (v_diandra_id, $t$parte-1$t$, $t$Parte 1 | História Real e Viradas de Chave$t$, 2, $t$Quais são as 4 grandes bandeiras que sustentam tudo o que você defende no perfil?$t$, $t$Essas 4 teses guiam os roteiros de Reels, Carrosséis e YouTube.$t$, false)
  returning id into v_q_id;
  insert into public.kickoff_answers (client_id, question_id, answer_text)
  values (v_diandra_id, v_q_id, $t$1. Todo mundo tem uma marca pessoal. A única escolha é se ela será intencional ou se os outros vão definir quem você é.
2. Você é do tamanho dos seus problemas. Crescer é aumentar a capacidade de resolver problemas maiores.
3. Não tente fingir ser maior do que você sustenta. Síndrome do impostor às vezes é só um alerta real de que falta base.
4. O futuro é construído pelas microescolhas repetidas todo dia.$t$);
  insert into public.kickoff_questions (client_id, section_key, section_title, question_order, prompt_markdown, helper_text, allows_attachments)
  values (v_diandra_id, $t$parte-2$t$, $t$Parte 2 | Posicionamento, Limites e Regras de Ouro$t$, 3, $t$O que é proibido no seu perfil e quais cuidados precisamos ter olhando para 2027?$t$, $t$Regras fechadas no Kickoff e na reunião de 27/11.$t$, false)
  returning id into v_q_id;
  insert into public.kickoff_answers (client_id, question_id, answer_text)
  values (v_diandra_id, v_q_id, $t$- ZERO palavrão no feed do Instagram: estamos olhando para negócios grandes no mercado financeiro em 2027 e conversando com executivos e investidores sêniores (60+ anos).
- ZERO ostentação de faturamento: não falar números brutos de faturamento para inflar ego (proteção contra golpistas, hackers e público deslumbrado). Falar de método e geração de negócios.
- ZERO formato print de Twitter nos carrosséis.
- Nos Segredinhos Sujos, a Diandra nunca vira alvo nos comentários: o público reage ao fato/indústria exposta e a leitura técnica da Diandra entra no fechamento.$t$);
  insert into public.kickoff_questions (client_id, section_key, section_title, question_order, prompt_markdown, helper_text, allows_attachments)
  values (v_diandra_id, $t$parte-2$t$, $t$Parte 2 | Posicionamento, Limites e Regras de Ouro$t$, 4, $t$Qual é a sua tese sobre "ser o seu próprio nicho" e quem é o cliente ideal da sua comunicação?$t$, $t$Ponto chave para não confundir alunos iniciantes com empresários avançados.$t$, false)
  returning id into v_q_id;
  insert into public.kickoff_answers (client_id, question_id, answer_text)
  values (v_diandra_id, v_q_id, $t$- Para profissionais comuns (médicos, advogados, arquitetos, nutricionistas, prestadores de serviço), ensinar "você é o seu próprio nicho" é perigoso. Primeiro a pessoa precisa escolher um território claro, um formato validado e repetir até ganhar tração e demanda no direct.
- Público-alvo principal do conteúdo: empresários, especialistas e profissionais experientes que já entregam bom resultado no trabalho, mas perdem espaço para concorrentes piores porque não se posicionam bem na internet.$t$);
  insert into public.kickoff_questions (client_id, section_key, section_title, question_order, prompt_markdown, helper_text, allows_attachments)
  values (v_diandra_id, $t$parte-3$t$, $t$Parte 3 | Produtos, Formatos e Combinado de Dezembro$t$, 5, $t$Como está organizada a esteira de produtos e o que queremos vender pelo conteúdo orgânico?$t$, $t$Alinhamento de produtos para direcionar os CTAs certos.$t$, false)
  returning id into v_q_id;
  insert into public.kickoff_answers (client_id, question_id, answer_text)
  values (v_diandra_id, v_q_id, $t$- Efeito Di (~R$ 450): produto de entrada e volume em tráfego pago (não queremos que o feed pareça só de infoprodutora barata).
- LMP (Método Próprio): migrando para webinário semanal.
- Gênesis (R$ 20k -> R$ 25k): programa de aceleração de 6 meses para construir marca pessoal e geração de demanda. Foco forte de CTA nos conteúdos de Linha 1.
- Serviço completo de posicionamento e conteúdo (R$ 80k por 5 meses): entrega pronta onde o cliente só grava e posta.$t$);
  insert into public.kickoff_questions (client_id, section_key, section_title, question_order, prompt_markdown, helper_text, allows_attachments)
  values (v_diandra_id, $t$parte-3$t$, $t$Parte 3 | Produtos, Formatos e Combinado de Dezembro$t$, 6, $t$Qual é o combinado de formatos e divisão de revisões para dezembro?$t$, $t$Fechado na call de 27/11.$t$, false)
  returning id into v_q_id;
  insert into public.kickoff_answers (client_id, question_id, answer_text)
  values (v_diandra_id, v_q_id, $t$- Reels em dezembro (Janela de Previsibilidade): 80% focados em Segredinhos Sujos (Linha 2 — Decifra, começando pela Série de IA em Tela Verde 4 fotos ou Formato Isabela Matte) e 20% em Lo-Fi e bastidores.
- Carrossel: 1 formato fixo (sem estética de Twitter) + frases estilo Pinterest.
- YouTube: Diandra professoral e técnica (vídeos de 15 a 20 min, sem vlog solto de rotina).
- Revisões: Diandra aprova todo conteúdo orgânico (Instagram e YouTube). Braz revisa e aprova Anúncios / Funil.$t$);
  insert into public.kickoff_questions (client_id, section_key, section_title, question_order, prompt_markdown, helper_text, allows_attachments)
  values (v_diandra_id, $t$parte-4$t$, $t$Parte 4 | Novas Ideias, Mentoria e Bastidores da Semana$t$, 7, $t$O que você aprendeu ou anotou nas últimas mentorias (como a imersão de marca pessoal) que quer trazer para os próximos roteiros?$t$, $t$Espaço aberto para você jogar áudios transcritos, frases soltas ou viradas de chave novas.$t$, false)
  returning id into v_q_id;
  insert into public.kickoff_questions (client_id, section_key, section_title, question_order, prompt_markdown, helper_text, allows_attachments)
  values (v_diandra_id, $t$parte-4$t$, $t$Parte 4 | Novas Ideias, Mentoria e Bastidores da Semana$t$, 8, $t$Quais histórias recentes da empresa, do time ou de reuniões renderiam um vídeo rápido de Linha 3 (A Empresária Decide)?$t$, $t$Pode escrever em tópicos rápidos que a Lorena transforma em roteiro.$t$, false)
  returning id into v_q_id;

  -- 3C. Todos os 18 Roteiros e Anúncios pendentes de aprovação (com texto e link exato da aba)
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$R9$t$, $t$Velhinhas italianas e a regra da presença no Instagram$t$, $t$Reels · Decifra$t$, $body$# **Reels 9**


***Linhas Editoriais 1:*** *Marca Pessoal*

***Justificativa:*** *trabalhando com uma cliente do nicho de italiano que estou saindo do projeto, avaliei essa ideia, que atingiu 1M views:* [*https://www.instagram.com/p/DdyHLeKAFBt/?img\_index=1*](https://www.instagram.com/p/DdyHLeKAFBt/?img_index=1) *e lembrei de você e da frase principal que fala: você tem uma marca pessoal querendo ou não. Aqui, pegamos o hype do low cortisol e da vida italiana, vita lenta, e trazemos para o seu contexto.*

***Formato:*** *carinhosamente apelidado de Diva na cadeira* [*https://www.instagram.com/reel/DdXYG5Sxh4h/?dlrf=MWd0aTA4a2Q4aWM0OQ%3D%3D*](https://www.instagram.com/reel/DdXYG5Sxh4h/?dlrf=MWd0aTA4a2Q4aWM0OQ%3D%3D) 

***Objetivo:***  *atrair novas pessoas enquanto demonstra conhecimento específico em construção de autoridade e marcas pessoais*

***Instruções de gravação:*** *como este é um formato novo, precisa gravar, de preferência, com uma estante de livros de fundo, algo nesse sentido. Precisa deixar um espaço interessante e considerável para que o editor coloque os PDFs ou os stickers da forma que ele for fazer atrás de você. Recomendo gravar este de óculos.*

***Instruções de edição:*** *esse aqui é um estilo muito popular entre as criadoras de conteúdo mais “femininas", tomar cuidado com a composição, caprichar nos efeitos sonoros. Não me diga que é "impaga silhuetas entra atrás", mas também não só silhuetas. Dá para você fazer a dinamicidade com um tankis em tela cheia também*


**Roteiro**

[Neste exato momento, na Itália, tem idosas estão saindo vestidas como se fossem para um casamento só para comprar pão](https://www.instagram.com/mrsmiths/).

*(aparecem fotos e vídeos do perfil* [*@sciuraglam*](https://www.instagram.com/sciuraglam/reels/)*)*

E existe um motivo muito sério para nenhuma delas sair de casa de qualquer jeito.

Isso se chama la bella figura, uma regra social que passa de pai para filho na Itália desde o século 16. Lá, a calçada é a sala de visitas da cidade. Sair de casa amassado, de pijama, é falta de educação com quem divide a rua com você.

Essas mulheres entenderam uma coisa que quase ninguém entende: quando alguém bate o olho em você, é impossível ficar neutro. Em 2 segundos a pessoa já decidiu quem você é. Quem sai na rua como invisível é tratado como invisível.

Hoje a sua calçada é o Instagram. É a sala de visitas de todo mundo que pode te contratar. E tem profissional que estudou 10 anos, entrega um trabalho impecável e sai de pijama nessa calçada: perfil largado, foto aleatória, achando que isso é ser autêntico. Só que essa falta de cuidado já está decidindo quanto o cliente aceita pagar pela sua hora.

Marca pessoal você já tem, querendo ou não. A única escolha que sobra é se ela vai ser feita com intenção ou se vai continuar sendo um acidente na cabeça dos outros. Nenhuma dessas senhoras é rica e todas estão mais bem-vestidas que você. Presença você consegue sem gastar nada.

Você conhece alguém que vai de chinelo para todo lugar? Marca aqui, se tiver coragem. Se gostou, já sabe: segue a Di!


**Legenda**

Confesso que a primeira vez que caí nesse perfil passei uns 20 minutos rolando o feed hipnotizada$body$, $t$https://docs.google.com/document/d/1TAJR5NUMxnKVVEjVYqCdb7zpPuA4T07CGETwFOQleVA/edit?tab=t.pruh4t4tx63x$t$, 'aprovacao', '', 10
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$R10$t$, $t$A frase que falei pro Ferri e o modo de agradar para evitar briga$t$, $t$Reels · Decifra$t$, $body$# **Reels 10**


***Linhas Editoriais 3:*** *Decifra*

***Justificativa:*** *como estará falando de negócios e algo sério, sugiro ir em algum jardim ou verde do condomínio, com vestido vermelho, e editor coloca um blur bem idílico, como em:* [*https://www.instagram.com/p/DOd0X1LjcTY/?img\_index=1*](https://www.instagram.com/p/DOd0X1LjcTY/?img_index=1) 

***Formato:*** *lofi, yap, HORIZONTAL com DJI, e lettering aparecem do lado. exs:* [*https://www.instagram.com/p/DfZ6RtexdaK/*](https://www.instagram.com/p/DfZ6RtexdaK/) *e* [*https://www.instagram.com/p/DfZ4Q6JB7SK/*](https://www.instagram.com/p/DfZ4Q6JB7SK/) 

***Objetivo:***  *demonstrar sua forma de raciocínio e humanizar com história de conflito incitante*

***Instruções de gravação:*** *a câmera não pode estar posicionada nem muito perto nem muito longe, de modo que apareça o ambiente e pareça que você também tirou a ideia dali para gravar na hora com o DJI. Sugestão: fazer de pernas cruzadas, pois o assunto é mais pesado.*

***Instruções de edição:*** *não fazer muitos cortes, apenas de fala quando estritamente necessário, música emocionante de fundo.* *Entender com Diandra qual será o novo modelo e as cores desse estilo de lettering, se vai ser lá em amarelo e itálico estilo filme ou outros. Fazer cortes de fala e deixar o mais orgânico e natural possível. Me chamar no WhatsApp para editar esse.*

**Roteiro**

“Você vai prestar atenção em mim ou vai ficar olhando para o celular? Se for para falar sozinha, eu levanto e vou embora agora."

E foi exatamente assim que eu entrei numa das empresas mais jovens a abrir capital na Bolsa.

*(sorrir para a câmera, bem irônica)*

Caso os seus pais nunca tenham te ensinado por que ser a pessoa boazinha sai caro depois dos 25, eu quero te apresentar o conceito de fawn.

Sabe aquele papo de que o corpo faz três coisas quando sente ameaça ou pressão: luta, fuga ou congelamento?

Então, existe uma quarta reação, o fawn. Em bom português: agradar para não apanhar.

Será que você não está entrando no modo fawn sem perceber?

Às vezes, o seu corpo não está sendo educado: ele só está tentando evitar conflito. 

É que parece que só existem dois caminhos: malandro ou otário, vilã ou mocinha. Eu não quero nenhum dos dois. 

Tenha firmeza o suficiente para ninguém te fazer de trouxa, e autenticidade o bastante para não virar um personagem.

Enquanto uns pedem permissão para sentar na mesa e outros chutam tudo pra cima, eu escolho me levantar da mesa.

Sabe quem vai entregar o espaço que você sonha em ocupar?

Só tem uma pessoa que pode fazer isso.

VOCÊ.

**Legenda**

Foi assim que eu entrei numa das empresas mais jovens a abrir capital na Bolsa.$body$, $t$https://docs.google.com/document/d/1TAJR5NUMxnKVVEjVYqCdb7zpPuA4T07CGETwFOQleVA/edit?tab=t.dca4f2y8hs39$t$, 'aprovacao', '', 20
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$R13$t$, $t$Por que o leão não ataca no safári e como isso te faz sumir no feed$t$, $t$Reels · Decifra$t$, $body$# **Reels 13**

***Linhas Editoriais 3:*** *Decifra****Justificativa:*** *prender 80% das pessoas pela curiosidade biológica de sobrevivência e virar no final para posicionamento e diferenciação.****Formato:*** *com DJI, horizontal ou não*

***Objetivo:*** *trazer pessoas novas****Instruções de gravação:*** *se for possível gravar na hora do safári, esse é um roteiro que tem muito potencial, então eu indico. Se não, pode gravar depois, em um momento oportuno.*

**Roteiro**Sabe por que o leão não ataca as pessoas num carro aberto de safári?

Acabei de voltar da África e a primeira coisa que o guia avisou pra gente foi que existe um único movimento proibido, e, se você fizer, o leão para de te ignorar… Isso aqui pode salvar a sua vida, presta atenção.

Sei lá, eu sempre achava que esses animais já tinham se acostumado com gente ou que tavam sem fome, mas o motivo dele não atacar tem nome: a Regra da Silhueta.

Se todo mundo fica sentado, o cérebro do leão não enxerga as pessoas separadas, e sim o jipe inteiro como se fosse um único bicho gigante de metal, grande demais para ele encarar.

E sabe qual é o movimento proibido? 

rssss ficar em pé. 

No segundo em que alguém levanta do banco, essa pessoa quebra o desenho do bloco e o cérebro do predador reconhece uma presa sozinha.

O curioso é que na savana se misturar no bloco salva a sua vida, mas no mercado essa mesma regra faz você sumir!!! 

Se você fala, se veste e posta exatamente igual a todo mundo da sua área, o cérebro do cliente passa por você do mesmo jeito que o leão passa pelo jipe: ele só vê um bloco único de mais do mesmo e te ignora.

Hoje a sua comunicação destaca você ou te esconde?


**Legenda**

Existe um movimento proibido dentro de um safári... e, se você nunca foi, eu te conto. Voltei da África assim da cabeça! Bom dia, Brasil!$body$, $t$https://docs.google.com/document/d/1TAJR5NUMxnKVVEjVYqCdb7zpPuA4T07CGETwFOQleVA/edit?tab=t.j5oww09pz9gg$t$, 'aprovacao', '', 30
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$R20$t$, $t$"Feito é melhor que perfeito" é o pior conselho para quem está começando$t$, $t$Reels · Lo-Fi$t$, $body$# **Reels 20**

## \[R2 - \#1\] + Lorena  


| **Instruções Especialista** |
| --- |
| Referência [https://www.instagram.com/p/DfimQDHvzhD/](https://www.instagram.com/p/DfimQDHvzhD/) |
| **Instruções Editor** |
| Fazer composição de imagens na estética da Diandra a cada frase que é falada, para conferir dinamismo a esse formato lofi. |
| **Roteiro** |
| "Feito é melhor que perfeito" é o pior conselho que dão para quem ainda não é muito foda no que faz. Você entraria na sala de um cirurgião que diz que "feito é melhor que perfeito"?  Imagina ouvir do seu advogado, cinco minutos antes da audiência: "olha, a defesa não ficou lá essas coisas, mas feito é melhor que perfeito". O feito é melhor do que perfeito a gente guarda para os nossos hobbies.  No hobby tudo bem, para pintar um quadro no domingo ou correr no parque sem olhar o relógio. O problema não é o poder de entrar em ação, sair do lugar é obrigatório.  O problema é que as pessoas usam essa frase como muleta para entregar metade do que poderiam e ainda se darem um tapinha nas costas. O iniciante não tem o direito de "improvisar" ou cortar caminho, porque a obsessão ganha do talento. Todas as vezes. Quem leva a sério sempre passa na frente de quem só leva jeito. Concorda comigo? |
| **Legenda** |
| Um grupo de pesquisadores da Escola de Medicina de Harvard analisou 62 estudos médicos e descobriu um paradoxo: médicos com 20 anos de consultório frequentemente erravam mais diagnósticos do que os residentes, recém-formados. Sabe por que esses médicos veteranos não superaram estudantes?  Enquanto os recém-formados tinham cada exame questionado e corrigido na hora por professores nos hospitais-escola, os veteranos entraram na rotina do consultório e cumprimento de agenda. Só repetir uma tarefa para para "dar como feito" só te deixa mais rápido e confiante em fazer errado.  Qual é a sua opinião sobre? |$body$, $t$https://docs.google.com/document/d/1TAJR5NUMxnKVVEjVYqCdb7zpPuA4T07CGETwFOQleVA/edit?tab=t.hxxb5w3lhq9x$t$, 'aprovacao', '', 40
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$R21$t$, $t$Você já está pronto, só está esperando o cliente adivinhar$t$, $t$Reels · Lo-Fi$t$, $body$# **Reels 21**

## \[R2 - \#1\] + Lorena  


| **Instruções Especialista** |
| --- |
| Gravar dentro do carro, com boa qualidade de luz e sempre olhando diretamente para a câmera, bastante foco no rosto. Usar a voz mais imponente. Referência: [https://www.instagram.com/p/DfmegbRRMdd/](https://www.instagram.com/p/DfmegbRRMdd/) |
| **Instruções Editor** |
| Seguir exatamente esse modelo, com a mesma trilha sonora. Acrescentar legendas. [https://www.instagram.com/p/DfmegbRRMdd/](https://www.instagram.com/p/DfmegbRRMdd/) |
| **Roteiro** |
| **Roteiro** ***Após a frase abaixo, temos o primeiro corte com a música Love Me*** Você tá pronto. ***Segundo corte após a frase abaixo*** Mas você tá se convencendo de que ainda não. ***Terceiro corte com a música*** Você já tem resultado no teu trabalho, já é bom, você tá pronto... mas fica esperando o cliente adivinhar que você existe.  ***Quarto corte!*** Postar com objetivo é a forma mais democrática de crescer financeiramente nessa geração, e você ainda trata isso como hobby.  Liga essa câmera e mostra o que você sabe. ***Último corte*** Tá? Começa hoje. Posta. ***Tela preta*** *POSTA.* |
| **Legenda** |
| Você. Está. Pronto. |$body$, $t$https://docs.google.com/document/d/1TAJR5NUMxnKVVEjVYqCdb7zpPuA4T07CGETwFOQleVA/edit?tab=t.aq0lfu845pw3$t$, 'aprovacao', '', 50
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$R22 / C1$t$, $t$Hailey Bieber e a entrevista de 1 bilhão da Rhode (versão Reels)$t$, $t$Segredinhos Sujos$t$, $body$# **Reels 2**

## \[R2 - \#2\] + Lorena  


| **Instruções Especialista** |
| --- |
| Gravar no formato Isabela Matte, com o celular, enquanto imagens e mídias vão aparecendo embaixo do seu rosto, na altura do busto, sem preencher a tela toda. |
| **Instruções Editor** |
| Seguir esse modelo, mas com mídias embaixo: [https://www.instagram.com/p/DgQjdm2SBGI/](https://www.instagram.com/p/DgQjdm2SBGI/) . Trazer os vídeos mais virais, sem legendas, do TikTok, e outras imagens e refs da marca dela, sempre na horizontal. Exs: [https://www.tiktok.com/@rhode/video/7709568907685711118?q=rhode%20hailey&t=1796125916426](https://www.tiktok.com/@rhode/video/7709568907685711118?q=rhode%20hailey&t=1796125916426)  [https://www.tiktok.com/@nytdealbook/video/7709990547506777374?q=rhode%20hailey&t=1796125916426](https://www.tiktok.com/@nytdealbook/video/7709990547506777374?q=rhode%20hailey&t=1796125916426)  [https://www.tiktok.com/@haileybieber/video/7592846659365768479?q=rhode%20hailey&t=1796125916426](https://www.tiktok.com/@haileybieber/video/7592846659365768479?q=rhode%20hailey&t=1796125916426) |
| **Roteiro** |
| Uma empresa de U$1BI não esquece de treinar a própria fundadora por acidente….  Todo mundo riu da entrevista da Hailey Bieber sem perceber que ela acabou de expor um padrão novo que faz empresas nascerem milionárias. Quando o jornalista número um de negócios perguntou para ela porque a Rhode valia tudo isso, ela respondeu que chegou no valor por um "delírio otimista" da sua cabeça…. Mas se ela está cercada pelos maiores executivos e times de PR do planeta, não faz sentido nenhum achar que ninguém preparou aquela entrevista. E aí fiquei me perguntando: será que ela fez isso de propósito, no estilo Virgínia? Porque olha para o pós: ela virou assunto em uma bolha que nunca pararia para falar de produtos de beleza ao mesmo tempo em que perdeu zero moral com quem realmente passa o cartão nos produtos dela. E, sinceramente? A resposta mais honesta que ela poderia ter dado para aquele jornalista era uma só:  "a minha empresa vale 1 bilhão pelo mesmo motivo que você me convidou para sentar nesse palco hoje, e não o meu diretor financeiro: porque eu sou o produto, e o que eu uso vende." O que quem está rindo ainda não entendeu é que a lógica se inverteu.  Enquanto nos anos 90 os executivos criavam o produto e pagavam um cachê para um famoso fazer a propaganda, hoje temos o contrário:  quem tem marca pessoal e comunidade funda o negócio primeiro e contrata os executivos de operação depois, para rodar a operação. Hoje, o seu CPF é o maior acelerador que o seu CNPJ pode ter e uma marca pessoal bem posicionada.  Na sua opinião, a Hailey Bieber deu um tiro no pé nessa entrevista? E se gostou dessa leitura, já sabe: segue a Di. |
| **Legenda** |
| Quem critica a Hailey Bieber por não falar como uma diretora financeira tradicional ainda está olhando para o mercado de 2026 com a cabeça dos anos 90. Concorda comigo? |

---
Nota: este Reels substitui a versão original de Carrossel (C1) da Hailey Bieber, conforme alinhado na reunião de 27/11.$body$, $t$https://docs.google.com/document/d/1TAJR5NUMxnKVVEjVYqCdb7zpPuA4T07CGETwFOQleVA/edit?tab=t.z9z7rnelaly1$t$, 'aprovacao', '', 60
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$R23$t$, $t$Série IA · Project Glasswing (conferir texto final na aba do Docs)$t$, $t$Segredinhos Sujos$t$, $body$ATENÇÃO (Nota da Lorena): esta aba foi criada no Google Docs com o rascunho do Episódio 1 como base provisória. O texto final deste episódio será atualizado direto na aba.

# **Reels 23**

## \[R2 - \#3\] + Lorena  

**Project Glasswing** 


| **Instruções Especialista** |
| --- |
| Segredinhos Sujos novo, em tela verde com 4 fotos de fundo. |
| **Instruções Editor** |
| Primeiro vamos validar a copy no Reels Teste, então precisa posicionar a Diandra no meio e, caso validado, ela grava no formato padrão. Selecionar fotos e fazer a colagem atrás: [https://www.instagram.com/p/DfgmXuXSAXx/](https://www.instagram.com/p/DfgmXuXSAXx/) |
| **Roteiro** |
| Eles fazem de tudo pelo lucro, inclusive perder dinheiro por um tempo. Hoje, 11 em cada 12 pessoas usam o ChatGPT de graça, o que cria um rombo de quase 4 bilhões de dólares por ano! Mas quem paga essa conta? Cada pergunta sua liga supercomputadores caríssimos na tomada, e o próprio dono já admitiu que perde dinheiro até com quem paga R$ 1.000 por mês de assinatura. Será que as empresas de inteligência artificial ficaram generosas ou isso é só mais uma jogada de marketing? Seja muito bem-vindo a mais um Segredinhos Sujos do Marketing, edição Inteligência Artificial. E esse é o Episódio 1: Fatura Invisível A gente já viu esse filme antes, com essa camerazinha aqui, a Brownie da Kodak.  Eles vendiam ela por 1 dólar, mas toda vez que alguém queria ver as próprias fotos ou tirar fotos novas, era obrigado a pagar de novo para a Kodak revelar e recarregar o rolo. Quanto mais barato vendiam a câmera, mais gente entrava na fila para comprar rolos e revelações para sempre. Eles aceitavam não ganhar nada na caixa sabendo que, em poucas semanas, o comprador gastaria muito mais que US$ 1 comprando rolos de filme e pagando pela revelação.  "You press the button, we do the rest" ("Você aperta o botão, nós fazemos o resto")  Esse é o "prejuízo calculado" para criar o monopólio. Trocaram o rolo de filme pelos tokens da IA, mas mantiveram o mesmo truque sujo.  Hoje, a conta de luz da inteligência artificial ficou tão absurda que a Microsoft está religando uma usina nuclear desativada e a dona do Instagram fechou contratos de energia nuclear suficientes para abastecer milhões de casas, só para manter os computadores ligados. Eles queimam bilhões num prejuízo calculado para deixar você tão viciado na ferramenta que ela vira parte da sua rotina e da sua identidade.  Cada pergunta consome tokens, seu rolo invisível, te obrigando a pagar um pedágio para continuar pensando e produzindo dentro do terreno deles. |
| **Legenda** |
|  |$body$, $t$https://docs.google.com/document/d/1TAJR5NUMxnKVVEjVYqCdb7zpPuA4T07CGETwFOQleVA/edit?tab=t.kxth1c4zt3xj$t$, 'aprovacao', '', 70
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$R26$t$, $t$Série IA · Permanent Underclass (conferir texto final na aba do Docs)$t$, $t$Segredinhos Sujos$t$, $body$ATENÇÃO (Nota da Lorena): esta aba foi criada no Google Docs com o rascunho do Episódio 1 como base provisória. O texto final deste episódio será atualizado direto na aba.

# **Reels 25**

## \[R2 - \#4\] + Lorena  

**Permanent Underclass** 


| **Instruções Especialista** |
| --- |
| Segredinhos Sujos no novo estilo, enunciando tese antes e fazendo formato 4 telas verde. |
| **Instruções Editor** |
| Primeiro vamos validar a copy no Reels Teste, então precisa posicionar a Diandrano meio e, caso validado, ela grava no formato padrão. Selecionar fotos e fazer a colagem atrás: [https://www.instagram.com/p/DfgmXuXSAXx/](https://www.instagram.com/p/DfgmXuXSAXx/) |
| **Roteiro** |
| Eles fazem de tudo pelo lucro, inclusive perder dinheiro por um tempo. Hoje, 11 em cada 12 pessoas usam o ChatGPT de graça, o que cria um rombo de quase 4 bilhões de dólares por ano! Mas quem paga essa conta? Cada pergunta sua liga supercomputadores caríssimos na tomada, e o próprio dono já admitiu que perde dinheiro até com quem paga R$ 1.000 por mês de assinatura. Será que as empresas de inteligência artificial ficaram generosas ou isso é só mais uma jogada de marketing? Seja muito bem-vindo a mais um Segredinhos Sujos do Marketing, edição Inteligência Artificial. E esse é o Episódio 1: Fatura Invisível *Transição com barulho de câmera e tudo fica branco* A gente já viu esse filme antes, com essa camerazinha aqui, a Brownie da Kodak….  Eles vendiam ela por 1 dólar, mas toda vez que alguém queria ver as próprias fotos ou tirar fotos novas, era obrigado a pagar de novo para a Kodak revelar e recarregar o rolo. Quanto mais barato vendiam a câmera, mais gente entrava na fila para comprar os tais rolos e revelações para sempre. Eles aceitavam não ganhar nada na caixa sabendo que, em poucas semanas, o comprador gastaria muito mais que US$ 1 comprando rolos de filme e pagando pela revelação.  *"You press the button, we do the rest" / "Você aperta o botão, nós fazemos o resto"*  Esse é o prejuízo calculado para criar o monopólio. Trocaram o rolo de filme pelos tokens da IA, mas mantiveram o mesmo truque sujo.  Hoje, a conta de luz da inteligência artificial ficou tão absurda que a Microsoft está religando uma usina nuclear desativada…  e a dona do Instagram fechou contratos de energia nuclear suficientes para abastecer milhões de casas, só para manter os computadores ligados. Eles queimam bilhões num prejuízo calculado para deixar você tão viciado na ferramenta que ela vira parte da sua rotina e da sua identidade. |
| **Legenda** |
|  |$body$, $t$https://docs.google.com/document/d/1TAJR5NUMxnKVVEjVYqCdb7zpPuA4T07CGETwFOQleVA/edit?tab=t.dagjnhfvv10g$t$, 'aprovacao', '', 80
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$R27$t$, $t$Série IA · Donos de IA proibindo telas para os filhos (aba no Docs)$t$, $t$Segredinhos Sujos$t$, $body$ATENÇÃO (Nota da Lorena): esta aba foi criada no Google Docs com o rascunho do Episódio 1 como base provisória. O texto final deste episódio será atualizado direto na aba.

# **Reels 26**

## \[R2 - \#4\] + Lorena  

**Donos de IA proibindo telas para os próprios filhos**


| **Instruções Especialista** |
| --- |
| Segredinhos Sujos no novo estilo, enunciando tese antes e fazendo formato 4 telas verde. |
| **Instruções Editor** |
| Primeiro vamos validar a copy no Reels Teste, então precisa posicionar a Diandrano meio e, caso validado, ela grava no formato padrão. Selecionar fotos e fazer a colagem atrás: [https://www.instagram.com/p/DfgmXuXSAXx/](https://www.instagram.com/p/DfgmXuXSAXx/) |
| **Roteiro** |
| Eles fazem de tudo pelo lucro, inclusive perder dinheiro por um tempo. Hoje, 11 em cada 12 pessoas usam o ChatGPT de graça, o que cria um rombo de quase 4 bilhões de dólares por ano! Mas quem paga essa conta? Cada pergunta sua liga supercomputadores caríssimos na tomada, e o próprio dono já admitiu que perde dinheiro até com quem paga R$ 1.000 por mês de assinatura. Será que as empresas de inteligência artificial ficaram generosas ou isso é só mais uma jogada de marketing? Seja muito bem-vindo a mais um Segredinhos Sujos do Marketing, edição Inteligência Artificial. E esse é o Episódio 1: Fatura Invisível *Transição com barulho de câmera e tudo fica branco* A gente já viu esse filme antes, com essa camerazinha aqui, a Brownie da Kodak….  Eles vendiam ela por 1 dólar, mas toda vez que alguém queria ver as próprias fotos ou tirar fotos novas, era obrigado a pagar de novo para a Kodak revelar e recarregar o rolo. Quanto mais barato vendiam a câmera, mais gente entrava na fila para comprar os tais rolos e revelações para sempre. Eles aceitavam não ganhar nada na caixa sabendo que, em poucas semanas, o comprador gastaria muito mais que US$ 1 comprando rolos de filme e pagando pela revelação.  *"You press the button, we do the rest" / "Você aperta o botão, nós fazemos o resto"*  Esse é o prejuízo calculado para criar o monopólio. Trocaram o rolo de filme pelos tokens da IA, mas mantiveram o mesmo truque sujo.  Hoje, a conta de luz da inteligência artificial ficou tão absurda que a Microsoft está religando uma usina nuclear desativada…  e a dona do Instagram fechou contratos de energia nuclear suficientes para abastecer milhões de casas, só para manter os computadores ligados. Eles queimam bilhões num prejuízo calculado para deixar você tão viciado na ferramenta que ela vira parte da sua rotina e da sua identidade. |
| **Legenda** |
|  |$body$, $t$https://docs.google.com/document/d/1TAJR5NUMxnKVVEjVYqCdb7zpPuA4T07CGETwFOQleVA/edit?tab=t.q0lfizibdbpv$t$, 'aprovacao', '', 90
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$C3$t$, $t$Seu concorrente liga a câmera e você não (ajustar final com PDF)$t$, $t$Carrossel$t$, $body$ATENÇÃO (Revisão pendente): Diandra pediu para avaliar fechar este carrossel com um PDF prático de exercícios para perder a vergonha de gravar.

**Slide 1 (fazer esse primeiro slide em modelo contrastante, usando fotos dos carrosséis antigos e do Drive que enviei)**

Seu concorrente pode não saber metade do que você sabe…

a diferença entre vocês é que ele liga a câmera e você não

**Slide 2** 

Se existisse um jeito de crescer e fechar clientes sem dar a cara, eu seria a primeira a vender e ganharia 10x mais, porque é o sonho de todo profissional que chega na minha empresa. 

Mas adivinha?

**Slide 3** 

Não existe mais esconderijo para quem quer crescer!

Até algum tempo atrás, quem tinha vergonha de aparecer ainda conseguia se esconder atrás de posts mais informativos ou só carrosséis…

**Slide 4** 

… mas o relatório de tendências para 2027 da Euromonitor escancarou que isso mudou: 81% das pessoas já usam a inteligência artificial para tirar dúvidas técnicas de graça no dia a dia.

**Slide 5** 

Por outro lado, só 19% confiam em algo que não tem rosto e voz humana na hora de comprar.

Ou seja: quando você esconde a sua cara e posta só explicações, tecniquês,  está entregando a parte que o robô já dá de graça e escondendo a única coisa pela qual o cliente aceita pagar.

**Slide 6** 

Se você continuar esperando "perder a timidez" para dar a cara no seu negócio, o ano que vem vai sair muito caro para você.

**Slide 7** 

E eu sei que você diz que não grava por falta de tempo ou de câmera legal, mas em 95% das vezes isso é mentira.

Provavelmente você não aparece porque tem pavor de um colega de profissão rir e dizer que "virou influenciador".

**Slide 8** 

Mas deixa eu te lembrar de um detalhe? Quem paga as suas contas não é o **colega**, é **cliente**.

**Existe um meio-termo entre expor a sua vida inteira na internet e se matar de trabalhar em silêncio sendo invisível.**

**Slide 9** 

Esse meio-termo é construir uma marca pessoal intencional: você não aparece para mostrar o que comeu no café da manhã, mas aparecer para mostrar a sua visão, bastidores de trabalho e a segurança de quem domina o que faz.

**Slide 10**

Manda esse post para aquele profissional brilhante que você conhece, mas que ninguém na internet sabe que existe.

**Ele precisa ler isso antes de 2027.**

**Legenda** 

A vergonha de gravar nunca passa sozinha... Ela só diminui quando o seu conteúdo e os clientes que vêm dele começam a te pagar uma viagem, um carro, uma casa.

E se você quer aprender a posicionar o seu nome e gerar demanda sem precisar virar personagem, já sabe: segue a Di.$body$, $t$https://docs.google.com/document/d/1pYGIG4DnDdfJ1BKxgwbCK6FReuoZ017NsfpxHZxJTrw/edit?tab=t.4rzmg8imiuca$t$, 'aprovacao', '', 100
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$C5$t$, $t$Por que toda marca agora parece uma seita?$t$, $t$Carrossel$t$, $body$**Penso em um design assim, com seleção de vídeos de unboxing do lado, outros vídeos e conteúdos virais para fazermos um “tela dividida”em estático** [**https://www.instagram.com/p/DMm2uzPy0R3/?img\_index=1**](https://www.instagram.com/p/DMm2uzPy0R3/?img_index=1) 


**Slide 1 (de um lado, Virginia (com roupa do julgamento das bets) + logo WePink e do outro dono da NVIDIA + logo… em vermelho)**

Por que toda a **marca** agora 

parece uma **seita**?


**Slide 2**

Hoje as pessoas trabalham sozinhas na frente de uma tela, não conhecem o vizinho de porta e perderam a fé nos políticos e nas instituições.


91% das pessoas confiam mais nas marcas do que no governo ou na imprensa.

Só uma coisa não mudou…


Fonte: Edelman Trust Barometer, 2026 ([https://www.edelman.com/trust/2026/trust-barometer](https://www.edelman.com/trust/2026/trust-barometer))


**Slide 3**

O nosso cérebro continua sendo **tribal**. 


Ele entra em alerta quando sente que não faz parte de um grupo, então o consumo ocupou exatamente os espaços que a religião e a comunidade têm deixado v a z i o s.


**Slide 4**

É por isso que marcas de esporte, educação e beleza já estão migrando para cultos presenciais: provas como o Hyrox, clubes de corrida às 5AM que terminam em cafeterias com DJs, unboxings cheios de rituais…


**Slide 5 (cérebro com essas coisas)**

Uma seita alivia esse cansaço porque entrega um **pacote fechado de visão de mundo**: ela te diz como se vestir, o que comer, quais palavras usar e o certo e errado.


**Slide 6**

Steve Jobs mesmo seguia na Apple o princípio da famosa frase de Henry Ford: "se você perguntasse às pessoas o que elas queriam, elas diriam um cavalo mais rápido", mas ele criou o carro.


**Slide 7**

As pessoas querem seguir quem tem **coragem de apontar a direção.**


E existe um motivo financeiro urgente pelo qual você deveria estar olhando para isso com mais atenção...


**Slide 8**

Comprar atenção no Meta e no Google nunca foi tão caro. 


Só em 2026, o repasse de impostos encareceu os anúncios da Meta no Brasil em 12,15%, e em 2027, com o avanço da reforma tributária, essa conta vai continuar subindo.


**Slide 9**

Enquanto uma marca comum tem consumidores, uma marca memorável tem evangelizadores: pessoas que entram em fila de espera, compram todo lançamento, defendem a marca nos comentários e ainda indicam para amigos.


Toda marca que cria esse nível de devoção usa exatamente as mesmas 5 engrenagens nos bastidores.


**Slide 10 (print vídeo YouTube)**

Eu acabei de publicar um vídeo novo no meu canal do YouTube abrindo quais são essas **5 peças e como você monta cada uma delas na sua marca pessoal**, passo a passo.


Comenta SEITA aqui embaixo que eu te envio o link!


**Legenda**

Por que toda marca hoje em dia parece uma seita?$body$, $t$https://docs.google.com/document/d/1pYGIG4DnDdfJ1BKxgwbCK6FReuoZ017NsfpxHZxJTrw/edit?tab=t.i9bugy8m88qk$t$, 'aprovacao', '', 110
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$Y4$t$, $t$How Brands Grow: o livro que me ensinou a ser a primeira escolha$t$, $t$YouTube$t$, $body$**Y4**

Inspiração: [https://www.youtube.com/watch?v=jr796x0sFfg](https://www.youtube.com/watch?v=jr796x0sFfg) 

## **Título: O livro que me ensinou a ser a primeira escolha das pessoas**

## **Sugestão 2: Você não tem uma marca até entender isto**

## **Thumb: Eu li para você não errar**

Segurando o livro

**Roteiro**

Em 1853, um inventor chamado Elisha Otis criou o freio de segurança que impedia os elevadores de despencarem. O produto dele era perfeito, mas tinha um detalhe: quase ninguém comprava. 

Ele passava o dia tentando explicar a engenharia das travas de ferro, mas o medo das pessoas falava muito mais alto.

Até que, na Feira Mundial de Nova York de 1854, ele parou de explicar a técnica.

O que ele fez? Subiu numa plataforma lá no teto de um salão lotado e mandou um assistente cortar a única corda do elevador com um machado na frente de todo mundo.

A plataforma travou no ar, a multidão perdeu o fôlego e as encomendas explodiram na mesma semana.

Ali caiu a ficha dele: o problema nunca foi o elevador. Sabe qual era o problema? 

A falta de clareza, que deixava as pessoas inseguras na hora de comprar. Porque a competência técnica é muda, gente. Ficar explicando como o seu trabalho funciona nos bastidores não convence ninguém se a pessoa não bater o olho e sentir segurança imediata em você.

Hoje, usando exatamente essa ciência de como a mente humana decide, você consegue vender muito mais caro que o seu concorrente simplesmente por ser o primeiro nome que pisca na cabeça do cliente, mesmo que a sua empresa ainda seja menor que a dele.

É isso que prova um dos livros mais importantes já escritos sobre crescimento de negócios: How Brands Grow, do professor Byron Sharp. E neste vídeo eu vou te mostrar como aplicar essa engenharia na sua marca pessoal para parar de brigar por migalhas e se tornar a primeira escolha das pessoas.

Até 2010 as maiores agências de publicidade do mundo acreditavam em teorias sobre fidelidade e diferenciação que não resistiram aos temidos… dados.

Autores clássicos como Philip Kotler e David Aaker enchiam salas inteiras para defender que o caminho da riqueza era encontrar um nicho minúsculo e viver da lealdade eterna desses poucos compradores.

Só que ninguém tinha colocado essas teorias à prova em estudos de consumo.

Até que o professor Byron Sharp e os pesquisadores do Ehrenberg-Bass Institute, na Austrália, fizeram o que os marqueteiros tradicionais evitavam: foram olhar os registros de compras de milhões de lares em dezenas de países.

O que eles descobriram foi um divisor de águas: a chamada Lei do Duplo Risco. Marcas pequenas apanham duas vezes: têm muito menos compradores e, para piorar, esses poucos compradores são ligeiramente menos fiéis do que os das marcas grandes.

Muita gente imagina, por exemplo, que a Coca-Cola é bilionária porque tem um grupo de consumidores viciados tomando três latas por dia.

Só que, quando você puxa o gráfico de vendas, a esmagadora maioria do faturamento vem dos chamados light buyers, que são aquelas pessoas que compram uma única lata no ano inteiro, em um dia quente de trânsito ou no aeroporto.

Na verdade, a quantidade mais comum de vezes que uma pessoa compra Coca-Cola no período de 12 meses é tipo… zero.

Isso derruba aquela frase que todo mundo repete na internet de que você só precisa ter 10 ou 100 fãs superfiéis que compram tudo de você para ficar rico. Na vida essa conta não fecha, tá provado.

O cliente não vira fiel antes de a sua empresa crescer, o que acontece é que ele compra de novo porque você ficou grande e presente demais para ser esquecido. 

Se você tenta sustentar a sua empresa espremendo sempre os mesmos 10 clientes antigos ou a mesma meia dúzia de seguidores que te adoram no direct, uma hora o dinheiro deles acaba e o seu negócio também… 

Ai, Di, mas e o que eu faço? É o que vamos ver agora. O crescimento meeeesmo acontece quando você atrai compradores ocasionais que sentem a dor que você resolve, mas que mal te conhecem.

Byron Sharp resume essa resposta em duas forças fundamentais: disponibilidade física e disponibilidade mental.

A primeira força, a **disponibilidade física**, podemos ler como o quão simples e rápido é encontrar e pagar pelo seu serviço.

No supermercado, a regra da Coca-Cola sempre foi estar ao alcance do braço do desejo em qualquer esquina, certo? No digital e na sua marca pessoal, a gente pode traduzir essa disponibilidade na fluidez dos seus canais de venda.

Se uma pessoa assiste a um vídeo seu, reconhece a sua competência, clica no seu perfil e gasta mais de 3 segundos tentando adivinhar o que você vende, para quem você presta serviço ou onde ela clica para contratar, a venda morre antes de começar. 

A segunda força é a **disponibilidade mental**, a probabilidade de o seu nome ser o primeiro reflexo que pisca na memória do comprador quando uma dor específica aperta. O livro chama esses gatilhos de Pontos de Entrada na Categoria.

O cérebro humano tem uma prioridade biológica: economizar energia.

Quando um empresário se cansa de atrair clientes desqualificados que choram por desconto, qual é o primeiro rosto que vem à mente dele? Se essa lembrança imediata não for você, a disputa foi perdida antes mesmo de a concorrência começar.

E aqui o livro destrói outro fetiche do mercado: a obsessão por ter um diferencial técnico exclusivo.

Presta atenção numa coisa: ter um diferencial forte e um método próprio continua sendo fundamental no seu processo de venda, na hora em que o cliente já sentou na sua frente para fechar o contrato e entender como você entrega. 

Só que na sua comunicação, lá no feed, onde você disputa um segundo da atenção de quem está passando o dedo na tela, o diferencial técnico sozinho não faz ninguém parar para te assistir.

No feed, as pessoas tomam decisões rápidas indo atrás de quem elas reconhecem em fração de segundo. 

Quase ninguém abre o Instagram para comparar minúcias técnicas de currículo entre você e o seu concorrente. Acredita em mim.

É por isso que as marcas mais fortes do mundo constroem **Ativos Distintivos** consistentes: cores padronizadas, símbolos, bordões, enquadramentos de gravação e um tom de voz característico.

No final do livro, o autor apresenta uma recomendação que faz todo sentido para o consumo massivo: ignore a segmentação fechada, mire na população inteira e seja o mais amplamente acessível que puder.


Para sabão em pó, pasta de dente ou refrigerante, essa lógica é perfeita.

Só que, quando você sai do supermercado e entra no território dos serviços de alta complexidade, da consultoria, da medicina ou de contratos de 20 mil, 30 mil ou 50 mil reais, a acessibilidade física irrestrita destrói o valor percebido.

Se qualquer pessoa puder contratar o seu tempo a qualquer hora, com um clique rápido e barato, a percepção de prestígio desmorona e você passa a ser precificado como commodity.

O mercado de alto valor não anula a ciência do Byron Sharp, mas completa essa equação equilibrando a disponibilidade mental ampla com o acesso físico restrito.

Para aplicar essa regra sem baratear o seu nome, negócios de alto padrão utilizam três princípios.

O primeiro princípio é **ser famoso para a multidão e acessível para poucos.** 

A sua presença e o seu conteúdo precisam alcançar um público amplo para que o mercado inteiro saiba exatamente quem você é e reconheça o seu peso, enquanto a porta de entrada para os seus contratos mais caros permanece estreita, protegida por processos de seleção e filas de espera. 

É o modelo da Ferrari: o planeta inteiro conhece o carro, mas uma minoria seleta consegue colocar a chave na garagem.

O segundo princípio é vender um **crachá de poder**, não falo aqui apenas uma entrega operacional. No supermercado, a compra é utilitária, no alto valor, o cliente paga pelo orgulho de dizer para o mercado quem cuida das decisões estratégicas dele. 

Pensa na Nespresso: ela não conquistou a liderança do café doméstico premium explicando tecnicalidades de grão, o que ela fez foi desenhar uma atmosfera onde ter a máquina sobre o balcão sinaliza bom gosto e sofisticação para qualquer visita.

O terceiro princípio é estruturar um **clube com padrões rígidos**, onde o cliente paga caro pelo privilégio de pertencer a esse grupo.

**ESPAÇO PARA PERCEPÇÕES PESSOAIS**

O que eu, você e todo profissional pode tirar de mais útil desse livro é: distribuição manda.

Se você não tem gente nova chegando todo santo dia para conhecer o seu trabalho, sua empresa não cresce. Ponto. 

Não adianta se iludir achando que passar o dia inteiro respondendo caixinha de perguntas e mimando a mesma meia dúzia de seguidores no direct vai pagar as suas contas no fim do mês.

Pare de falar apenas com os convertidos. Desenhe o seu conteúdo para furar a bolha e atrair os light buyers, aquelas pessoas novas que ainda não te conhecem, mas que sentem na pele o problema que você resolve. Repita esse posicionamento com disciplina. 

Proteja o acesso aos seus serviços mais caros. Seja generoso e didático ao distribuir suas ideias e análises no conteúdo gratuito, mas mantenha uma régua rigorosa de seleção para quem deseja sentar à sua mesa de negócios.

É assim que você para de disputar atenção por preço e passa a atrair clientes que têm orgulho de pagar caro pelo seu conhecimento. 

Se você já comanda um negócio consolidado, tem uma entrega de excelência nos bastidores, mas sente que o seu posicionamento ainda soa mais do mesmo e quer a minha direção pessoal para desenhar essa engenharia na sua marca ao longo dos próximos 6 meses, o link para aplicar para o Gênesis, meu programa de aceleração, está aqui na descrição deste vídeo. 

Se gostou, deixe o seu like, se inscreva no canal e segue a Di. Até o próximo vídeo!

**Legenda**

Hoje eu quero abrir com você um dos livros que mais mudou a minha cabeça sobre crescimento de negócios, How Brands Grow, do professor Byron Sharp.


Se você já tem uma entrega de excelência nos bastidores, cansou de ser comparado por preço e quer a minha direção nos próximos 6 meses para virar a primeira escolha do seu mercado, aplica para o Gênesis aqui: lINK

Nos vemos nos bastidores lá no Instagram: @segueadi

\#howbrandsgrow \#byronsharp \#marcapessoal \#vendasaltovalor \#branding \#posicionamento$body$, $t$https://docs.google.com/document/d/1LlmFJG4adA_ou4uAd6h3kpAQ64iP_mGHj2KIHYr6KB4/edit?tab=t.pihhlpnl4g1p$t$, 'aprovacao', '', 120
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$Y5$t$, $t$Torne-se a empresária que você tem medo de ser$t$, $t$YouTube$t$, $body$**Y5**

## **Título: Torne-se a empresária que você tem medo de ser** 

## **Thumb: Diandra no escritório com o livro O Homem e Seus Símbolos de Carl Jung + foto dividida com BOAZINHA (QUEBRA) vs. LÍDER (CRESCE)**

**Roteiro**

Você consegue descobrir o tamanho da ambição de uma mulher pelo cuidado que ela tem para esconder essa ambição dos outros.

Pensa nisso por um instante…. 

Quanto maior é o sonho que mora aí dentro de você, mais esforço você faz para disfarçar, diminuir o tom da sua voz, parecer que nem liga tanto assim…

Na nossa cultura, aprendemos a chamar esse hábito de modéstia. Educação. Ser uma pessoa simples, que não gosta de aparecer.

ISSO NÃO É MODÉSTIA!

Sabe qual é o nome disso? 

Humildade INDEVIDA. Ela é mais comum e mais destrutiva do que a vaidade.

O vaidoso, arrogante, é alguém que calcula o próprio tamanho jogando para cima, essa pessoa acha que merece o que ainda não construiu, só que a própria vida logo coloca ela no lugar…

Mas a pessoa que se diminui faz algo até mais grave: ela assalta a si mesma. 

Isso é um roubo da própria vida, daquilo que, por talento, esforço e vocação, já poderia pertencer a ela.

Então eu quero te fazer uma pergunta muito honesta, para você responder aí no seu silêncio….

Por que nós morremos de medo de parecer arrogantes, de alguém pensar que estamos nos achando, mas não temos medo nenhum de nos encolher todos os dias para caber onde já ficou pequeno para nós?

Hoje eu não quero ficar só na teoria com você. 

Vou colocar uma lente de aumento naquelas pequenas frases e atitudes do seu dia a dia que parecem inofensivas, mas que estão te drenando. 

E, claro, o mais importante, vou te guiar nesse processo, já que, antes de tudo isso aqui *(fotos e vídeos da Diandra palestrando, em eventos…)*, eu já estive no seu lugar.

Sabe quando você conquista um resultado difícil, que custou noites de trabalho, mas quando alguém te elogia você corre para dizer "imagina, não foi nada demais"?

Ou quando você tem um plano grande para o seu negócio, mas só fala dele em tom de brincadeira, dizendo que "está só fazendo um teste", para ninguém notar o quanto você quer aquilo se der errado?

Existe uma versão sua que você esconde de todo mundo. 

Uma versão que sabe exatamente quanto o seu trabalho vale, tem vontade de encerrar uma reunião inútil na metade e que não suporta mais pedir permissão para cobrar mais por um trabalho que DÁ TRABALHO. 

Só que ensinaram para você desde cedo que, para ser aceita e fechar clientes, você precisava ser educadinha, acessível e obediente. 

Eu demorei anos para entender por que ser boazinha custava tão caro nos negócios, até encontrar a resposta na psicologia.

Eu sou a Diandra Santos, empresária e estrategista de marcas pessoais, e este ano eu decidi ler pela segunda vez o último livro que o Carl Jung escreveu antes de morrer, O Homem e Seus Símbolos. 

Nesse livro, mesmo que escrito há muuuito tempo atrás, em 1964, o Jung mostra que o ser humano não decide quem vai respeitar pelas palavras que você fala, viu? 

Mais de 90% das decisões de respeito, confiança e compra acontecem no inconsciente.

O Jung explica que a nossa parte consciente fala por palavras, mas o nosso inconsciente, que é quem toma quase todas as decisões no automático, só entende uma língua: a língua dos símbolos, imagens e postura.

Já temos um vídeo aqui no canal sobre o que pensam de você quando não está na sala, coloque na sua lista de aulas para assistir depois.

Bom, então como a mente inconsciente é treinada pela repetição, cada atitude pequena que você repete na sua rotina…

…toda vez que você encolhe a voz para falar o seu preço ou pede desculpa por cobrar, tudo isso é um comando diário que você envia para o seu próprio cérebro….

e para o cérebro do seu cliente, sobre quem você vai continuar sendo amanhã.

Nesse livro, ele divide o jeito que a gente se apresenta no mundo em duas forças.

A primeira é a Persona, que é a nossa máscara social, o personagem que você monta para todo mundo gostar de você.

Eu sei que você já abriu aquele sorriso amarelo quando o cliente pediu desconto alguma vez…

Pois é, isso é a Persona trabalhando.

A segunda é a Sombra. É tudo aquilo que você foi trancando no porão porque teve medo de parecer dura demais, ambiciosa pra caramba ou diferente do resto da sua área. 

O ponto aqui é que a gente ignora também a nossa força sempre que tem medo de ser rejeitada.

Só que, nos negócios, é justamente ali na Sombra que mora a firmeza para tomar decisões importantes e bancar o próprio valor.

Eu mesma estive nessa armadilha lá atrás, na época que comecei a liderar minha equipe e conheci meu namorado. 

Naquela época, eu achava que para ser uma boa líder eu precisava ser amada por todo mundo, então chegava cedo, passava café, levava pão de queijo para o escritório, tentava suavizar cada cobrança… 

… tudo para ninguém sair chateado comigo. E sabe o que acontecia? Eu carregava a operação inteira nas costas e ninguém assumia mais responsabilidades.

Muita gente cresce até um certo ponto e depois confunde o personagem que trouxe elas até aqui com a postura necessária para seguir e crescer mais. 

Chega uma etapa em que não é mais o esforço bruto que vai te recompensar. É preciso abandonar essa mentalidade, tirar essa "skin" de ser remunerada por horas trabalhadas. 

O jogo aqui é outro, ele passa a exigir trabalho inteligente, e não mais volume de horas, até porque a pessoa que você foi não é a pessoa que vai te levar mais longe.

[Essa pesquisa da Edelman mostra que 91% dos brasileiros só compram quando sentem uma confiança absurda na marca.](https://www.edelman.com/br/pt-br/trust/2026/trust-barometer/report-especial-brand) 

Que tal ativar o outro lado seu: o da estrategista que define regras, avalia risco, sabe dizer não…?

 Mas como acessar esse lado?

Trocando os sinais simbólicos que você emite antes mesmo de começar a vender.

Repara como funciona uma marca como a Hermès ou a Ferrari. Todo mundo conhece, o desejo é enorme, mas quem dita como a compra acontece e quanto custa entrar é a marca. 

Se você fica disponível para todo mundo e tenta agradar qualquer pessoa que aparece, o critério sai do seu negócio. E sem critério, o cliente não te enxerga como exclusiva, o que faz ele começar a te comparar só pelo preço.

Agora, preste atenção num ponto muito importante para você não sair desse vídeo confundindo postura e posicionamento com grosseria. 

O que o Jung fala sobre integrar a Sombra é um processo que ele chama de individuação, o objetivo é equilibrar esses dois lados, e nunca sair atropelando as pessoas. 

Anos atrás, quando fui diretora no mercado financeiro, eu saí do extremo da boazinha e virei um trator que batia todas as metas, mas passava por cima da política interna da empresa, até acabar isolada pela diretoria. 

Só depois, atendendo grandes executivos de banco, eu vivenciei o que o Jung queria dizer com equilíbrio: não há necessidade gritar nem atropelar ninguém quando o seu critério é claro.

"Beleza, Diandra, entendi a teoria, mas como é que eu tiro essa força do papel na minha empresa hoje?" 

Bora lá, eu separei três movimentos práticos baseados nessa psicologia do Jung para você aplicar ainda esta semana.

O primeiro passo é fazer o inventário da sua "vergonha lucrativa". Olha para aquilo que você esconde na sua história ou nos seus gostos pessoais porque tem medo do que os colegas da sua área vão comentar. 

O que acontece é que as pessoas guardam a melhor parte delas, o que há de mais importante no interior, só para caber nos padrões…

quando, na verdade, deveriam estar fazendo o contrário: pegar essa individualidade e autenticidade e transformar numa assinatura. 

E é essa assinatura que vai te diferenciar, guiar tanto o seu negócio quanto como você se apresenta, como você fala sobre seu trabalho, de você. 

Não tente esconder isso! A maior força do seu negócio pode estar na sua maior fraqueza, olhe para aquilo que você tenta esconder..

O segundo passo é trocar as perguntas que você faz antes de tomar uma decisão, saindo da cadeira de pessoa executora para a de empresária. 

Psicologicamente, quem opera na Persona vive fazendo perguntas de defesa e aprovação, porque o único objetivo dessa máscara é evitar conflito e agradar quem tá na sua frente.

Pare de decidir pensando como quem só quer agradar, se perguntando "será que o cliente vai achar caro?" ou "o que eu posto hoje para que muita gente veja?".

No lugar, integre sua força de liderança. É assim que o centro das suas decisões muda: comece a olhar com perguntas de quem constrói sistemas: 

"qual resultado concreto eu entrego?" e "quem eu preciso filtrar para fora da minha empresa para proteger o padrão da minha entrega?". 

Trazer esse novo ângulo é se blindar de trabalho esforçado e começar a pensar com um modelo mental de negócio, o trabalho inteligente que eu te contei agora há pouco.

E o terceiro passo é praticar o seu primeiro "não" consciente na rotina. 

Lembra que o livro do Jung mostra que o inconsciente só aprende pelo que você repete na prática, e não pelo que você promete? 

Você vai destravar a empresária que quer ser quando o seu cérebro vir você sustentando um limite na mesa de negociação, sem voltar atrás.

O jeito que o mercado te enxerga são as decisões que você repete no dia a dia

Daqui para frente, o espaço para marcas mornas e sem opinião vai diminuir cada vez mais. 

Você pode continuar tentando agradar todo mundo com um discurso que faz o seu trabalho parecer igual ao de qualquer concorrente ou pode assumir a liderança do seu território com um código claro de valores.

E se você já tem uma operação rodando, entrega em alto nível, mas quer a minha ajuda para estruturar o seu posicionamento e cobrar o que o seu trabalho vale, o link de aplicação para o meu acompanhamento está aqui na descrição.

Se inscreve no canal para acompanhar as próximas aulas e, se gostou, já sabe: segue a Di.$body$, $t$https://docs.google.com/document/d/1LlmFJG4adA_ou4uAd6h3kpAQ64iP_mGHj2KIHYr6KB4/edit?tab=t.pqmh6rnzof3h$t$, 'aprovacao', '', 130
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$AD1$t$, $t$[R1 - #1] Talking Head · Caderno vermelho$t$, $t$Anúncio$t$, $body$# \[R1 - \#1\] TALKING HEAD + Lorena  


| **Instruções Especialista** |
| --- |
| Pegar um caderno ou livro vermelho, gravar de óculos, sentada, talking head. |
| **Instruções Editor** |
| Fazer esse estilo de edição “fofinha", "Pinterest", com essa fonte, mas em vermelho, e trazer a gravação da tela com voice over em mobile na hora que ela for explicar [https://www.instagram.com/p/DdjzYdaBY25](https://www.instagram.com/p/DdjzYdaBY25) |
| **Hooks do anúncio** |
| **Vr 1** Eu posso fazer você bater os primeiros 100.000 views em um vídeo até o natal. |
| **Vr 2**  Eu posso resolver o que você vai postar na semana que vem em um minuto. |
| **Vr 3** Vou te mostrar como você pode fazer seu Instagram pagar as suas contas até janeiro. |
| **Corpo do anúncio** |
| Essa é a Escola de Instagram… Todo dia dessa semana eu vou soltar um vídeo contando como eu saí de um perfil de ZERO seguidores para 800.000 em tempo recorde! E em 2027 vou chegar a 1 milhão de seguidores sem postar todo dia. A aula de hoje é: como planejar posts que trazem seguidores. Em primeiro lugar, e é o mais difícil, é você entender que isso que os gurus e perfil de diquinha ensinam, de postar segunda carrossel, terça um post motivacional, quarta um reels de humanização... isso não funciona na prática, tá? Sabe por quê? As pessoas não recebem o seu conteúdo em ordem cronológica!  Olha para o seu feed, para o explorar, o quanto de vídeos antigos, de semana, mês, que não aparecem para você? Essa separação só te dá a impressão de que vai resolver a sua vida, mas é um placebo que na verdade só está adiando o tempo que você levaria para chegar nos 50.000, 100.000 seguidores qualificados… Então, com isso em mente, vamos para o mais fácil. Como organizar seus conteúdos para que todo vídeo seu chegue nessas pessoas?  Abre o TikTok, mesmo que você só poste no Instagram. Clica na lupa, digita o tema do seu trabalho, mas não dá enter!!!!  Essa lista de frases que aparece sozinha embaixo é exatamente o que o seu público está pesquisando essa semana… O nível dois é meu segredinho sujo, dá enter, vai nos três pontinhos lá em cima e filtra pelos vídeos mais curtidos dos últimos 3 meses...  Eu costumo abrir uns 20, mas você não precisa fazer tudo isso.  Separa os 5 que mais tiveram comentários, entende os principais temas dos títulos, o que eles têm em comum e ranqueia os 3 melhores temas para você gravar na semana. Assim você não tem nem que tirar tempo da sua agenda, que eu sei que é lotada, para ficar tirando ideias do zero sempre!! E por último, mas não menos importante: depois de escolher os temas, você precisa encaixar cada um deles nas microviralizações.  Porque não adianta ter o melhor tema em mãos se a pessoa passar reto pelo seu vídeo, pelos 3 primeiros segundos.  As microviralizações são alguns ajustes simples em como você vai falar e também no ritmo do vídeo que vão prender a atenção das pessoas até o fim e fazem o próprio algoritmo entregar o seu perfil para milhares de desconhecidos qualificados. Se você quer passar na frente dos seus concorrentes e ver como aplicar isso no seu perfil ainda hoje, clica no botão aqui embaixo, eu liberei o link dessa aula como um teste fechado só para quem viu esse episódio até o final. Se o link ainda estiver ativo, assiste antes que a gente tire a página do ar. Beijo, tchau! |$body$, $t$https://docs.google.com/document/d/1b6OIO8Of_0vSYxZpy_zovJEZkaz2cXIb68nabYaXrdc/edit?tab=t.0$t$, 'aprovacao', '', 210
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$AD2$t$, $t$[R1 - #2] Narrado · 100 mil seguidores e profissionais de saúde$t$, $t$Anúncio$t$, $body$# \[R1 - \#2\] NARRADO + Lorena  


| **Instruções Especialista** |
| --- |
| Ideia original: [https://www.facebook.com/ads/library/?id=1842040336983908](https://www.facebook.com/ads/library/?id=1842040336983908) |
| **Instruções Editor** |
| Dinâmico, com música de fundo |
| **Hooks do anúncio** |
| **Vr 1** Vou te mostrar como você pode conquistar 100.000 seguidores qualificados 10x mais rápido usando o novo recurso do Instagram que quase ninguém tá falando! |
| **Vr 2**  Se a busca por saúde, estética e qualidade de vida continua batendo recorde todo ano, por que será que tantos médicos e profissionais da saúde excelentes não estão vendendo horrores toda semana pelo Instagram? Bom, se eu fosse destravar um perfil desse nicho antes do ano acabar, eu começaria olhando para um único número. |
| **Vr 3** Uma empresária replicou uma estratégia que eu uso desde 2023 e saiu dos 20.000 para 1,8 milhão de seguidores em menos de um ano, sem postar todo dia e muito menos fazer trend. E para saber se você também pode aplicar isso também, você só precisa olhar uma coisa: |
| **Corpo do anúncio** |
| Sabe o seu perfil no Instagram, que hoje você talvez use mais para consumir conteúdo dos outros e salvar referência do que para vender? Pensa na média de visualizações dos últimos vídeos que você postou… Se a média estiver travada ali entre 200 e 1.000 visualizações, sim, você está qualificado para aproveitar as novas cotas de alcance que o Instagram reservou para contas menores! E para ativar isso, não precisa gastar horas escrevendo roteiros ou gravar com câmera profissional para fazer o Instagram entregar os seus vídeos para pessoas que ainda não te seguem…. Você também não precisa investir em uma agência que só vai te dar mais trabalho de ter que ficar revisando tudo o que sugerem,  nem passar vergonha na frente da sua mãe, tia e colegas apelando para dancinhas ou músicas em alta. Agora que você sabe que está qualificado para receber esse alcance, existem dois caminhos para fazer o seu conteúdo chegar em centenas ou milhares de desconhecidos: O primeiro caminho é tirar dinheiro do bolso todo mês com tráfego pago. O problema é que, quando você patrocina um vídeo que não deu certo sozinho, você só está pagando para atrair gente desqualificada para o seu perfil.  O segundo caminho é pagar o algoritmo com retenção: você coloca as microviralizações no seu vídeo, entra na lista de parceiros oficiais e faz o próprio Instagram te entregar de graça. Eu recomendo fortemente a segunda opção! Diandra, ok, agora como eu ativo as microviralizações?  Você só precisa encaixar os seus vídeos em um único formato viciante, já validado, para começar a postar conteúdos que atraem seguidores qualificados…  daqueles que permitem você cobrar mais caro, construir autoridade e ter o seu nome lembrado no seu mercado. Foi fazendo isso que eu saí, em menos de um ano, de zero para mais de 100.000 seguidores e depois multipliquei esse número em tempo recorde até chegar perto de 1 milhão! E sabe o melhor de tudo? Não precisei postar todo dia, ficar tentando tirar 30 assuntos inéditos da cabeça todo mês e muito menos parar a minha agenda de empresária para viver em função de criar conteúdo. Foi entrando nessa lista de parceiros oficiais do algoritmo que isso foi possível. Se você quer crescer o seu número de seguidores qualificados igual à Marta, que saiu de 20.000 para 1.8 milhões de seguidores…  A Elida, que foi de 1.200 para mais de 130.000 gravando só com o celular… e ao Dr. Raimundo, que ganhou mais de 100.000 seguidores em menos de 4 meses gravando só 2 vezes por mês, hoje é o seu dia de sorte. Enquanto mentorados e empresas me pagam milhares de reais para eu ajustar isso individualmente,  eu me dei uma meta pessoal de fazer mais 50 profissionais baterem até os primeiros 20.000 seguidores antes do natal para eu mostrar nos meus próximos vídeos. Foi por isso que eu liberei uma aula de graça com o passo a passo completo aqui embaixo.  Clica no botão, assiste agora antes que a página saia do ar e depois me manda o print do seu resultado. |$body$, $t$https://docs.google.com/document/d/1b6OIO8Of_0vSYxZpy_zovJEZkaz2cXIb68nabYaXrdc/edit?tab=t.oaw3koz5d37e$t$, 'aprovacao', '', 220
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$AD3$t$, $t$[R1 - #3] Tela Verde · Crescer perfil do zero com celular$t$, $t$Anúncio$t$, $body$# \[R1 - \#3\] TELA VERDE + Lorena  


| **Instruções Especialista** |
| --- |
| Do mesmo jeito em que: [https://drive.google.com/drive/u/3/folders/1OlLhwUKW37crlChYnqypYEjzZuk01pwP](https://drive.google.com/drive/u/3/folders/1OlLhwUKW37crlChYnqypYEjzZuk01pwP) |
| **Instruções Editor** |
| Do mesmo jeito em que: [https://drive.google.com/drive/u/3/folders/1OlLhwUKW37crlChYnqypYEjzZuk01pwP](https://drive.google.com/drive/u/3/folders/1OlLhwUKW37crlChYnqypYEjzZuk01pwP) |
| **Hooks do anúncio** |
| **Hook 1 (vr1)** Se eu fosse crescer um perfil de dentista do zero agora neste final de ano para já começar janeiro com a cadeira cheia, sabe o que eu faria?  E ó: gravando só com o celular no próprio consultório, uma vez na semana, sem fazer dancinha, sem tráfego pago e sem ficar postando antes e depois todo dia.  Já salva essa ordem aí para aplicar no seu próximo vídeo e manda para um colega de profissão desafiando ele a fazer junto. |
| **Hook 2 (vr2)**  Se eu fosse levantar um perfil de arquitetura do zero agora neste final de ano para fechar projetos de alto padrão até dezembro, sabe o que eu faria?  E ó: só com o celular, gravando uma única vez na semana, sem precisar de filmmaker na obra, sem tráfego pago e sem morar nos stories todo dia.  Já anota essa sequência aí para usar no seu próximo post e encaminha para uma amiga arquiteta desafiando ela a aplicar junto com você. |
| **Hook 3 (vr3)** Se eu fosse crescer um perfil de psicóloga do zero agora neste final de ano, sabe o que eu faria?  E ó: só com o celular apoiado na mesa, gravando 5 minutinhos depois de uma sessão ou outra, sem roteiro de ChatGPT, sem tráfego pago e sem virar escrava de postar todo dia.  Já salva essa ordem para colocar em prática no seu próximo vídeo e desafia uma colega sua a fazer o teste com você. |
| **Corpo do anúncio** |
| Eu dividiria em 3 blocos: planejamento, posicionamento e microviralizações. E a ordem importa, tá? Porque o primeiro é o planejamento. É aqui que a maioria já desiste, porque todo mundo quer começar postando todo dia, com uma edição cheia de efeito.  E aí em 2 semanas cansa, né? Então você tem que escolher 1 dia na semana para gravar tudo de uma vez só, sempre no mesmo cenário e com a edição mais simples que der, sem ficar travando a sua agenda todo dia. O segundo é o posicionamento. Em vez de falar lá no seu Instagram que tem "atendimento humanizado", uma coisa que 59 lugares iguais a você falam, você precisa definir quem quer atrair e como quer ser lembrado por essa pessoa. Por exemplo, um posicionamento poderia ser: "atendo empresários e famílias sem tempo, que buscam um resultado de alto padrão sem ter dor de cabeça no processo", entendeu?  Quando você define isso, quem chega pelo vídeo já chega pronto para te contratar. Só que, ó: nada disso vai funcionar se a pessoa sair nos 3 primeiros segundos.  O Instagram entende que o seu conteúdo é ruim e começa a restringir o seu alcance no vídeo seguinte. E aí você continua postando sem nem perceber que está sendo escondido. É por isso que o terceiro bloco é tão importante, que são as microviralizações.  Porque elas são os pré-requisitos que o algoritmo confere no seu vídeo antes de soltar as cotas de alcance para você. E ele reserva uma cota de alcance extra todo dia para perfil pequeno. Ou seja: começar pequeno agora é uma vantagem, não é mais um problema. Só que quase ninguém está falando disso aqui, gente. Foi por isso que eu gravei uma aula gratuita com o passo a passo em 3 blocos curtos de como pegar essas cotas de alcance já no seu próximo conteúdo.  Para assistir agora, é só clicar em Saiba Mais aqui embaixo. Olha o resultado de quem aplicou: a Elida chegou até mim com 1.200 seguidores, gravando com o celular sem 1 centavo de tráfego pago, e fez 5 milhões de visualizações em 1 único vídeo. E o Dr. Raimundo, que estava com o perfil travado em 1.800 visualizações, bateu 3 milhões de views gravando só 2 vezes por mês e ganhou mais de 100 mil seguidores qualificados. Então eu me dei uma meta: fazer 30 profissionais baterem até 100 mil views em um único vídeo antes do Natal. Se esse vídeo chegou até você, é porque o seu perfil está no tamanho certo para fazer isso agora. Então clica em Saiba Mais aqui embaixo e dá o play na aula. Ela fica no ar só hoje, então corre para assistir! |$body$, $t$https://docs.google.com/document/d/1b6OIO8Of_0vSYxZpy_zovJEZkaz2cXIb68nabYaXrdc/edit?tab=t.cu4pwub7nl78$t$, 'aprovacao', '', 230
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$AD4$t$, $t$[R1 - #4] Caixinha de Perguntas · De frente com a Di$t$, $t$Anúncio$t$, $body$# \[R1 - \#4\] CAIXINHA DE PERGUNTAS + Lorena  


| **Instruções Especialista** |
| --- |
| Ideia original: [https://www.instagram.com/p/Ddii\_P4BHns](https://www.instagram.com/p/Ddii_P4BHns)  Gravar de fone, caixinha de respostas. Se validar podemos pensar em duas personagens ou até mesmo convidar mais pessoas para atuar. |
| **Instruções Editor** |
| Caixinha de perguntas, com cortes de fala, escrito no texto “De frente com a Di” |
| **Hooks do anúncio** |
| **Hook 1** ***Ler caixinha*** “Por indicação fecham sem chorar preço. Pelo meu perfil só vem curioso. Onde tô errando?” |
| **Hook 2**  ***Ler caixinha*** “Só outros profissionais da minha área me seguem, e minha família, tô quase desistindoooo” Isso é super comum com profissionais muito técnicos….  Você acabou transformando o seu perfil em sala de aula para os seus concorrentes e o Instagram te colocou na restrição invisível que suja seu algoritmo… … mas dá para sair! |
| **Hook 3** ***Ler caixinha*** “Ao vivo sou super segura com meus clientes, mas ligo a câmera e pareço um robô, tem alguma dica?” Isso acontece porque no ao vivo você conversa sobre o problema do cliente, mas quando liga a câmera tenta falar difícil e aí ninguém quer te ouvir! |
| **Corpo do anúncio** |
| Guarda isso na sua cabeça que vai te economizar centenas de reais em mentorias, equipamentos, e muita dor de cabeça: as pessoas só compram por 3 motivos: ganhar mais dinheiro, melhorar a saúde ou dormir em paz à noite.  Se eu abrir os últimos 6 vídeos do seu Instagram agora, quantos deles são você falando de conteúdo técnico que só quem é da sua área, seu concorrente, vai entender?  Quem vem por indicação de outro paciente já chega com a confiança emprestada de outra pessoa, certo?  É aí que tá o ponto, quem vem pelo seu Instagram está te tratando como mais um porque o seu perfil parece o de todos os outros colegas da sua especialidade. Quantos mostram você trazendo algo novo? Esse tipo de conteúdo-enciclopédia treina o paciente a pesquisar o nome do procedimento e cotar o mais barato com outro, é óbvio!  É por isso que todos os especialistas que querem vender pelo Instagram, começar a ser reconhecidos e autoridade, precisam focar nas microviralizações… … que são os pré-requisitos que o algoritmo lê no seu vídeo para liberar as cotas de alcance extra e entregar o seu conteúdo para milhares de desconhecidos qualificados…. … sem você precisar fazer dancinha ou trend para curiosos. Se você cansou de trabalhar para o Instagram, já que você não é criador de conteúdo, e quer começar a fazer o Instagram trabalhar por você…  eu preparei uma aula com o passo a passo, porque aqui na caixinha de perguntas o tempo é curto. Logo nos primeiros minutos, essa aula vai te mostrar tudo o que você precisa fazer para ativar as microviralizações nos seus vídeos. Só que se você não tem nem 30 minutos para resolver o que pode ser a sua maior ferramenta de vendas e autoridade, é melhor nem clicar e deixar pro seu concorrente. Agora, se você quer começar 2027 sendo respeitado, clica no botão e assiste. E se gostou, já sabe, né? Segue a Di! |$body$, $t$https://docs.google.com/document/d/1b6OIO8Of_0vSYxZpy_zovJEZkaz2cXIb68nabYaXrdc/edit?tab=t.5411brvahi33$t$, 'aprovacao', '', 240
  );
  insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, sort_order) values (
    v_diandra_id, $t$AD5$t$, $t$[R1 - #5] Talking Head · Estrutura validada de podcast$t$, $t$Anúncio$t$, $body$# \[R1 - \#5\] TALKING HEAD + Lorena  

Esse anúncio consiste no exercício de trazer uma estrutura invisível, validada, própria, 100% autoral, que já funciona em outro nicho, para entendermos onde posso melhorar em pontos lógicos para criação de conteúdo.

Outros exemplos: [https://www.instagram.com/p/DYozpbizzRO/](https://www.instagram.com/p/DYozpbizzRO/) 

[https://www.instagram.com/p/DbliDP9Act1/](https://www.instagram.com/p/DbliDP9Act1/) 


| **Instruções Especialista** |
| --- |
| Tela verde, gravar sem cortas braços, como em: [https://www.instagram.com/reel/DXhCM2xBDaq/](https://www.instagram.com/reel/DXhCM2xBDaq/) |
| **Instruções Editor** |
| Usar trechos desse podcast, do minuto 22 ao minuto 24: [https://www.youtube.com/watch?v=qrWh-MGCRMo](https://www.youtube.com/watch?v=qrWh-MGCRMo), quando necessário, e seguir ref, com vídeos de fundo. |
| **Hooks do anúncio** |
| **Vr 1** ***Hook 1:*** Enquanto os americanos lotam a Toscana, os italianos que conhecem de verdade o país guardam um segredo... Enquanto a geração Z viraliza na rede vizinha, os millennials que querem crescer no Instagram fazem isso… ou Enquanto médicos e advogados lotam o feed de conteúdo ruim tentando chamar atenção, os profissionais mais bem pagos do Instagram guardam um segredo… |
| **Vr 2**  ***Hook 2:*** Menos badalada, 30% mais barata e com a mesma vibe campestre… por que c\*zzo ninguém fala dela? ou Esse tipo de vídeo só aparece para quem ainda não te segue, custa zero reais de anúncio e leva menos de 1 minuto para gravar… por que ninguém tá falando dele? |
| **Corpo do anúncio** |
| Ninguém fala dessa cidade por causa do marketing! É muito marketing americano pra pouco espaço e é exatamente isso que vou te contar agora. Ninguém fala disso por causa do mercado de anúncios e agências! É muita gente ganhando dinheiro para te fazer postar todo dia ou queimar verba no botão de impulsionar e é exatamente isso que vou te contar agora. Tudo começou com um livro… em 1996, a americana Frances Mayes escreveu Sotto il sole della Toscana, contando como comprou e reformou uma villa antiga em Cortona. Tudo começou no fim de 2024, quando o Instagram liberou uma função chamada Reels de Teste, uma opção criada para mostrar seu vídeo apenas para pessoas que ainda não te seguem. O livro virou filme em 2003. E aí, o que era a história de uma mulher se tornou o sonho de consumo de milhões de americanos: comprar um pedaço da Toscana. Sabe qual é a melhor forma de descobrir se a sua base está suja ou não? Postando Reels Teste.  Hollywood abraçou a cidade como cenário de romances, recomeços e muitos vinhos. O marketing turístico da região se especializou nos Estados Unidos e hoje, o mercado americano é o principal alvo da promoção turística de lá. Só que os gurus do marketing abraçaram a novidade do jeito errado: saíram mandando todo mundo jogar vídeos de 7 segundos ou repostar vídeos antigos lá dentro, jurando que apertar o botão faria milagre sozinho. Mas bem ali do ladinho da Toscana tem a Úmbria, que é a única região da Itália sem litoral e também a única que chamamos de Coração Verde do País... olha que poético! Mas não é só postar no Reels de Teste, largar ele lá, até porque, se fosse só isso, todo mundo que posta lá estaria cheio de clientes.  O que realmente faz o vídeo aparecer para a cidade inteira são as microviralizações… um jeito específico de começar e conduzir o seu vídeo que prende a atenção de quem nunca viu você logo nos primeiros segundos. As paisagens são muito parecidas: colinas, vinhedos, vilarejos medievais no topo das montanhas. A “pequena” diferença é que a Úmbria recebe apenas 10% do turismo da Toscana. O jeito de gravar é muito parecido, até mais rápido: câmera ligada no próprio consultório ou escritório, sem dancinha e sem trend. A pequena diferença é que ele recebe zero visualizações de parentes, amigos ou colegas de faculdade, só aparece para desconhecidos. Na comida, a Úmbria também não perde. Enquanto a Toscana é famosa pelo vinho Chianti, a Úmbria tem o Sagrantino, um dos vinhos mais encorpados da Itália, e as trufas negras de Norcia, consideradas as melhores do país. A única diferença é que a Toscana é superfaturada! Enquanto o anúncio pago traz muita gente desqualificada, unir o Reels Teste com as microviralizações traz seguidores que nunca tinham te visto e já mandam mensagem no direct perguntando valor de consulta ou reunião, os melhores clientes que existem.  A única diferença é que o anúncio pago está cada dia mais caro por causa dos impostos do governo! E o resultado disso é que na Úmbria, você não enfrenta filas enormes, não tem briga por mesa em restaurante e não precisa reservar ingresso para museu com meses de antecedência. E o resultado disso é que você não queima dinheiro impulsionando vídeo que não funciona, não polui a grade do seu perfil com testes e não precisa virar refém de gravar conteúdo todo santo dia. Enquanto a Toscana virou um produto de consumo mais massificado, a Úmbria continuou sendo o que a Toscana um dia foi: autêntica, calma, italiana de verdade. Usar o reels teste com microviralizações resgata o que o Instagram um dia já foi: direto, orgânico e feito para crescer. Particularmente, acho que a Itália de verdade está nesses lugares que ainda preservam o ritmo, o sabor e a alma desse país que sou tão apaixonada! Particularmente, acho que crescer nas redes sociais deve ser assim: atrair clientes bem pagos todos os dias, mas preservando o seu tempo, seriedade e respeito pela carreira que você levou anos para construir! Se você gosta de descobrir esses segredos da Itália que vão além do turismo comum… eu quero te convidar para uma viagem mais longa sem sair de casa. No meu curso de italiano, vamos explorar juntos a língua e a cultura italiana, tudo isso para você encontrar a sua voz italiana. Comente ITG para receber mais informações. Se você é médico, advogado ou empresário e quer começar 2027 vendo cliente qualificado chegar no seu direct perguntando como faz pra ser atendido por você,  eu preparei uma aula com o passo a passo para você usar as microviralizações. Clica em Saiba Mais aqui embaixo, assista e já coloca em prática no próximo vídeo que você gravar.  Antes eu só mostrava essa estrutura para quem pagava alguns milhares de reais pela minha consultoria, mas deixei aberta por poucos dias para formar meus primeiros 30 novos cases do ano que vem. Então clica para ver se tá disponível! |$body$, $t$https://docs.google.com/document/d/1b6OIO8Of_0vSYxZpy_zovJEZkaz2cXIb68nabYaXrdc/edit?tab=t.b875ptwnzxyi$t$, 'aprovacao', '', 250
  );

  -- 3D. Novo Radar de Marcas Pessoais (9 casos reais em linguagem simples, sem marcas corporativas genéricas)
  insert into public.curations (client_id, title, tag, summary, thesis, source_url, status, client_reaction, sort_order) values (
    v_diandra_id, $t$Alex Cooper fechou a marca de bebidas, mas a rede dela já vale 500 milhões de dólares$t$, $t$Linha 1: Demanda$t$, $sum$A apresentadora do podcast Call Her Daddy encerrou a Unwell Beverages depois de um ano nas prateleiras da Target, mesmo tendo a Nestlé como parceira. Ao mesmo tempo, a rede de mídia que leva o nome dela, a Unwell Network, passou a valer 500 milhões de dólares.$sum$, $ths$Fama e dinheiro colocam um produto na prateleira no primeiro mês, mas só produto bom e coerente com a pessoa faz o cliente voltar para comprar de novo. Cortar rápido o que não deu certo protege o nome da fundadora.

Pergunta para a Diandra: vale usar esse caso para explicar a diferença entre usar o próprio nome para testar produto e queimar confiança com um produto ruim?$ths$, $t$https://www.latimes.com/business/story/2026-08-14/call-her-daddy-host-shuts-down-unwell-beverage-line-after-short-buzzy-run$t$, 'proposta', '', 10
  );
  insert into public.curations (client_id, title, tag, summary, thesis, source_url, status, client_reaction, sort_order) values (
    v_diandra_id, $t$Kim Kardashian colocou a própria marca dentro da Nike na linha NikeSKIMS$t$, $t$Linha 1: Demanda$t$, $sum$A Nike se juntou com a SKIMS, empresa de Kim Kardashian, para lançar a NikeSKIMS entre 2025 e 2026 com campanhas estreladas por atletas olímpicas. Em vez de pagar cachê para Kim fazer propaganda, a Nike dividiu a nova linha de roupas esportivas diretamente com a marca dela.$sum$, $ths$Quando uma pessoa constrói público fiel e produto validado, ela deixa de ser garota-propaganda paga por hora e passa a sentar na mesa como sócia de marcas gigantes. Dá para mostrar na prática quanto vale ter audiência própria antes de negociar com empresas maiores.

Pergunta para a Diandra: faz sentido gravar um Reels comparando garota-propaganda dos anos 90 com esse modelo de sociedade?$ths$, $t$https://variety.com/2026/shopping/news/kim-kardashian-olympians-chloe-kim-nikeskims-campaign-1236866038/$t$, 'proposta', '', 20
  );
  insert into public.curations (client_id, title, tag, summary, thesis, source_url, status, client_reaction, sort_order) values (
    v_diandra_id, $t$WePink de Virgínia Fonseca fechou acordo de 5 milhões de reais após 120 mil reclamações$t$, $t$Linha 2: Decifra$t$, $sum$A empresa de cosméticos da influenciadora Virgínia Fonseca assinou acordo com o Ministério Público de Goiás para pagar 5 milhões de reais de indenização por atrasos nas entregas, falta de reembolso e vendas em live sem estoque pronto. Agora a marca precisa provar que tem estoque antes de abrir carrinho.$sum$, $ths$Vender rápido usando o próprio rosto é possível, mas quando a operação de entrega e atendimento fica atrás da fama, a conta cai direto no nome da fundadora. O público mistura o erro da logística com o caráter de quem aparece na tela.

Pergunta para a Diandra: quer usar esse caso em um Segredinhos Sujos sobre o risco de escalar vendas na internet antes de arrumar a casa?$ths$, $t$https://g1.globo.com/go/goias/noticia/2025/11/18/wepink-empresa-de-virginia-devera-pagar-r-5-milhoes-em-indenizacao-por-dano-moral-coletivo.ghtml$t$, 'proposta', '', 30
  );
  insert into public.curations (client_id, title, tag, summary, thesis, source_url, status, client_reaction, sort_order) values (
    v_diandra_id, $t$Sam Altman e Dario Amodei se recusaram a dar as mãos em foto oficial na Índia$t$, $t$Linha 2: Decifra$t$, $sum$Durante a cúpula de inteligência artificial na Índia com o primeiro-ministro Narendra Modi, os líderes deram as mãos para a foto no palco. Sam Altman, da OpenAI, e Dario Amodei, da Anthropic, ficaram lado a lado e preferiram levantar o punho fechado em vez de segurar a mão um do outro.$sum$, $ths$A cena durou poucos segundos e rodou o mundo inteiro porque deixou visível a briga entre dois estilos de liderança: crescer rápido a qualquer custo contra vender segurança e cuidado. Quando o dono da empresa se posiciona com clareza, até um gesto pequeno vira assunto de graça.

Pergunta para a Diandra: esse recorte entra bem como apoio visual ou episódio extra na série de IA?$ths$, $t$https://www.fastcompany.com/91495508/altman-amodei-india-ai-summit-photo$t$, 'proposta', '', 40
  );
  insert into public.curations (client_id, title, tag, summary, thesis, source_url, status, client_reaction, sort_order) values (
    v_diandra_id, $t$Hailey Bieber vendeu a Rhode por 1 bilhão de dólares e continuou como chefe criativa$t$, $t$Linha 1: Demanda$t$, $sum$Em maio de 2025, a e.l.f. Beauty fechou a compra da Rhode, marca de skincare de Hailey Bieber, em um acordo de até 1 bilhão de dólares. Mesmo após a venda, Hailey ficou no comando da criação e da inovação para manter o rosto e o estilo que fazem o produto esgotar.$sum$, $ths$Quem comprou a Rhode sabe que tirar a fundadora da frente derrubaria o desejo pelo produto. Esse acordo mostra por que construir uma marca ligada ao seu gosto e ao seu nome aumenta muito o valor da empresa na hora de vender ou captar sócios.

Pergunta para a Diandra: esse link oficial da e.l.f. Beauty já serve de fonte para o Reels R22 da Hailey Bieber.$ths$, $t$https://investor.elfbeauty.com/stock-and-financial/press-releases/landing-news/2025/05-28-2025-210536607$t$, 'proposta', '', 50
  );
  insert into public.curations (client_id, title, tag, summary, thesis, source_url, status, client_reaction, sort_order) values (
    v_diandra_id, $t$Emma Grede saiu dos bastidores da SKIMS para lançar podcast próprio e livro$t$, $t$Linha 3: Decide$t$, $sum$Cofundadora da SKIMS e CEO da Good American, Emma Grede passou anos construindo empresas bilionárias atrás das irmãs Kardashian. Agora ela abriu o próprio podcast semanal de negócios, o Aspire, e lançou o livro Start With Yourself para falar diretamente com empresárias.$sum$, $ths$Mesmo quem já tem muito dinheiro e empresas gigantes percebe uma hora que ficar escondido nos bastidores limita novas portas. Colocar o próprio nome na mesa abre convites, conselhos e negócios que antes só iam para quem aparecia.

Pergunta para a Diandra: tem tudo a ver com a Linha 3 e com a sua história de sair de trás de mentores para assumir o próprio nome, né?$ths$, $t$https://www.simonandschuster.com/books/Start-With-Yourself/Emma-Grede/9781668085486$t$, 'proposta', '', 60
  );
  insert into public.curations (client_id, title, tag, summary, thesis, source_url, status, client_reaction, sort_order) values (
    v_diandra_id, $t$Cristiano Ronaldo bateu 1 milhão de inscritos no YouTube em 90 minutos para não depender da imprensa$t$, $t$Linha 1: Demanda$t$, $sum$Quando lançou o canal UR Cristiano, o jogador juntou 1 milhão de inscritos em uma hora e meia e passou de 10 milhões no mesmo dia. Com canal próprio, ele fala direto com quem acompanha sua carreira e divulga hotéis, marcas e projetos sem esperar convite de TV ou jornal.$sum$, $ths$Construir audiência em canais onde você controla a conversa reduz a dependência de intermediários e de anúncios caros. O mesmo princípio vale para um médico, advogado ou empresário que monta um YouTube consistente para explicar como trabalha.

Pergunta para a Diandra: bom exemplo para defender por que o YouTube continua sendo o canal mais forte para autoridade?$ths$, $t$https://www.beinsports.com/en-us/soccer/articles-video/cristiano-s-channel-breaks-records-on-youtube-2024-10-10$t$, 'proposta', '', 70
  );
  insert into public.curations (client_id, title, tag, summary, thesis, source_url, status, client_reaction, sort_order) values (
    v_diandra_id, $t$Brian Chesky voltou a revisar detalhes do Airbnb no que chamou de Modo Fundador$t$, $t$Linha 3: Decide$t$, $sum$O cofundador e CEO do Airbnb contou que quase quebrou o ritmo da empresa quando seguiu o conselho clássico de contratar executivos e se afastar da operação. Ele mudou de rota, voltou a acompanhar produto e marketing de perto e o tema viralizou como Founder Mode.$sum$, $ths$Muitos empresários ouvem que crescer significa sumir da frente da empresa e deixar tudo na mão de gerentes. Na prática, quem fundou o negócio carrega o padrão de qualidade e a visão que nenhum funcionário recém-contratado consegue copiar sozinho.

Pergunta para a Diandra: dá um vídeo forte de Linha 3 sobre quando delegar e quando o dono precisa continuar na mesa?$ths$, $t$https://www.inc.com/chris-morris/brian-chesky-wanted-his-airbnb-team-to-like-him-it-made-him-a-worse-ceo/91432448$t$, 'proposta', '', 80
  );
  insert into public.curations (client_id, title, tag, summary, thesis, source_url, status, client_reaction, sort_order) values (
    v_diandra_id, $t$Bruna Tavares uniu a marca de maquiagem com o Grupo KISS New York e ficou como CEO$t$, $t$Linha 1: Demanda$t$, $sum$Depois de começar escrevendo sobre batom em um blog, a jornalista Bruna Tavares construiu uma das maiores marcas de maquiagem do país baseada em estudo de fórmula. Em 2024 ela fechou fusão com a gigante KISS New York para ganhar fábrica e distribuição, continuando no comando criativo e executivo.$sum$, $ths$Diferente de influenciadores que dependem de polêmica diária para aparecer, Bruna sustentou o nome dela na qualidade técnica do produto. Quando chegou a hora de crescer mais, ela trouxe uma parceira industrial gigante sem perder a cadeira de dona.

Pergunta para a Diandra: ótimo contraponto brasileiro para colocar ao lado de casos de fama sem entrega.$ths$, $t$https://negociosdebeleza.beautyfair.com.br/bruna-tavares-passa-a-fazer-parte-do-grupo-kiss-new-york/$t$, 'proposta', '', 90
  );

end $$;

commit;

-- Verificação rápida do resultado (você deve ver a linha da Diandra com todos os contadores preenchidos):
select
  c.slug,
  c.name,
  c.client_email,
  c.invite_code,
  (select count(*) from public.kickoff_questions kq where kq.client_id = c.id) as perguntas_kickoff,
  (select count(*) from public.scripts s where s.client_id = c.id and s.category <> 'Anúncio') as roteiros_organicos,
  (select count(*) from public.scripts s where s.client_id = c.id and s.category = 'Anúncio') as anuncios,
  (select count(*) from public.curations cur where cur.client_id = c.id) as casos_radar_marcas_pessoais,
  (select count(*) from public.references_items r where r.client_id = c.id) as docs_e_referencias
from public.clients c
order by c.id;
