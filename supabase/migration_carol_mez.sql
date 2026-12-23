-- ============================================================================
-- Olhar do Criador: Espaço exclusivo Carol Gomes (@caarolgomes · MEZ)
-- ============================================================================
-- Idempotente e isolado via RLS por slug = 'carol-mez'.
-- ============================================================================

begin;

do $do$
declare
  v_carol_id bigint;
begin
  -- 1. Criar ou atualizar o cadastro da Carol preservando user_id caso já ativado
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
    'carol-mez',
    'Carol Gomes',
    '@caarolgomes',
    'MEZ Consultoria Financeira',
    'Comportamento financeiro · Psicologia & clareza · Formato Substack',
    'anacarolinamesquitagomes@gmail.com',
    'CAROL-MEZ-2027',
    $note$**Painel de controle da Carol Gomes (@caarolgomes · MEZ)**

Espaço exclusivo com o seu painel de posicionamento para os próximos 2 meses e os 12 artigos do Substack já traduzidos para escolher e mandar o áudio antes de gravar.$note$,
    '{}'::jsonb,
    'ativo'
  )
  on conflict (slug) do update set
    name = excluded.name,
    handle = excluded.handle,
    project_name = excluded.project_name,
    subtitle = excluded.subtitle,
    client_email = case
      when public.clients.user_id is null then excluded.client_email
      else public.clients.client_email
    end,
    welcome_note = excluded.welcome_note,
    invite_code = case
      when public.clients.user_id is null then coalesce(public.clients.invite_code, excluded.invite_code)
      else null
    end,
    status = excluded.status,
    updated_at = now()
  returning id into v_carol_id;

  -- 2. Remover a aba de roteiros da Carol (ficam apenas Painel e Artigos Substack)
  delete from public.scripts where client_id = v_carol_id;

  -- 3. Carregar os 12 artigos abertos do Substack já traduzidos e na voz direta da Lorena
  create temp table tmp_carol_curations (
    sort_order integer,
    title text,
    tag text,
    summary text,
    thesis text,
    source_url text
  ) on commit drop;

  insert into tmp_carol_curations (sort_order, title, tag, summary, thesis, source_url)
  values
      (
        1,
        '01 · Uma mulher com reserva não se dobra fácil (A funded woman is an ungovernable one)',
        'Escolha | 8.565 curtidas',
        $s1$De onde veio: Nothando (The Self Care Queen) · 28/03/2026 · 8.565 curtidas e 227 comentários
Título em português: uma mulher com reserva não se dobra fácil
Print 1 (grifar em amarelo): "Uma mulher com reserva própria não se dobra fácil. Sobre escassez, autonomia e a diferença entre sobreviver e escolher." (Original EN: "A funded woman is an ungovernable one. On scarcity, sovereignty, and the difference between survival and choice.")
Print 2 (grifar em amarelo): "A mulher que tem o próprio dinheiro não precisa fazer cena nem se diminuir. A relação que ela escolhe nasce da sobra, nunca da falta." (Original EN: "A woman with her own money does not need to perform. She does not need to shrink. The relationship she chooses is chosen from surplus, not scarcity.")
Print 3 (grifar em amarelo): "a mulher que tem base descobre o que ela quer de fato, quem ela é por inteiro e o que escolheria se a escolha fosse livre de verdade." (Original EN: "a woman who is funded gets to find out what she actually wants. Who she actually is. What she would actually choose, if choosing were truly free.")
Imagens embaixo (Pinterest): café à mesa com caderno de couro, mulher em alfaiataria tranquila olhando a janela, bolsa estruturada em cima da mesa.$s1$,
        $t1$Cidade: Escolha
Esse texto bate direto naquilo do seu manifesto sobre ficar nos lugares porque quer, nunca porque precisa. Lá no meio ela solta uma frase pesada falando que homem vira coisa obsoleta quando a mulher tem dinheiro; corta isso fora. O seu ângulo aqui funciona muito melhor defendendo que ter reserva própria dá paz inclusive pra mulher casada ficar porque ama, sem depender de ninguém pagar o boleto.$t1$,
        'https://theselfcarequeen.substack.com/p/a-funded-woman-is-an-ungovernable'
      ),
      (
        2,
        '02 · Estamos tentando otimizar tudo o tempo inteiro (We’re all maxxing now)',
        'Raiz | 4.430 curtidas',
        $s2$De onde veio: Hanna Horvath (Your Brain on Money) · 21/01/2026 · 4.430 curtidas e 121 comentários
Título em português: estamos tentando otimizar tudo até o limite
Print 1 (grifar em amarelo): "Estamos todos tentando otimizar tudo o tempo inteiro, até o esgotamento." (Original EN: "We’re all maxxing now: On optimizing yourself into oblivion.")
Print 2 (grifar em amarelo): "Acordo às 5h47 no despertador Hatch (US$ 169,99), anel Oura (US$ 499 mais assinatura mensal), onze produtos na pele e aula de bike de US$ 38 antes das sete." (Original EN: "I wake naturally at 5:47 a.m. to my Hatch Restore 2 ($169.99), Oura Ring ($499 plus $5.99/month), 23 minutes and eleven products, $38 SoulCycle class.")
Print 3 (grifar em amarelo): "Quando a meta maior parece distante, você ainda compra a versão impecável de si mesma para sentir algum controle no meio do caos." (Original EN: "When you can’t afford a house, you can still afford to be gorgeous. When the economy feels like a casino, at least you can control your body fat percentage.")
Imagens embaixo (Pinterest): bancada de skincare cheia, agenda com dez metas riscadas, tela de carrinho com cursos acumulados.$s2$,
        $t2$Cidade: Raiz
Olha que bom porque já vem com valor e cena na mão, sem precisar inventar personagem. Sem falar mal de skincare nem de treino, você puxa exatamente essa loucura das suas clientes que ganham bem e compram ritual, estética e dez cursos parados tentando controlar no cartão a ansiedade que veio da vida.$t2$,
        'https://yourbrainonmoney.substack.com/p/were-all-maxxing-now'
      ),
      (
        3,
        '03 · Você desenvolveu gosto próprio ou está fazendo cena? (Are You Developing Taste or Performing It?)',
        'Raiz | 3.093 curtidas',
        $s3$De onde veio: Eleni Di Luzio (Language of Fashion) · 12/03/2026 · 3.093 curtidas e 98 comentários
Título em português: você construiu gosto próprio ou está só fazendo cena?
Print 1 (grifar em amarelo): "Você está desenvolvendo gosto próprio ou só performando gosto para parecer parte do grupo?" (Original EN: "Are You Developing Taste or Performing It? The Taste Trap.")
Print 2 (grifar em amarelo): "Roupas escolhidas pelo efeito que causam na tela, e não pelo sentido que fazem na sua rotina." (Original EN: "Clothes selected for their performance on a screen rather than their feeling on the body.")
Print 3 (grifar em amarelo): "Marcas não lucram com quem sabe exatamente o que quer e por quê. Elas lucram com quem compra para descobrir quem é." (Original EN: "Brands don’t benefit from people who know exactly what they want and why, they benefit from people who don’t.")
Imagens embaixo (Pinterest): mesa de almoço com amigas, bolsa clássica na cadeira, vitrine minimalista.$s3$,
        $t3$Cidade: Raiz
Conversa direto com a sua história da bolsa no intercâmbio em São Paulo e com as clientes que comprometem o mês inteiro pra acompanhar a mesa das amigas. Evita tom esnobe de moda e desce pra conta bancária: quando você sabe o que sustenta a sua paz, para de pagar ingresso caro pra caber na foto dos outros.$t3$,
        'https://languageoffashion.substack.com/p/are-you-developing-taste-or-performing'
      ),
      (
        4,
        '04 · Eu ganho bem. Por que ainda me sinto assim? (I make good money. Why do I still feel like this?)',
        'Espelho | 2.279 curtidas',
        $s4$De onde veio: Hanna Horvath (Your Brain on Money) · 11/03/2026 · 2.279 curtidas e 137 comentários
Título em português: eu ganho bem. Por que ainda me sinto apertada assim?
Print 1 (grifar em amarelo): "Eu ganho bem. Por que ainda continuo me sentindo assim no fim do mês?" (Original EN: "I make good money. Why do I still feel like this?")
Print 2 (grifar em amarelo): "Toda semana chega a mesma confissão na minha caixa de mensagens: eu ganho bem, entra dinheiro, por que a sensação continua sendo de sufoco?" (Original EN: "Every week, in my comments and my DMs, some version of the same confession: I make good money. I have $xyz in my bank account. Why do I still feel like this?")
Print 3 (grifar em amarelo): "As redes apagaram a distância visual entre quem ganha bem e quem fatura cinco ou seis vezes mais." (Original EN: "Social media collapsed the visual distance between a household earning $85K and one earning $500K.")
Imagens embaixo (Pinterest): mulher trabalhando tarde no notebook, xícara ao lado da agenda aberta, extrato no celular.$s4$,
        $t4$Cidade: Espelho
O próprio título já é a frase inteira da mulher que entra na MEZ ganhando R$ 15 mil ou mais sem ver sobrar nada. Pula toda a parte do meio sobre política americana que ninguém aqui liga e fica só na confissão da DM junto com o caso da cliente que tava com 70% da renda presa em parcelas antes do mês começar.$t4$,
        'https://yourbrainonmoney.substack.com/p/i-make-good-money-why-do-i-still'
      ),
      (
        5,
        '05 · Comprar menos virou chique (Underconsumption is Chic)',
        'Escolha | 2.276 curtidas',
        $s5$De onde veio: Gabrielle Dubois Meloff · 18/12/2025 · 2.276 curtidas e 56 comentários
Título em português: não comprar no automático virou elegância
Print 1 (grifar em amarelo): "Consumir com intenção é chique: a elegância de não precisar de tudo." (Original EN: "Underconsumption is Chic: The elegance of not needing everything.")
Print 2 (grifar em amarelo): "Tudo começa a parecer compra justificada: um item indispensável, uma pequena recompensa, a saída rápida para um incômodo que você não nomeia." (Original EN: "Everything starts to register as a ''justified'' purchase. A must-have, a little reward, a solution to a feeling you can’t quite name.")
Print 3 (grifar em amarelo): "A fisgada nunca vem pelo objeto, e sim pela expectativa antes de comprar. Quem você está construindo não se decide no checkout." (Original EN: "The pull isn’t really about the thing itself. It’s about the moment before the thing. The anticipation. Who you’re becoming isn’t decided at checkout.")
Imagens embaixo (Pinterest): armário neutro com poucas peças boas, vaso de vidro com flor branca, mesa com luz de fim de tarde.$s5$,
        $t5$Cidade: Escolha
Bom demais pra tirar organização financeira daquela cara feia de sacrifício e transformar em escolha elegante. Você já falou lá no começo que queria tornar o cuidado com o dinheiro desejável, e esse print entrega exatamente a ponte pro sossego de ver dinheiro sobrando na conta quando a caixa da portaria para de mandar na sua semana.$t5$,
        'https://gabrielledubois.substack.com/p/underconsumption-is-chic'
      ),
      (
        6,
        '06 · Guia para ter um ano sem compras por impulso em 2027 (a guide to having a no-buy year in 2027)',
        'Espelho | 1.879 curtidas',
        $s6$De onde veio: Olivia (Sundazing) · 30/11/2026 · 1.879 curtidas e 71 comentários
Título em português: um guia para viver 2027 sem compras por impulso
Print 1 (grifar em amarelo): "um guia para atravessar 2027 sem compras por impulso" (Original EN: "a guide to having a no-buy year in 2027")
Print 2 (grifar em amarelo): "sair do ciclo de compra no automático foi uma das decisões mais libertadoras que já tomei." (Original EN: "detaching myself from consumerism is single-handedly the most healing thing i’ve ever done.")
Print 3 (grifar em amarelo): "antes de começar, separe em três listas: o que não entra agora, as exceções oficiais combinadas e o que espera uma condição clara." (Original EN: "before starting, you should map out three lists: absolute no-buy list, official exceptions, conditional purchases")
Imagens embaixo (Pinterest): caderno aberto com lista manuscrita, taça de vinho tranquila em casa, agenda mensal.$s6$,
        $t6$Cidade: Espelho
Desafio radical de "zero gasto" só parece bonito na internet pra quem já tem o armário cheio, igual dieta restritiva que faz todo mundo quebrar na segunda semana. O que salva aqui é mostrar exatamente a lista de exceções combinadas que ela cria antes de começar, porque é assim que você trabalha na MEZ deixando o lazer combinado antes no mês.$t6$,
        'https://sundazing.substack.com/p/a-guide-to-having-a-no-buy-year-in'
      ),
      (
        7,
        '07 · Os hábitos simples que mudam a conta bancária (The Boring Money Habits)',
        'Espelho | 1.174 curtidas',
        $s7$De onde veio: Michela Allocca (Break Your Budget) · 12/01/2026 · 1.174 curtidas e 54 comentários
Título em português: os combinados simples que colocam o dinheiro em ordem
Print 1 (grifar em amarelo): "Sucesso financeiro no longo prazo é 10% estratégia e 90% comportamento." (Original EN: "Long-term financial success is 10% strategy and 90% behavior!")
Print 2 (grifar em amarelo): "Você pode ganhar bem e continuar sentindo descontrole se não existe constância nem clareza sobre o que sai." (Original EN: "You can have a high income and still feel out of control if your habits are inconsistent and you don’t have a grasp on your spending.")
Print 3 (grifar em amarelo): "O jeito mais direto de mudar seu padrão de gasto é parar de decidir toda hora. Regras claras tiram esse peso mental." (Original EN: "One of the most effective ways to change your spending behavior is to remove the constant decision-making. Spending rules do exactly that.")
Imagens embaixo (Pinterest): mesa organizada sem papelada, café da manhã antes do trabalho, mulher sorrindo leve com caderno na mão.$s7$,
        $t7$Cidade: Espelho
Essa frase de 10% estratégia e 90% comportamento cai como luva nas suas clientes que passam o dia decidindo mil coisas no trabalho (e pra quem tem TDAH também). Esquece lista técnica de aplicativo ou planilha e fica só no ponto de combinar um teto antes, como a mãe da consultoria que cortou R$ 6.700 por mês parando de dar dinheiro picado pros filhos.$t7$,
        'https://breakyourbudget.substack.com/p/the-boring-money-habits-that-actually'
      ),
      (
        8,
        '08 · Parecer rica ficou fácil, se sentir rica ficou raro (Looking rich vs. Feeling rich)',
        'Raiz | 790 curtidas',
        $s8$De onde veio: Hanna Horvath (Your Brain on Money) · 14/01/2026 · 790 curtidas e 37 comentários
Título em português: parecer rica nunca foi tão fácil. Se sentir tranquila nunca foi tão difícil.
Print 1 (grifar em amarelo): "Parecer rica nunca foi tão fácil. Se sentir segura com o dinheiro nunca foi tão difícil." (Original EN: "Looking rich has never been easier. Feeling rich has never been harder.")
Print 2 (grifar em amarelo): "Hoje você parcela a viagem para Paris no cartão e sustenta a imagem enquanto paga devagar pelos próximos doze meses." (Original EN: "A Birkin bag performs the exact same function as a Trader Joe’s tote. You can fly to Paris on a credit card and pay it back, slowly, over time.")
Print 3 (grifar em amarelo): "o verdadeiro status hoje é poder dizer não, desligar o barulho externo e escolher seu tempo." (Original EN: "true status is being able to opt out of the B.S. To be able to say no. To be unavailable.")
Imagens embaixo (Pinterest): malas discretas em hotel clássico, passaporte em mesa de mármore, xícara de espresso em louça branca.$s8$,
        $t8$Cidade: Raiz
Substitui inteiro aquele vídeo antigo de personagem inventada e leque de dólar que trouxe quase metade de homens curiosos. Corta a teoria acadêmica do meio do ensaio e vai direto no contraste que todo mundo sente: parcelar viagem ou bolsa virou fácil demais, só que a fatura chega todo dia 10 enquanto dormir leve virou o luxo raro.$t8$,
        'https://yourbrainonmoney.substack.com/p/new-status-symbols-2026'
      ),
      (
        9,
        '09 · Muita "ansiedade" diminui quando as contas estão em ordem (When bills are paid)',
        'Espelho | 532 curtidas',
        $s9$De onde veio: Wealthy Women Guide · 07/05/2026 · 532 curtidas e 46 comentários
Título em português: muita angústia diminui quando as faturas param de assustar
Print 1 (grifar em amarelo): "Muitos quadros que chamamos de ansiedade perdem força quando as contas estão resolvidas." (Original EN: "A lot of ''mental health issues'' disappear when bills are paid.")
Print 2 (grifar em amarelo): "Boa parte da sua inquietação não é só cansaço solto. É a fatura do cartão que você está evitando abrir há três semanas." (Original EN: "Most of your ''anxiety'' isn’t a chemical imbalance. It’s the credit card bill you’ve been ignoring for three weeks.")
Print 3 (grifar em amarelo): "adultos com pouca reserva relatam mais que o dobro de sintomas de ansiedade, e pessoas endividadas apresentam chance mais de três vezes maior de desgaste emocional." (Original EN: "adults with less than 5,000 in savings report over two times the odds of depression and anxiety compared to those with 100,000 or more. One study found that people in debt were more than three times more likely to have a mental health problem")
Imagens embaixo (Pinterest): diário aberto com caneta, celular virado para baixo sem notificações, janela com luz natural.$s9$,
        $t9$Cidade: Espelho
Como você tá na Psicologia, já corrige logo o exagero do título na fala: óbvio que transtorno clínico pede médico e terapia. Mas olha o print pra perguntar quanta angústia da semana tá vindo simplesmente daquela fatura fechada que a mulher evita abrir há vinte dias.$t9$,
        'https://wealthywomenguide.substack.com/p/a-lot-of-mental-health-issues-disappear'
      ),
      (
        10,
        '10 · Se estamos tão cansadas, por que seguimos gastando? (Why are we still spending?)',
        'Espelho | 509 curtidas',
        $s10$De onde veio: Hanna Horvath (Your Brain on Money) · 29/04/2026 · 509 curtidas e 4 comentários
Título em português: se estamos tão esgotadas, por que continuamos passando o cartão?
Print 1 (grifar em amarelo): "Se estamos tão preocupadas e exaustas, por que continuamos comprando?" (Original EN: "If we're so sad, why are we still spending?")
Print 2 (grifar em amarelo): "Dismorfia financeira: se sentir apertada em qualquer faixa de renda porque a comparação roubou a noção do seu próprio chão." (Original EN: "Money dysmorphia: feeling broke and anxious at any income level because social media has hijacked your sense of where you actually stand")
Print 3 (grifar em amarelo): "Pesquisas mostram que a pressão financeira rouba capacidade de foco equivalente a perder uma noite inteira de sono e derruba sua clareza para decidir no trabalho." (Original EN: "They found the experience of financial scarcity reduces effective IQ by roughly 13 points. It’s the equivalent of losing a full night of sleep. Financial precarity literally consumes executive function")
Imagens embaixo (Pinterest): caderno fechado com óculos de leitura, página de estudo grifada, mulher pensando em café tranquilo.$s10$,
        $t10$Cidade: Espelho
Pula os índices econômicos americanos e vai direto no estudo do livro Escassez que ela traz aí dentro: falta de clareza com o dinheiro rouba foco equivalente a virar uma noite sem dormir. É o jeito exato de explicar por que empresárias super competentes fora de casa congelam na hora de olhar a própria conta.$t10$,
        'https://yourbrainonmoney.substack.com/p/if-were-so-sad-why-are-we-still-spending'
      ),
      (
        11,
        '11 · Mulheres ganham mais e ainda carregam tudo? (Women are making more money)',
        'Escolha | 286 curtidas',
        $s11$De onde veio: Hanna Horvath (Your Brain on Money) · 12/08/2026 · 286 curtidas e 53 comentários
Título em português: as mulheres estão ganhando mais. Por que ainda carregam o resto sozinhas?
Print 1 (grifar em amarelo): "As mulheres estão ganhando mais dinheiro. Por que continuam carregando todo o peso por conta própria?" (Original EN: "Women are making more money. Why are they still doing everything else?")
Print 2 (grifar em amarelo): "Para uma mulher, ganhar dinheiro sempre significou proteção além de consumo: juntar o suficiente para nunca ficar em um lugar por falta de condição de sair." (Original EN: "For women, earning money has always carried a meaning beyond consumption or status. It's protection. The goal is to earn and save enough that you never have to stay somewhere because you can't afford to leave.")
Print 3 (grifar em amarelo): "Um estudo de 2025 apontou que até mulheres que sustentam a maior parte da casa ainda concentram mais tarefas e desgaste diário." (Original EN: "A 2025 NBER paper (''Winning the Bread and Baking it Too'') found that female breadwinners performed more home production than their male partners")
Imagens embaixo (Pinterest): casal conversando calmo à mesa de jantar, aliança ao lado da xícara de café, agenda aberta para dois.$s11$,
        $t11$Cidade: Escolha
O texto começa meio brigado com namorado folgado na internet, então deixa essa briga de fora porque nunca funcionou bem pro público que você quer atrair. Pega só a parte sobre proteção: ganhar bem sem organizar reserva ainda deixa a mulher exausta e dependente do próximo mês.$t11$,
        'https://yourbrainonmoney.substack.com/p/women-are-making-more-money-why-are'
      ),
      (
        12,
        '12 · A mulher que parou de comprar por impulso e passou a se vestir (Stopped Shopping)',
        'Raiz | 165 curtidas',
        $s12$De onde veio: Interiors of Fashion · 19/07/2026 · 165 curtidas (bônus já em português: nemtodamulher.substack.com/p/vende-se-autoestima com 178 curtidas)
Título em português: a mulher que parou de fazer compras no automático e começou a se vestir para si
Print 1 (grifar em amarelo): "A mulher que parou de comprar por impulso e começou a se vestir para quem ela é." (Original EN: "The Woman Who Stopped Shopping and Started Dressing")
Print 2 (grifar em amarelo): "No seu armário há dois tipos de peças: as que têm a sua cara hoje e as que ainda estão fazendo teste de elenco para uma versão sua que não existe." (Original EN: "There are two kinds of pieces in every wardrobe. The ones that feel like yours and the ones that are still auditioning.")
Print 3 (grifar em amarelo): "Um guarda-roupa cheio de peças paradas não é problema de espaço. É a conta bancária de quem compra vestindo uma personagem." (Original EN: "A wardrobe full of things you do not wear is not a storage problem. It is what happens when you have been shopping as someone you are not")
Imagens embaixo (Pinterest): cabides de madeira com camisa de linho, bolsa clássica guardada no closet, etiqueta ainda presa na manga.$s12$,
        $t12$Cidade: Raiz
Adorei essa imagem das roupas fazendo teste de elenco no armário. Você abre filmando o próprio closet ou uma bolsa parada e entra no prejuízo silencioso de gastar dinheiro sustentando uma personagem que você nem gosta de viver. E tem também aquela crônica em português sobre autoestima na prateleira parcelada com juros se quiser fazer outro depois.$t12$,
        'https://interiorsoffashion.substack.com/p/the-woman-who-stopped-shopping-and'
      );

  insert into public.curations (client_id, title, tag, summary, thesis, source_url, status, sort_order)
  select v_carol_id, cr.title, cr.tag, cr.summary, cr.thesis, cr.source_url, 'proposta', cr.sort_order
  from tmp_carol_curations cr
  where not exists (
    select 1 from public.curations c
    where c.client_id = v_carol_id
      and c.source_url = cr.source_url
  );

  update public.curations c
  set
    title = cr.title,
    tag = cr.tag,
    summary = cr.summary,
    thesis = cr.thesis,
    sort_order = cr.sort_order
  from tmp_carol_curations cr
  where c.client_id = v_carol_id
    and c.source_url = cr.source_url;
end
$do$;

commit;
