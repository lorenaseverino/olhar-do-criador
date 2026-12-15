/* Substitui curadorias provisórias da Ana Eliza pelos 11 temas aprovados na reunião de 15/12/2026 com notas pós-reunião de Ana Eliza e Camila */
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

  delete from public.curations where client_id = v_ana_id;

  insert into public.curations (client_id, title, tag, summary, thesis, source_url, status, client_reaction, sort_order) values
  (
    v_ana_id,
    'Roteiro 1 · Piloto: abertura do Caminho das Índias',
    'Novela Familiar',
    E'Grava: 15 e 16/12 (casa e aeroporto)\nEntrega da Lorena: 15/12 (Leva 1 · já liberado em Roteiros)\nLinha editorial: Novela Familiar\nCidade âncora: escavação & causa raiz\nCTA comercial: não (foco em retenção de série, engajamento e antecipação)\nPara quem fala: público amplo (FCN completo: viagem, humor, histórias de relacionamento e quem se identifica com estética, ordem e alto padrão)\nO que tem por trás: a história de novela da irmã, que deu uma última chance pra um aplicativo de namoro na Austrália há sete anos, conheceu um indiano num encontro de hambúrguer depois de ele passar o aniversário sozinho e agora tá arrastando a família inteira pra casar na Índia. O conflito nasce do choque direto entre quem a Ana é (ensina especialistas a construírem marcas raras e caras, ama luxo e estética) e a única Índia caótica que o algoritmo cospe no feed todo dia, criando a parada estratégica no Catar e a missão investigativa da série.',
    'Abre o grande loop da temporada sem entregar a resposta ainda (existe mesmo uma Índia rara e cara escondida atrás do algoritmo ou ela vai pedir resgate no segundo dia?), puxando o público pra acompanhar e opinar nos comentários.',
    '',
    'aprovada',
    'Pós-reunião 15/12 (aprovado ao vivo): trocar "lata" por "face card", manter "Tinder" como liberdade poética, incluir take da Ana passando skincare no espelho, referência cômica estilo Caco Antibes (Sai de Baixo, "tenho horror a pobre") e The Simple Life (Paris Hilton na fazenda), gravar no Blackmagic Camera em B-rolls curtos + voice over depois e rodar 3 hooks no Reels de Teste.',
    1
  ),
  (
    v_ana_id,
    'Roteiro 2 · Catar: o deserto sem imposto e a Copa vs. Brasil',
    'Furar Bolha & Repertório',
    E'Grava: 16 a 20/12 (Doha: National Museum of Qatar, Corniche, Katara e The Pearl, postagem ideal no dia 18/12)\nEntrega da Lorena: 15/12 (Leva 1)\nLinha editorial: Furar Bolha & Repertório\nCidade âncora: soberania & responsabilidade\nCTA comercial: não (alcance, debate e compartilhamento)\nPara quem fala: público amplo brasileiro (indignação universal com impostos, Copa do Mundo e Brasil)\nO que tem por trás: o Catar hoje tem imposto zero, terreno de graça, calçada com ar condicionado e asfalto azul, enquanto o Brasil também tem petróleo e sediou Copa deixando estádio de mais de 600 milhões em Manaus e parque abandonado no Rio. 80 anos atrás, Doha era só vila de pescadores de pérolas (tão valiosas que em 1917 a Cartier trocou um colar pela mansão na Quinta Avenida), faliu quando o Japão inventou a pérola cultivada nos anos 1930 e usou o petróleo e o gás que encontrou depois pra reinventar o deserto inteiro em menos de uma geração.',
    'Olhar pro Catar não dá tristeza, faz imaginar o que o Brasil poderia ser: eles entenderam que o recurso era finito e investiram em legado duradouro pra população. Ver um lugar que perdeu tudo dar essa volta por cima planta a primeira semente de que até a Índia pode surpreender a Ana.',
    '',
    'aprovada',
    'Pós-reunião 15/12 (aprovado integralmente): Ana confirmou que em Doha estará só com o pai e a mãe (16 a 19/12), com muito mais liberdade pra gravar os B-rolls e testar os 3 hooks. Reforçar na virada que o Catar tratou o petróleo como recurso finito e construiu estrutura duradoura, enquanto o Brasil age como se fosse infinito.',
    2
  ),
  (
    v_ana_id,
    'Roteiro 3 · Valentino',
    'Lente Rara & Cara',
    E'Grava: 16 a 20/12 (Doha: Museum of Islamic Art, Katara ou Qabila Westbay)\nEntrega da Lorena: 15/12 (Leva 1)\nLinha editorial: Lente Rara & Cara\nCidade âncora: valor percebido\nCTA comercial: não (alinhado na reunião: posicionamento implícito, sem link na bio forçado)\nPara quem fala: amplo na abertura e direcionado no fechamento pra especialistas ambiciosas, ligadas em moda, poder feminino e posicionamento\nO que tem por trás: contrasta o extremo do Oriente Médio onde proibiram até o nome das mulheres com a história de Sheikha Moza no Catar: filha de opositor político exilado, casou aos 18 anos com o filho do governante como segunda esposa, quebrou o padrão do Golfo sentando de igual pra igual com líderes mundiais de turbante e rosto aberto, fez estilistas de Paris redesenharem alta costura pras regras dela, e o fundo da família real comprou a Valentino (€ 700M em 2012) e a Balmain (2016), vendendo só 30% da Valentino em 2023 por € 1,7 bilhão (mais que o dobro do que pagaram pela grife inteira).',
    'Pelo livro Capital Erótico (Catherine Hakim), presença, postura e apresentação social são um quarto tipo de poder, e a Sheikha Moza prova pra qualquer especialista que você não precisa mostrar pele nem se moldar pra ser aceita: é o mercado que se curva às suas regras.',
    '',
    'aprovada',
    'Pós-reunião 15/12 (ajustes fechados com Ana e Camila): retirar o CTA comercial de A Cúpula e manter fechamento 100% de posicionamento implícito; usar sempre a palavra "especialista" (em vez de "mulher") no fechamento; manter o contraste visual inicial sem entrar em polêmica política literal; entregar com 3 hooks pra Reels de Teste.',
    3
  ),
  (
    v_ana_id,
    'Roteiro 4 · Mehendi: o ritual da noiva na Índia',
    'Novela Familiar',
    E'Grava: 22/12 (Nova Délhi e Noida: ao vivo no salão do Mehendi da irmã)\nEntrega da Lorena: 19/12 (Leva 2)\nLinha editorial: Novela Familiar\nCidade âncora: hospitalidade intencional\nCTA comercial: não (foco em humor, compartilhamento, memória familiar e preservação do casamento)\nPara quem fala: público amplo feminino brasileiro (humor de casamento, sogra, tarefas domésticas e curiosidade ao vivo no casamento da irmã)\nO que tem por trás: no Mehendi, a artista passa horas desenhando mãos e pés da noiva com henna e esconde o nome do noivo no meio das flores pra ele procurar na noite de núpcias (diz a brincadeira que quem vence manda no casamento). Enquanto a tinta não desbotar completamente, a noiva é oficialmente proibida de fazer qualquer tarefa doméstica, e quanto mais escura ficar a cor, mais a sogra vai amar a nora.',
    'O que parece só superstição engraçada era um jeito cultural super inteligente de proteger a noiva que chegava numa família desconhecida: a caça ao nome quebrava o gelo na noite de núpcias e a folga da tinta garantia que ela fosse recebida como convidada de honra.',
    '',
    'aprovada',
    'Pós-reunião 15/12: regra fechada de nunca mencionar que o casamento da Angelina não será tradicional (manter o encanto da série). Na virada final, marcar o início da curva de redenção da Ana sobre a Índia, mostrando a riqueza cultural que resistiu ao tempo fora do algoritmo.',
    4
  ),
  (
    v_ana_id,
    'Roteiro 5 · Natal: São Tomé e o Natal na Índia',
    'Furar Bolha & Repertório',
    E'Grava: 24 e 25/12 (Udaipur: hotel lebua Udaipur, lagos e noite de Natal com a família)\nEntrega da Lorena: 19/12 (Leva 2 · prioridade de edição pro Alê)\nLinha editorial: Furar Bolha & Repertório\nCidade âncora: escavação & causa raiz\nCTA comercial: não (repertório, emoção e compartilhamento em grupos de família no Natal)\nPara quem fala: público amplo brasileiro no dia 24 e 25 de dezembro (famílias, cristãos, católicos e curiosos, alto potencial de compartilhamento em grupos de família)\nO que tem por trás: a Índia conhece Jesus quase 1.500 anos antes de o Brasil existir. Segundo a tradição histórica, no sorteio entre os doze apóstolos após a ressurreição, a Índia caiu pro apóstolo São Tomé (o próprio do "ver para crer"), que desembarcou lá no ano 52 d.C., fundou igrejas e morreu mártir em Chennai. Hoje a Basílica de São Tomé é uma das únicas três grandes igrejas do mundo erguidas sobre o túmulo de um apóstolo (junto com São Pedro no Vaticano e Santiago de Compostela na Espanha), e quase 30 milhões de cristãos misturam essa fé milenar com bananeira decorada, tuk tuk de pisca pisca e bolo de Natal encharcado no rum.',
    'O Natal na Índia existe há quase dois mil anos, e o próprio apóstolo do "ver pra crer" acabou levando a Ana até o outro lado do mundo pra enxergar isso com os próprios olhos.',
    '',
    'aprovada',
    'Pós-reunião 15/12 (ouros da Ana e da Camila): Ana vai mandar no WhatsApp a foto que a irmã encontrou da única igreja católica de Udaipur com uma imagem de Jesus sentado tipo Buda (se confirmar, entra no topo como choque visual!). Camila também puxou a piada afetiva dos "looks da mamãe indo pra missa de Natal na Índia". Prioridade máxima na fila do Alê pra sair no timing do Natal.',
    5
  ),
  (
    v_ana_id,
    'Roteiro 6 · Rolls-Royce',
    'Lente Rara & Cara',
    E'Grava: 24 a 26/12 (Udaipur: Vintage & Classic Car Museum ou pátio do hotel e palácio)\nEntrega da Lorena: 19/12 (Leva 2)\nLinha editorial: Lente Rara & Cara\nCidade âncora: valor percebido (Rara & Cara)\nCTA comercial: não (alinhado na reunião: fechar com posicionamento implícito, sem venda forçada)\nPara quem fala: especialistas, empreendedoras, prestadoras de serviço e quem já sentiu a raiva de ser subestimada pela aparência\nO que tem por trás: começa contando na Jornada do Herói a história viral de 1920 em Londres em que um vendedor da Rolls-Royce tratou o Marajá de Alwar como lixo pela roupa simples, e ele teria voltado de trajes reais, comprado todos os carros da loja e colocado pra recolher lixo na Índia até a marca pedir perdão. Na "hora da verdade", a Ana revela que a vingança dos caminhões de lixo nunca aconteceu (é lenda urbana sem registro nos arquivos da marca), mas que os marajás eram mesmo clientes gigantes sob o preconceito britânico.',
    'Essa história sobreviveu porque sim, as pessoas julgam seu valor em segundos pela embalagem, e basta uma única associação errada pra derrubar uma marca inteira. O motor do Rolls-Royce continuou perfeito na história: o que quase quebrou a marca foi a percepção.',
    '',
    'aprovada',
    'Pós-reunião 15/12: manter fechamento sem CTA forçado (insight forte e implícito pra especialistas sobre percepção e embalagem). Ouro da Camila pra legenda: puxar o gancho da "vingança chique" que todo mundo gostaria de fazer, fazendo paralelo com o Elon Musk comprando o Twitter.',
    6
  ),
  (
    v_ana_id,
    'Roteiro 7 · Calça Chanel',
    'Lente Rara & Cara',
    E'Grava: 26 a 28/12 (Jodhpur: rua caótica da Cidade Azul e hotel Ajit Bhawan)\nEntrega da Lorena: 23/12 (Leva 3)\nLinha editorial: Lente Rara & Cara\nCidade âncora: valor percebido (Rara & Cara) + tempo, maestria & toque humano\nCTA comercial: não (posicionamento implícito voltado a especialistas exigentes)\nPara quem fala: especialistas e mulheres cultas, curiosas, esteticamente exigentes e zero mimimi (especialmente quem gosta de moda, história e marcas de luxo)\nO que tem por trás: em 1897, o regente de Jodhpur, Sir Pratap Singh, levou o time de polo pra Londres no Jubileu da Rainha Vitória usando uma calça indiana adaptada (churidar): larga no quadril pra montar, justa no tornozelo pra não assar na bota. A elite inglesa copiou e batizou com o nome da cidade (Jodhpurs). Nos anos 1920, Coco Chanel tirou a peça dos cavalos e transformou em símbolo de mulher livre, e a Hermès imortalizou no luxo. E não foi a única: pijama, cáqui, cashmere, bandana e xale também nasceram na Índia enquanto a Europa levou a fama.',
    'Busque referências e luxo onde o resto do mundo não enxerga. Isso é ser Rara & Cara.',
    '',
    'aprovada',
    'Pós-reunião 15/12: abrir no caos real da rua em Jodhpur pro contraste com a alta costura e fechar falando direto pra "especialista" sobre onde buscar referências. Sugestão da Camila pra pesquisar na Leva 3: a polêmica recente da sandália indiana da Prada (pode entrar como prova atual aqui, em Jaipur ou virar pauta bônus!).',
    7
  ),
  (
    v_ana_id,
    'Roteiro 8 · Cidade Rosa',
    'Lente Rara & Cara',
    E'Grava: 28 a 30/12 (Jaipur: Jal Mahal, ruas cor de rosa, Palácio dos Espelhos no Forte Amber e hotel Alsisar Haveli)\nEntrega da Lorena: 23/12 (Leva 3)\nLinha editorial: Lente Rara & Cara\nCidade âncora: tempo, maestria & toque humano + valor percebido (Rara & Cara)\nCTA comercial: não (autoridade estética pra arquitetas, criativas e especialistas + gancho pro episódio do Taj Mahal)\nPara quem fala: especialistas ligadas em estética, arquitetura, joalheria, design e alto padrão (bolha forte de arquitetas e criativas, com abertura popular pela cidade cor de rosa)\nO que tem por trás: o Jal Mahal parece uma casinha de um andar no lago, mas tem quatro andares inteiros submersos há trezentos anos vedados com cal, pó de tijolo e rapadura. Ele fica em Jaipur, a primeira cidade planejada da Índia, onde pintar a fachada de outra cor é proibido por lei desde 1877 (o rosa é a cor da hospitalidade e ajuda as paredes a respirarem no calor do deserto). O marajá trouxe pra cá os maiores artesãos do país: no Palácio dos Espelhos (Forte Amber), uma única vela acesa vira um céu estrelado, e até hoje Dior e Cartier buscam pedras preciosas e bordados feitos à mão aqui.',
    'A Índia rara e cara existe e abastece o luxo europeu há séculos, mas se esconde atrás de muros bem altos enquanto dois passos pro lado de fora o caos continua.',
    '',
    'aprovada',
    'Pós-reunião 15/12: pedido da Ana de incluir B-rolls dela andando dentro do hotel lindo em Jaipur (Alsisar Haveli). Insight da Camila pra avaliar no roteiro: conectar a pintura rosa feita pro príncipe britânico com a nossa expressão brasileira "pra inglês ver", e checar se a polêmica da sandália da Prada encaixa na virada da artesania.',
    8
  ),
  (
    v_ana_id,
    'Roteiro 9 · Taj Mahal',
    'Furar Bolha & Repertório',
    E'Grava: 30 e 31/12 (Agra: Taj Mahal e vista da torre do Forte de Agra)\nEntrega da Lorena: 27/12 (Leva 4)\nLinha editorial: Furar Bolha & Repertório\nCidade âncora: escavação & causa raiz\nCTA comercial: não (alcance amplo, curiosidade histórica e plot twist)\nPara quem fala: público amplo (FCN completo: todo brasileiro conhece a música do Jorge Ben e o Taj Mahal, curioso por histórias com plot twist)\nO que tem por trás: até a arquitetura do Taj Mahal é feita de truques de perspectiva pra enganar o olho, com milhares de pedras semipreciosas incrustadas à mão no mármore. Mas a "mais linda história de amor" virou tragédia familiar: Mumtaz Mahal morreu dando à luz o 14º filho, a obsessão do imperador Shah Jahan pelo mausoléu incendiou uma guerra pelo trono, e o próprio filho (Aurangzeb) matou os irmãos e trancou o pai por oito anos no Forte de Agra olhando pro Taj de longe pela janela. Lá dentro, os túmulos famosos são falsos (os corpos ficam num porão trancado), e o filho enfiou o caixão do pai de lado pra não gastar com outro monumento, quebrando a única simetria do prédio inteiro.',
    'O monumento mais famoso do amor no planeta também é a prova mais cara de uma família destruída, e tudo que parece perfeito de longe costuma esconder um preço absurdo quando você olha de perto.',
    '',
    'aprovada',
    'Pós-reunião 15/12 (aprovado): garantir na costura final a pergunta aberta ("será que a Índia consegue mesmo ser rara e cara?") puxando o gancho direto pro episódio seguinte do filtro amarelo de Hollywood (efeito maratona).',
    9
  ),
  (
    v_ana_id,
    'Roteiro 10 · Índia que Hollywood e o feed escondem',
    'Novela Familiar',
    E'Grava: 31/12 e 01/01 (Agra: Taj Mahal limpo ao fundo, rua de Agra e hotel Taj View Agra · 1º post de 2027)\nEntrega da Lorena: 27/12 (Leva 4)\nLinha editorial: Novela Familiar\nCidade âncora: escavação & causa raiz + tempo, maestria & toque humano\nCTA comercial: não (fechamento cultural de alto repertório e virada de ano)\nPara quem fala: pessoas inteligentes, curiosas e cansadas de senso comum (e quem formou a opinião sobre a Índia só pelo que o feed empurra)\nO que tem por trás: o filtro amarelo de Hollywood (Breaking Bad, Resgate) tinge países em desenvolvimento de poeira e caos enquanto EUA e Europa aparecem limpos e azulados. E o filme que carimbou a Índia pro mundo (Quem Quer Ser um Milionário, gravado inclusive no Taj Mahal) não é de Bollywood: foi dirigido por britânicos e levado a 8 Oscars por Hollywood, enquanto Bollywood filma palácios e puro luxo. Pelo livro Ideias que Colam (Chip e Dan Heath), caricaturas chocantes grudam em dois segundos no cérebro e hoje o algoritmo só repete esse filtro amarelo sem precisar de câmera.',
    'Pobreza existe, mas a Índia exige repertório e tempo pra ser admirada.',
    '',
    'aprovada',
    'Pós-reunião 15/12 (1º post de 2027!): gravar no Blackmagic Camera pra facilitar a virada visual do filtro amarelo pro real na edição do Alê. Ouro da Camila pra incorporar na tese: contrastar o estereótipo do filtro amarelo com o fato de os indianos comandarem o topo das gigantes de tecnologia do Vale do Silício (Google, Microsoft, etc.).',
    10
  ),
  (
    v_ana_id,
    'Roteiro 11 · Bangla Sahib: a hospitalidade que serve 35 mil por dia',
    'Lente Rara & Cara',
    E'Grava: 01 a 04/01 (Nova Délhi: Templo Sikh Gurudwara Bangla Sahib, cozinha comunitária e refeitório)\nEntrega da Lorena: 27/12 (Leva 4)\nLinha editorial: Lente Rara & Cara\nCidade âncora: hospitalidade intencional\nCTA comercial: não (fechamento emocional e de autoridade de marca; se houver menção a atendimento de alto padrão, 100% orgânica)\nPara quem fala: público amplo e especialistas que valorizam excelência, generosidade, gestão e hospitalidade (conversa direto com a Ana ex dona de bistrô, leitora de Hospitalidade Irracional, e com prestadoras de serviço)\nO que tem por trás: o Templo Sikh Gurudwara Bangla Sahib, em Nova Délhi, opera uma cozinha comunitária (Langar) aberta 24 horas por dia que serve entre 25 mil e 35 mil refeições quentes e gratuitas todos os dias (passando de 45 mil em feriados), tocada 100% por voluntários (sevadars), sem perguntar religião, casta ou conta bancária. Todo mundo senta no chão em fileiras iguais, um bilionário lado a lado com um morador de rua, recebendo exatamente a mesma refeição fresca e limpa.',
    'O nível mais alto de hospitalidade e organização do mundo não mora no preço da conta nem no tapete vermelho: mora em servir com excelência, intenção e dignidade quem nunca vai poder te pagar de volta (a versão mais pura da Hospitalidade Irracional do Will Guidara).',
    '',
    'aprovada',
    'Pós-reunião 15/12 (aprovado como grand finale da temporada): manter o foco total em Hospitalidade Irracional (Will Guidara) e gestão de excelência, sem abrir debate sobre castas ou religião (e sempre reforçando que é o Templo Sikh Gurudwara Bangla Sahib).',
    11
  );
end $$;
