/* Upsert do Roteiro R01 (Piloto: abertura do Caminho das Índias) para Ana Eliza no Olhar do Criador */
do $$
declare
  v_ana_id bigint;
  v_existing_id bigint;
begin
  select id into v_ana_id
  from public.clients
  where slug = 'ana-eliza'
  limit 1;

  if v_ana_id is null then
    raise exception 'Cliente ana-eliza não encontrado em public.clients';
  end if;

  select id into v_existing_id
  from public.scripts
  where client_id = v_ana_id
    and code = 'R01'
  limit 1;

  if v_existing_id is not null then
    update public.scripts
    set
      title = $t$Piloto: abertura do Caminho das Índias$t$,
      category = $cat$Novela Familiar$cat$,
      body_text = $body$**Cronograma:** Grava: 15 e 16/12 (casa e aeroporto) | Edita: 15 e 16/12 (Alê) | Posta: 16/12 (Mabê)

**Formato:** narrado em voice over. Grave takes curtos (5s cada) no app gratuito Blackmagic Camera e a narração toda depois no Gravador do iPhone (com microfone se tiver na mala, ou num cantinho silencioso da sala VIP sem eco). Suba tudo na pasta do Drive. Se algum take não der tempo às 5h da manhã, pula sem estresse que o editor resolve!

### Hooks para Teste A/B

| Fala / Hook | O que gravar (Ana) | O que fazer na edição (Editor) |
| --- | --- | --- |
| **Hook 1 (Principal · Novela/Tinder)** Minha irmã conheceu um indiano num aplicativo de namoro... | Terminar de colocar coisas na mala, fechar a mala, olhar pra câmera por 2 segundos e fingir um grito abrindo a boca (bem cômico). | Take dela fechando a mala com corte seco exato quando abre a boca pra gritar + sound effect de notificação/match do Tinder. |
| **Hook 2 (Teste A/B · Horror a Perrengue)** Pode me cancelar, mas eu tenho pavor de perrengue em viagem... e acabei de ser intimada a ir pro maior perrengue do planeta: a Índia. E a culpada de tudo é essa aqui... | Gravar só esses 4 segundos extras de áudio no Gravador do iPhone (o editor reaproveita os mesmos takes). | Montar Versão Teste 2 trocando a abertura por este áudio e entrando direto em "Essa aqui é a Angelina..." (pula a frase do face card na entrada ou joga esse take no "Olha bem pra mim"). |
| **Hook 3 (Teste A/B · Quem Odeia a Índia)** Sabe aqueles vídeos da Índia que a gente vê e pensa "Deus me livre pisar aí", né? Pois eu também pensava... até receber esse convite. | Gravar só esses 4 segundos extras de áudio no Gravador do iPhone. | Montar Versão Teste 3 trocando a abertura por este áudio e entrando direto em "Essa aqui é a Angelina...", espelhando/flipando levemente os cortes e ajustando trilha/volume pra não acusar duplicata no Reels de Teste. |

### Roteiro e Decupagem

| Roteiro | O que gravar (Ana) | O que fazer na edição (Editor) |
| --- | --- | --- |
| e agora eu, com esse face card aqui, tô sendo obrigada a ir pra Índia. | Take superproduzida saindo de casa (com sala e quadros ao fundo) ou passando skincare no espelho fazendo carinho no rosto. Melhor aerolook de diva + óculos escuros mesmo de madrugada, bufar, respirar fundo e gravar a porta fechando. | Takes dela superproduzida saindo de casa, skincare, óculos escuros e porta fechando (estética cômica estilo The Simple Life). |
| Essa aqui é a Angelina, minha irmã. Sete anos atrás, morando na Austrália, ela decidiu dar uma última chance pro Tinder, | Subir no Drive 2 ou 3 fotos ou vídeos antigos seus com a Angelina. | Curadoria dos arquivos das duas, circular a Angelina puxando setinha com o nome + motion rápido de mapa da Austrália. |
| conheceu um indiano, eles marcaram um hambúrguer e ele apareceu com uma tatuagem no pescoço que tinha feito bêbado... e soltou, meio sem jeito, que tinha acabado de passar o aniversário completamente sozinho. | Subir no Drive fotos antigas do Karan e do começo do namoro dos dois. | Fotos antigas do Karan e do casal: mockup estilo Tinder deslizando pro lado, ou entrada das fotos em polaroid com som de flash de câmera. |
| Bom, o final dessa história: hoje nossa família inteira está embarcando pra Índia porque eles vão casar! | Take da família toda no aeroporto: posicionar o celular chamando todo mundo aos poucos (estilo A Grande Família), ou todos colocando óculos escuros olhando pro lado (estilo missão). Se não der tempo, vale foto ou vídeo normal do grupão dando tchau. | Take da família no aeroporto em ritmo de abertura de filme. |
| Tudo muito lindo, muito romântico... só tem um pequeno detalhe. | Take olhando pro painel de voos no aeroporto. | Take olhando pro painel de voos + pausa curta na trilha pra quebra de humor. |
| Olha bem pra mim. Eu literalmente ensino especialistas a construírem marcas raras e caras, peso até a minha comida na balança, sou obcecada por luxo, estética e ordem... e o que o algoritmo me manda sobre a Índia? | Take "face card" no aeroporto: na sala VIP se conseguir, ou comprando café / caminhando bem diva. | Takes dela divando na sala VIP/café + jump scare rapidíssimo (0,5s) da foto do Caco Antibes (Sai de Baixo, "tenho horror a pobre") pra piada interna com o público 30+. |
| Só BIBIBIII, templos com ratos e comida de rua que dá medo só de olhar. | Sentada no aeroporto ou na poltrona do avião rolando o TikTok na busca "Índia" (vídeos caóticos e comida de rua) fazendo careta de "onde eu tô indo me meter". | Take dela reagindo ao celular intercalado com cortes rápidos de trânsito indiano (buzina alta), templo dos ratos e vídeo viral de comida de rua (com borda limpa e fundo desfocado). |
| Você realmente me vê indo pro último país da minha lista de lugares pra conhecer no mundo? Pois é. Eu também não. Quando chegou o convite, eu quase tive um troço. | Escrever num papel "Países dos Sonhos", listar seu top 5, pular várias linhas e colocar "197. Índia" no final, filmando a folha inteira. (Se não der tempo às 5h, pula que o editor faz em motion!) | Take do caderno filmado até 197. Índia (ou criar a lista em motion limpo caso ela não consiga gravar às 5h). |
| Tanto que, antes de encarar a Índia, eu já garanti uma passadinha no deserto mais rico do mundo, o Catar, só pra respirar um pouco de luxo. | Take conformada na poltrona do avião se preparando pra dormir (com tapa olhos se tiver). | Take dela se preparando pra dormir no avião + flash rápido e luxuoso de Doha. |
| E depois, eu vou atravessar a Índia pra descobrir uma coisa: se existe uma Índia rara e cara escondida... |  | Motion dinâmico de aviãozinho com a cabeça da Ana cruzando vários pontos do mapa da Índia (pode prototipar com apoio de IA/Claude se agilizar). |
| Are Baba! Começou o Caminho das Índias, minha série até o casamento da minha irmã. Acompanhe os próximos episódios e já deixa seu palpite: você acha que eu volto apaixonada ou traumatizada? | Take final seu sorrindo com ar de mistério na janela do avião ou embarcando. | Entrar a vinheta ultracurta de ~1 segundo com o selo oficial Caminho das Índias (padrão de abertura da série) + take final da Ana sorrindo e corte seco na pergunta. |

### Legenda

A gente planeja o ano inteiro com planilha, agenda e dieta pesada na balança... até a sua irmã decidir casar do outro lado do mundo e jogar tudo pro alto.

Tô embarcando agora com a família inteira. Me diz sinceramente: você topava essa aventura ou já tava pesquisando desculpa no Google?$body$,
      docs_url = '',
      status = 'aprovado',
      remessa = 'Leva 1',
      global_number = 1,
      sort_order = 1
    where id = v_existing_id;
  else
    insert into public.scripts (
      client_id,
      code,
      title,
      category,
      body_text,
      docs_url,
      status,
      client_notes,
      remessa,
      global_number,
      sort_order
    ) values (
      v_ana_id,
      $c$R01$c$,
      $t$Piloto: abertura do Caminho das Índias$t$,
      $cat$Novela Familiar$cat$,
      $body$**Cronograma:** Grava: 15 e 16/12 (casa e aeroporto) | Edita: 15 e 16/12 (Alê) | Posta: 16/12 (Mabê)

**Formato:** narrado em voice over. Grave takes curtos (5s cada) no app gratuito Blackmagic Camera e a narração toda depois no Gravador do iPhone (com microfone se tiver na mala, ou num cantinho silencioso da sala VIP sem eco). Suba tudo na pasta do Drive. Se algum take não der tempo às 5h da manhã, pula sem estresse que o editor resolve!

### Hooks para Teste A/B

| Fala / Hook | O que gravar (Ana) | O que fazer na edição (Editor) |
| --- | --- | --- |
| **Hook 1 (Principal · Novela/Tinder)** Minha irmã conheceu um indiano num aplicativo de namoro... | Terminar de colocar coisas na mala, fechar a mala, olhar pra câmera por 2 segundos e fingir um grito abrindo a boca (bem cômico). | Take dela fechando a mala com corte seco exato quando abre a boca pra gritar + sound effect de notificação/match do Tinder. |
| **Hook 2 (Teste A/B · Horror a Perrengue)** Pode me cancelar, mas eu tenho pavor de perrengue em viagem... e acabei de ser intimada a ir pro maior perrengue do planeta: a Índia. E a culpada de tudo é essa aqui... | Gravar só esses 4 segundos extras de áudio no Gravador do iPhone (o editor reaproveita os mesmos takes). | Montar Versão Teste 2 trocando a abertura por este áudio e entrando direto em "Essa aqui é a Angelina..." (pula a frase do face card na entrada ou joga esse take no "Olha bem pra mim"). |
| **Hook 3 (Teste A/B · Quem Odeia a Índia)** Sabe aqueles vídeos da Índia que a gente vê e pensa "Deus me livre pisar aí", né? Pois eu também pensava... até receber esse convite. | Gravar só esses 4 segundos extras de áudio no Gravador do iPhone. | Montar Versão Teste 3 trocando a abertura por este áudio e entrando direto em "Essa aqui é a Angelina...", espelhando/flipando levemente os cortes e ajustando trilha/volume pra não acusar duplicata no Reels de Teste. |

### Roteiro e Decupagem

| Roteiro | O que gravar (Ana) | O que fazer na edição (Editor) |
| --- | --- | --- |
| e agora eu, com esse face card aqui, tô sendo obrigada a ir pra Índia. | Take superproduzida saindo de casa (com sala e quadros ao fundo) ou passando skincare no espelho fazendo carinho no rosto. Melhor aerolook de diva + óculos escuros mesmo de madrugada, bufar, respirar fundo e gravar a porta fechando. | Takes dela superproduzida saindo de casa, skincare, óculos escuros e porta fechando (estética cômica estilo The Simple Life). |
| Essa aqui é a Angelina, minha irmã. Sete anos atrás, morando na Austrália, ela decidiu dar uma última chance pro Tinder, | Subir no Drive 2 ou 3 fotos ou vídeos antigos seus com a Angelina. | Curadoria dos arquivos das duas, circular a Angelina puxando setinha com o nome + motion rápido de mapa da Austrália. |
| conheceu um indiano, eles marcaram um hambúrguer e ele apareceu com uma tatuagem no pescoço que tinha feito bêbado... e soltou, meio sem jeito, que tinha acabado de passar o aniversário completamente sozinho. | Subir no Drive fotos antigas do Karan e do começo do namoro dos dois. | Fotos antigas do Karan e do casal: mockup estilo Tinder deslizando pro lado, ou entrada das fotos em polaroid com som de flash de câmera. |
| Bom, o final dessa história: hoje nossa família inteira está embarcando pra Índia porque eles vão casar! | Take da família toda no aeroporto: posicionar o celular chamando todo mundo aos poucos (estilo A Grande Família), ou todos colocando óculos escuros olhando pro lado (estilo missão). Se não der tempo, vale foto ou vídeo normal do grupão dando tchau. | Take da família no aeroporto em ritmo de abertura de filme. |
| Tudo muito lindo, muito romântico... só tem um pequeno detalhe. | Take olhando pro painel de voos no aeroporto. | Take olhando pro painel de voos + pausa curta na trilha pra quebra de humor. |
| Olha bem pra mim. Eu literalmente ensino especialistas a construírem marcas raras e caras, peso até a minha comida na balança, sou obcecada por luxo, estética e ordem... e o que o algoritmo me manda sobre a Índia? | Take "face card" no aeroporto: na sala VIP se conseguir, ou comprando café / caminhando bem diva. | Takes dela divando na sala VIP/café + jump scare rapidíssimo (0,5s) da foto do Caco Antibes (Sai de Baixo, "tenho horror a pobre") pra piada interna com o público 30+. |
| Só BIBIBIII, templos com ratos e comida de rua que dá medo só de olhar. | Sentada no aeroporto ou na poltrona do avião rolando o TikTok na busca "Índia" (vídeos caóticos e comida de rua) fazendo careta de "onde eu tô indo me meter". | Take dela reagindo ao celular intercalado com cortes rápidos de trânsito indiano (buzina alta), templo dos ratos e vídeo viral de comida de rua (com borda limpa e fundo desfocado). |
| Você realmente me vê indo pro último país da minha lista de lugares pra conhecer no mundo? Pois é. Eu também não. Quando chegou o convite, eu quase tive um troço. | Escrever num papel "Países dos Sonhos", listar seu top 5, pular várias linhas e colocar "197. Índia" no final, filmando a folha inteira. (Se não der tempo às 5h, pula que o editor faz em motion!) | Take do caderno filmado até 197. Índia (ou criar a lista em motion limpo caso ela não consiga gravar às 5h). |
| Tanto que, antes de encarar a Índia, eu já garanti uma passadinha no deserto mais rico do mundo, o Catar, só pra respirar um pouco de luxo. | Take conformada na poltrona do avião se preparando pra dormir (com tapa olhos se tiver). | Take dela se preparando pra dormir no avião + flash rápido e luxuoso de Doha. |
| E depois, eu vou atravessar a Índia pra descobrir uma coisa: se existe uma Índia rara e cara escondida... |  | Motion dinâmico de aviãozinho com a cabeça da Ana cruzando vários pontos do mapa da Índia (pode prototipar com apoio de IA/Claude se agilizar). |
| Are Baba! Começou o Caminho das Índias, minha série até o casamento da minha irmã. Acompanhe os próximos episódios e já deixa seu palpite: você acha que eu volto apaixonada ou traumatizada? | Take final seu sorrindo com ar de mistério na janela do avião ou embarcando. | Entrar a vinheta ultracurta de ~1 segundo com o selo oficial Caminho das Índias (padrão de abertura da série) + take final da Ana sorrindo e corte seco na pergunta. |

### Legenda

A gente planeja o ano inteiro com planilha, agenda e dieta pesada na balança... até a sua irmã decidir casar do outro lado do mundo e jogar tudo pro alto.

Tô embarcando agora com a família inteira. Me diz sinceramente: você topava essa aventura ou já tava pesquisando desculpa no Google?$body$,
      '',
      'aprovado',
      '',
      'Leva 1',
      1,
      1
    );
  end if;
end $$;
