/* Upsert do Roteiro R09 (Taj Mahal · Agra, sem decupagem) + Curadoria */
do $$
declare
  v_ana_id bigint;
  v_existing_id bigint;
  v_body text := E'**Cronograma:** grava 30 e 31/12 (Agra) | edita 30 e 31/12 | posta 31/12\n\n### Hooks para Teste A/B\n\n- **Hook 1:** O Jorge Ben mentiu sobre o Taj Mahal. Não foi só a mais linda história de amor: foi uma história de terror!\n- **Hook 2:** Essas flores no Taj Mahal não são pintadas, os túmulos lá dentro são falsos e o dono disso aqui morreu preso pelo próprio filho.\n- **Hook 3:** Olha o que acontece com o Taj Mahal enquanto eu ando para trás: até o tamanho dele foi feito para te enganar.\n\n### Roteiro\n\nO dono disso aqui ficou preso por 8 anos... pelo próprio filho, gente.\n\nEsse é mais um episódio de Caminho das Índias, minha série te mostrando a Índia de verdade.\n\nE de longe o Taj parece perfeito, né? Só que até o tamanho dele é truque: quando você anda para frente pelo arco, ele parece encolher; quando anda para trás, parece crescer. As letras lá no alto foram esculpidas maiores para enganar o seu olho, e as flores no mármore nem são tinta: são pedras semipreciosas incrustadas à mão. E toda essa obsessão por perfeição teve um preço brutal.\n\nA tal princesa da música, Mumtaz Mahal, morreu aos 38 anos dando à luz o 14º filho dele. O imperador Shah Jahan ficou tão obcecado construindo esse mausoléu que o império entrou numa guerra pelo trono: o terceiro filho, Aurangzeb, matou os próprios irmãos, tomou o poder e trancou o pai por 8 anos ali na torre do Forte de Agra, olhando para o Taj Mahal de longe pela janela sem nunca mais poder pisar aqui.\n\nAh, e se nunca te contaram, os 2 túmulos que tooooodo turista fotografa no andar de cima são falsos, os corpos ficam num porão simples trancado lá embaixo. E quando o pai morreu preso, o filho enfiou o caixão dele de lado para não gastar com outro monumento, quebrando a única simetria do prédio inteiro.\n\nO monumento mais famoso do amor também é uma prova de uma família destruída. Acho que o Jorge Ben preferiu deixar essa parte fora da música... Me siga para descobrir mais da Índia!\n\n### Legenda\n\nTetetetetetetetererere\n\nVocê ainda vai olhar para o Taj Mahal do mesmo jeito?';
begin
  select id into v_ana_id from public.clients where slug = 'ana-eliza' limit 1;
  if v_ana_id is null then raise exception 'Cliente ana-eliza não encontrado'; end if;

  select id into v_existing_id from public.scripts where client_id = v_ana_id and code = 'R09' limit 1;
  if v_existing_id is not null then
    update public.scripts
    set title = 'Taj Mahal',
        category = 'Furar Bolha & Repertório',
        body_text = v_body,
        docs_url = '',
        status = 'aprovado',
        remessa = 'Leva 4',
        global_number = 9,
        sort_order = 9
    where id = v_existing_id;
  else
    insert into public.scripts (client_id, code, title, category, body_text, docs_url, status, client_notes, remessa, global_number, sort_order)
    values (v_ana_id, 'R09', 'Taj Mahal', 'Furar Bolha & Repertório', v_body, '', 'aprovado', '', 'Leva 4', 9, 9);
  end if;

  update public.curations
  set summary = replace(summary, 'Entrega da Lorena: 27/12 (Leva 4)', 'Entrega da Lorena: Leva 4 · já liberado em Roteiros')
  where client_id = v_ana_id and (title like 'Roteiro 9%' or sort_order = 9);
end $$;
