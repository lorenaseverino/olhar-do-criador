/* Upsert do Roteiro R05 (Natal: São Tomé e o Natal na Índia) + Curadoria */
do $$
declare
  v_ana_id bigint;
  v_existing_id bigint;
  v_body text := E'**Cronograma:** Grava: 24/12 (Udaipur) | Edita: 24 e 25/12 (prioridade) | Posta: 25/12\n\n**Formato:** falado em Udaipur (igreja que a irmã sugerir ou templo) com trechos em voice over. Para o editor: focar bastante na colorização (os vídeos da Índia precisam estar bem colorizados; se a Ana estiver lá fora, deixar a aparência bem quente; nesse vídeo de Natal, bem colorido, mas sem ser infantil). Acelerar no 1.1 ou 1.2 e cuidar das músicas de fundo: entender qual música natalina faz sentido e como a música pode ir mudando de acordo com o roteiro (se precisar de ajuda, perguntar para a Lorena).\n\n### Hooks para Teste A/B\n\n| Fala / Hook | O que gravar (Ana) | O que fazer na edição (Editor) |\n| --- | --- | --- |\n| **Hook 1:** A Índia conhece Jesus quase 1500 anos antes do Brasil existir... mas o algoritmo nunca te mostrou esse lado. | Gravar falando na frente de alguma igreja ou, se não for, de um templo para dar choque visual. | Versão 1: abrir com a Ana na frente da igreja/templo. |\n| **Hook 2:** Como é passar o Natal na Índia? Pois é, minha irmã conheceu um cara num app de namoro e agora eu tô passando o Natal no último lugar do planeta onde se pensa em passar o Natal. | Gravar o áudio em voice over. | Versão Teste 2: voice over com takes muito bizarros e viralizados de Natal na Índia + material que ela tiver enviado, para chocar. |\n| **Hook 3:** Os portugueses também roubaram a Índia! Só que, enquanto no Brasil encontraram comunidades indígenas para catequizar, quando chegaram aqui já existiam adoradores de Jesus há mais de 1400 anos. | Gravar falando na frente da mesma igreja ou templo. | Versão Teste 3: abrir com este hook, espelhando alguns takes e ajustando volume da trilha para não acusar duplicata no Reels de Teste. |\n\n### Roteiro e Decupagem\n\n| Roteiro | O que gravar (Ana) | O que fazer na edição (Editor) |\n| --- | --- | --- |\n| Esse é mais um episódio da minha série Caminho das Índias, onde te mostro a Índia que o algoritmo esconde de você. | Gravar o áudio em voice over. | Abertura Caminho das Índias com esse voice over por cima, volume menor para dar para ouvir ela falando. |\n| Só existem 3 grandes igrejas no mundo erguidas sobre o túmulo de um apóstolo: São Pedro no Vaticano, Santiago de Compostela na Espanha... e a Basílica de São Tomé, bem aqui na Índia. | Gravar na igreja que a sua irmã sugerir, se for, e ir andando e mudando de ângulo, deixando cruzes e detalhes bem evidentes. | Intercalar a Ana andando na igreja com imagens das 3 igrejas (Vaticano, Santiago de Compostela e Basílica de São Tomé). |\n| É que depois da ressurreição de Jesus, os 12 apóstolos sortearam para onde cada um iria... e a Índia caiu para São Tomé, que fundou igrejas e morreu mártir onde hoje fica a cidade de Chennai. | Continua andando e falando no mesmo local. | Deixar ela falando e entender se precisa representar para dar dinamismo. |\n| Hoje, apesar de só 2% da população ser cristã, são quase 30 milhões de pessoas adorando Deus, porque é um país muito grande. | Virar a cabeça e gravar esse mais de perto (ver referência da Marina Guaragna). | Enquadramento mais próximo acompanhando o movimento da cabeça (referência Marina Guaragna). |\n| E o que mais me pegou foi que o país que muita gente condena de longe foi evangelizado justamente pelo santo que se recusou a acreditar nos boatos antes de ver com os próprios olhos. São Tomé, o santo do ver para crer. | Pode continuar falando no mesmo cenário (vai cobrir com fotos em tela cheia). | Aparecem fotos de São Tomé em tela cheia (selecionar fotos que façam sentido com o estilo do vídeo). |\n| Eu atravessei o mundo cheia de preconceito, e precisei vir passar o Natal na Índia para ver para crer. | Gravar na noite de Natal em Udaipur com a família. | Mostrar a Ana em Udaipur no Natal com a família. |\n| E aí, depois de descobrir esse lado da Índia, toparia uma visita? E feliz nataaaaaaaal! | Fechar olhando para a câmera (ou brindando com a família). | Fechamento acompanhando a fala da Ana. |\n\n### Legenda\n\nEles ganham da gente quando o assunto é celebrar o Natal? Quero o veredito de vocês.\n\nEstão gostando de conhecer a Índia de verdade comigo?';
begin
  select id into v_ana_id from public.clients where slug = 'ana-eliza' limit 1;
  if v_ana_id is null then raise exception 'Cliente ana-eliza não encontrado'; end if;

  select id into v_existing_id from public.scripts where client_id = v_ana_id and code = 'R05' limit 1;
  if v_existing_id is not null then
    update public.scripts
    set title = 'Natal: São Tomé e o Natal na Índia',
        category = 'Furar Bolha & Repertório',
        body_text = v_body,
        docs_url = '',
        status = 'aprovado',
        remessa = 'Leva 2',
        global_number = 5,
        sort_order = 5
    where id = v_existing_id;
  else
    insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, remessa, global_number, sort_order)
    values (v_ana_id, 'R05', 'Natal: São Tomé e o Natal na Índia', 'Furar Bolha & Repertório', v_body, '', 'aprovado', '', 'Leva 2', 5, 5);
  end if;

  update public.curations
  set summary = replace(summary, 'Entrega da Lorena: 19/12 (Leva 2)', 'Entrega da Lorena: Leva 2 · já liberado em Roteiros')
  where client_id = v_ana_id and title like 'Roteiro 5%';
end $$;
