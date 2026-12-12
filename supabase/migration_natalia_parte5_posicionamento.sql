-- ============================================================================
-- Olhar do Criador: Adição da Parte 5 (Posicionamento, Cidades e Forma de Pensar)
-- Exclusivo para Dra. Natália Palmero (@dranataliapalmero)
-- ============================================================================
-- SEGURANÇA TOTAL:
--   * Idempotente: usa ON CONFLICT (client_id, question_order) DO UPDATE.
--   * Preserva 100% das perguntas 1 a 34 e TODAS as respostas já salvas em kickoff_answers.
--   * Não altera nenhum outro cliente.
-- ============================================================================

begin;

do $do$
declare
  v_natalia_id bigint;
begin
  select id into v_natalia_id
    from public.clients
   where slug = 'natalia-palmero';

  if v_natalia_id is null then
    raise exception 'Cliente natalia-palmero não encontrado em public.clients. Rode seed_natalia_palmero.sql primeiro.';
  end if;

  update public.clients
     set kickoff_intro_json = jsonb_set(
           coalesce(kickoff_intro_json, '{}'::jsonb),
           '{objectives}',
           $json$[
             "Coletar informações de negócio, será a nossa Bíblia do Conteúdo;",
             "Alinhar expectativas e objetivos a curto, médio e longo prazo;",
             "Coletar histórias para a construção da Jornada do Herói;",
             "Documentar tom de voz e escolhas linguísticas;",
             "Mapear sua filosofia de estética, os limites éticos da sua área e a dinâmica com a sua filmmaker para construir roteiros graváveis, autorais e que atraiam pacientes no orgânico;",
             "Extrair seu posicionamento de marca, suas 5 convicções inegociáveis ('Cidades'), o padrão de mercado que você combate (Inimigo em Comum), sua Causa e a sua Lente de análise (GPS editorial)."
           ]$json$::jsonb
         ),
         updated_at = now()
   where id = v_natalia_id;

  insert into public.kickoff_questions (
    client_id,
    section_key,
    section_title,
    question_order,
    prompt_markdown,
    helper_text,
    allows_attachments
  )
  values
    (
      v_natalia_id,
      'parte-5',
      'Parte 5 | Posicionamento, Cidades e Forma de Pensar',
      35,
      $q$**Termômetro de percepção (dê uma nota de 1 a 5 para cada frase e explique em 2 linhas o porquê):**

1. *"Quem me segue hoje entende claramente o que eu faço e o valor do meu trabalho."* (Nota 1 a 5)
2. *"Meu diferencial frente a outros profissionais de harmonização é fácil de perceber sem eu precisar explicar."* (Nota 1 a 5)
3. *"A forma como eu apareço hoje no Instagram representa o patamar de consultório e paciente onde quero chegar."* (Nota 1 a 5)$q$,
      $h$Responda sem filtro: esse contraste entre as notas revela exatamente onde precisamos corrigir ruídos de percepção.$h$,
      false
    ),
    (
      v_natalia_id,
      'parte-5',
      'Parte 5 | Posicionamento, Cidades e Forma de Pensar',
      36,
      $q$**Contrato de Sucesso (De → Para):** complete a frase abaixo pensando nos próximos **12 meses**:

*"Nosso sucesso é fazer com que a Dra. Natália Palmero seja reconhecida por **[POSIÇÃO / VALOR]** entre **[PÚBLICO]**, construindo uma percepção mais próxima de **[NOVA PERCEPÇÃO DESEJADA]** do que de **[RÓTULO ANTIGO QUE QUERO ABANDONAR]**."*

E liste **5 evidências concretas da vida real** que vão provar que chegamos lá (ex: o que pacientes dizem ao chegar na consulta, tipo de convite que surge, ticket que fecha sem barganha, perguntas que param de fazer).$q$,
      $h$Pense em sinais observáveis na rotina e no consultório, não apenas em número de seguidores.$h$,
      false
    ),
    (
      v_natalia_id,
      'parte-5',
      'Parte 5 | Posicionamento, Cidades e Forma de Pensar',
      37,
      $q$**Conselho das Convicções (para extrairmos as suas "5 Cidades"):** complete estas **6 frases no impulso**, sem tentar deixar bonito:

1. *Eu acredito que...*
2. *O mercado de estética e beleza precisa entender que...*
3. *Eu jamais abriria mão de...*
4. *O que mais valorizo no meu trabalho e na vida é...*
5. *Uma decisão que sempre defendo (mesmo quando contraria o paciente ou a moda) é...*
6. *Se eu pudesse ensinar uma única verdade sobre beleza e rosto, seria...*$q$,
      $h$Dica de ouro: se puder, peça para 1 ou 2 pessoas próximas do seu dia a dia (equipe, sócio, amiga ou paciente antiga) completarem essas mesmas 6 frases SOBRE VOCÊ sem ver suas respostas e cole aqui embaixo também.$h$,
      false
    ),
    (
      v_natalia_id,
      'parte-5',
      'Parte 5 | Posicionamento, Cidades e Forma de Pensar',
      38,
      $q$**Fato antes de opinião (Prova real das suas convicções):** olhando para o que você escreveu acima, me conte **3 decisões reais, difíceis ou caras** que você já tomou na prática e que provam essas crenças (ex: dinheiro que recusou na cadeira, paciente ou parceria que dispensou, escolha técnica mais trabalhosa que você fez quando o mercado fazia o caminho fácil).$q$,
      $h$Crença sem prova vira frase de efeito. São essas decisões reais que constroem autoridade inquestionável.$h$,
      false
    ),
    (
      v_natalia_id,
      'parte-5',
      'Parte 5 | Posicionamento, Cidades e Forma de Pensar',
      39,
      $q$**Onde a sua melhor paciente está presa hoje (Ponto A):** antes de chegar até você, o que ela sofre ou teme no dia a dia em relação ao próprio rosto, imagem e envelhecimento? Quanto isso custa para ela em **dinheiro, tempo, autoestima e paz**? E **qual frase exata ela repete** quando desabafa com uma amiga ou na sua avaliação?$q$,
      $h$Use as palavras literais que você ouve no consultório ou no Direct.$h$,
      false
    ),
    (
      v_natalia_id,
      'parte-5',
      'Parte 5 | Posicionamento, Cidades e Forma de Pensar',
      40,
      $q$**A Travessia fracassada:** o que essa paciente **já tentou fazer** antes de encontrar você (procedimentos, promessas, tendências, clínicas ou conselhos da internet)? **Em qual promessa do mercado ela confiou** e por que aquilo continuou deixando ela insegura, frustrada ou com medo de ficar artificial?$q$,
      '',
      false
    ),
    (
      v_natalia_id,
      'parte-5',
      'Parte 5 | Posicionamento, Cidades e Forma de Pensar',
      41,
      $q$**O Inimigo em Comum e o Ponto B (sem citar nomes de colegas ou concorrentes):** qual **crença, hábito ou modelo viciado do mercado de estética/beleza** é o verdadeiro culpado por prender as pessoas nesse medo ou em resultados artificiais? E se a sua paciente abandonasse essa lógica amanhã e passasse pelo seu olhar, **como estaria a relação dela com o espelho 1 ano depois** e o que ela passaria a dizer sobre si mesma?$q$,
      $h$Nunca acusamos pessoas; colocamos no banco dos réus o padrão, a lógica ou o modelo viciado que prejudica o paciente.$h$,
      false
    ),
    (
      v_natalia_id,
      'parte-5',
      'Parte 5 | Posicionamento, Cidades e Forma de Pensar',
      42,
      $q$**Sua Causa e Visão de Futuro:** complete estas **3 frases**:

1. *Quero que as pessoas que me acompanham deixem de...*
2. *Quero que mais mulheres e homens consigam...*
3. *Daqui a 10 anos, quero olhar para trás e saber que meu trabalho e minha voz contribuíram para...*$q$,
      '',
      false
    ),
    (
      v_natalia_id,
      'parte-5',
      'Parte 5 | Posicionamento, Cidades e Forma de Pensar',
      43,
      $q$**Sua Lente Cognitiva (A Forma de Pensar):** quando você vê um rosto famoso, uma tendência viral de beleza, um filme, uma obra de arte ou uma cena na rua, **qual é o primeiro detalhe que o seu olho repara** (e que 95% das pessoas nem percebe)? E quando você analisa esse assunto com alguém, **para qual tipo de conclusão, aprendizado ou decisão prática** você sempre gosta de puxar a conversa no final?$q$,
      $h$Essa resposta define o nosso GPS editorial: o que pesquisar, como analisar e em qual assunto terminar cada vídeo.$h$,
      false
    ),
    (
      v_natalia_id,
      'parte-5',
      'Parte 5 | Posicionamento, Cidades e Forma de Pensar',
      44,
      $q$**Fronteira da sua Voz (Usamos vs. Ficam de Fora):** liste de **5 a 8 palavras ou expressões que são a sua cara** e que você quer ver nos roteiros, e de **5 a 8 palavras, jargões, diminutivos ou clichês da harmonização** que ficam expressamente **PROIBIDOS** na sua boca e nas suas legendas.$q$,
      $h$Ex: palavras que você ama usar vs. termos que soam rasos, apelativos ou "clínica genérica" aos seus ouvidos.$h$,
      false
    )
  on conflict (client_id, question_order) do update set
    section_key = excluded.section_key,
    section_title = excluded.section_title,
    prompt_markdown = excluded.prompt_markdown,
    helper_text = excluded.helper_text,
    allows_attachments = excluded.allows_attachments;
end $do$;

commit;

-- Conferência pós-migração (esperado: 44 perguntas, sendo 10 na Parte 5)
select
  section_key,
  section_title,
  count(*) as total_perguntas,
  min(question_order) as primeira,
  max(question_order) as ultima
from public.kickoff_questions kq
join public.clients c on c.id = kq.client_id
where c.slug = 'natalia-palmero'
group by section_key, section_title
order by primeira;
