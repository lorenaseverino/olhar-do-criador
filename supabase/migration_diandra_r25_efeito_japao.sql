-- Inserção do Roteiro R25 ([R6 - #1] Efeito Japão · Formato Substack) para aprovação da Diandra no Olhar do Criador
do $$
declare
  v_diandra_id bigint;
  v_next_order integer;
begin
  select id into v_diandra_id
  from public.clients
  where slug = 'diandra-santos'
  limit 1;

  if v_diandra_id is null then
    raise exception 'Cliente diandra-santos não encontrado em public.clients';
  end if;

  select coalesce(max(sort_order), 0) + 1 into v_next_order
  from public.scripts
  where client_id = v_diandra_id;

  if not exists (
    select 1 from public.scripts
    where client_id = v_diandra_id
      and docs_tab_id = 't.gvc3zpcgy385'
  ) then
    insert into public.scripts (
      client_id,
      code,
      title,
      category,
      body_text,
      docs_url,
      status,
      client_notes,
      docs_tab_id,
      remessa,
      global_number,
      sort_order
    ) values (
      v_diandra_id,
      $c$R25$c$,
      $t$[R6 - #1] Efeito Japão na marca pessoal (Formato Substack)$t$,
      $cat$Reels · Decifra$cat$,
      $body$# [R6 - #1] Efeito Japão · R25

**Instruções especialista**
Formato Substack, então gravar em ambiente aconchegante com luz quente, quase informal. Deixar espaço acima da cabeça para que o print entre, bem como outros inserts.

**Instruções editor**
Estética: Formato Substack (referência https://www.instagram.com/p/DdUFr5RKs15/). A ideia desse formato é brincar com colagens, então todas as mídias selecionadas para composição devem somar o que está sendo dito no vídeo, sempre numa estética fina, Pinterest, sem banco de imagens, com base no novo posicionamento da Di. Pedir para a Jaque caso não tenha acesso ao documento.

Colagens (3+ imagens por vez): construir a narrativa visual na metade inferior / centro-baixo da tela entrando blocos de imagens em colagem por vez, acompanhando cada virada e pensamento do texto. Nos prints do artigo, usar grifo/marcação à mão em vermelho nas frases-chave, o vermelho entra como destaque.

Artigo de referência (print): https://medium.com/@SumireSuuSato/why-i-left-japan-the-hidden-emotional-cost-of-living-in-a-society-that-looks-perfect-fc8c143d97cb

**Roteiro**
A sua conta no Instagram pode estar sofrendo do Efeito Japão, e você nem percebeu.

Uma psicóloga japonesa que morou mais de trinta anos no país publicou esse texto aqui que viralizou e, sem querer, deu nome a um padrão de vícios que pode estar travando o Instagram de muita gente boa hoje.

Para quem visita o Japão como turista, tudo parece perfeito, as ruas são limpas, os trens chegam sempre no horário, a educação? Extrema.

Mas ela conta que, quando se mudou para a Europa, ficou chocada vendo mulheres mais velhas andando na rua com roupas coloridas, sem vergonha de chamar atenção.

Eles têm até nome para esse peso que carregam em sociedade: honne é o que você pensa de verdade, enquanto tatemae é a fachada que você entrega para a sociedade. Todo mundo pode estar sorrindo e sendo simpático com você, mas ninguém se sente visto de verdade...

No Japão, ela ouvia que era difícil, emotiva demais, até louca. Quando foi morar fora, a mesma personalidade passou a ser elogiada como inteligente, calorosa e autêntica.

É esse o Efeito Japão numa marca pessoal.

Profissionais brilhantes medindo cada palavra para parecer corretos, educados e aprovados pelos colegas, tentando seguir a próxima trend, o próximo formato... Quem passa de visita até elogia, mas elogios não pagam boletos.

Fique consciente em relação a esses 6 vícios que moram atrás dessa fachada: vício em aprender, ficar consumindo sem aplicar, vício em resultados rápidos que faz você desistir do processo, vício em validação, facilidade, vício em comparação e em novas soluções, ficar pulando de fórmula em fórmula.

Você está construindo perfil para passar no boletim da sua área? Ou para ser escolhida por quem paga pelo seu valor? Se quer aprender a transformar marca pessoal em negócio aprendendo todo dia, já sabe, né? Segue a Di!

**Legenda**
Será que a sua conta aqui no Instagram não está sofrendo disso?$body$,
      $url$https://docs.google.com/document/d/1TAJR5NUMxnKVVEjVYqCdb7zpPuA4T07CGETwFOQleVA/edit?tab=t.gvc3zpcgy385$url$,
      'aprovacao',
      '',
      't.gvc3zpcgy385',
      'R6',
      25,
      v_next_order
    );
  end if;
end $$;
