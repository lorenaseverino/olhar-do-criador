-- ============================================================================
-- Olhar do Criador: Remove marco "Embarque" do dia 23 no welcome_note da Ana Eliza
-- ============================================================================

update public.clients
set welcome_note = E'Bem-vinda ao seu espaço criativo do projeto **Conteúdo das Índias**!\n\nAqui ficam reunidos o nosso kickoff, a curadoria das histórias da sua rota, os seus Roteiros (com links do Google Docs) e as referências do projeto.\n\nPróximos marcos combinados:\n• 04/12 | Pontapé e envio do Kickoff\n• 07/12 | Retorno do Kickoff preenchido\n• 14/12 (22h BR) | Call de Plano de Ação com curadoria e teses\n• Levas 1 a 4 | 11 roteiros entregues progressivamente para a rota em Doha e na Índia'
where slug = 'ana-eliza';
