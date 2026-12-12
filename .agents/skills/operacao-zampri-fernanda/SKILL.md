---
name: operacao-zampri-fernanda
description: >-
  Mantém o portal Olhar do Criador da Fernanda Lima (@fernandalimapediatria) atualizado diariamente
  com decisões de reuniões (segundas 09h BRT e sábados 08h BRT nos calendários de Lorena, Zampri e
  Matheus), transcrições no Google Drive, tarefas do ClickUp e mensagens do grupo Funil no WhatsApp
  Web, transformando tudo em passos acionáveis na plataforma Zampri.
---

# Operação Zampri: atualização diária da Fernanda Lima

Use esta skill sempre que precisar sincronizar a operação da **Fernanda Lima (`@fernandalimapediatria`)** no portal `olhar-do-criador` (Edição Zampri), após reuniões ou na rotina matinal diária do Brasil.

## 1. Agenda fixa e fontes de verdade

- **Reuniões fixas (horário de Brasília, `America/Sao_Paulo`):**
  - **Segundas às 09:00 BRT**
  - **Sábados às 08:00 BRT** (`[Fernanda] Produtos digitais` · sala fixa `https://meet.google.com/xou-odsi-npi`)
- **Calendários monitorados:** `lorenaseverinocopy@gmail.com`, `grupozampri@gmail.com` e `matheus.oliver353@gmail.com` (via `gcalendar readonly`).
- **Google Drive (via `gdrive readonly`):**
  - Pasta VSL editada: `1QAuoFifL_1ykfYVXbbcMNm_LhjWcbYUm`
  - Pasta Anúncios Editados Leva 01: `1qL_CSWwlvrzM6PgcvIZSoGR7LSPE9gcD`
  - Pasta Microleads e Leva 02: `1_n8JKo96Z8hvdbcX8gOl-aTgW7pRtFfs`
  - Pasta Aulas Editadas: `1_e-dgLo_yajJ625WhGQor7vc-xJoPrrQ`
  - Copy VSL: `1UymrB9znAWb9X-hPMip9rzBkEdA48YQzuPvLrbrA2u4`
  - Copy Anúncios: `1nP9ehdMuV6zf0GSTEwwIlwHTlm3n_Gzx1789Yvn-IC0`
- **ClickUp:** Space `@fernandalimapediatria` (`901810243144`), Entregas (`1100730000003578`), Funil de produtos (`901820299907`), Banco de assuntos (`901818287772`).
- **WhatsApp Web (somente leitura via subagente `browser`):** grupo `Funil` (Comunidade `Fernanda Lima [Conteúdo]`).

## 2. Procedimento de atualização

1. Checar agenda (`gcalendar`), atas novas no Drive (`gdrive`), ClickUp e mensagens recentes do grupo `Funil` no WhatsApp Web.
2. Converter cada decisão em passo acionável em `src/components/zampri/fernandaData.ts` (`INITIAL_ACTION_STEPS`) com responsável claro (`Matheus`, `Lorena`, `Fernanda`, `Editores`, `Comercial`), prazo e KPI.
3. Respeitar estritamente as regras do projeto em `GEMINI.md` (zero travessões, zero vermelho, zero palavra proibida, zero exposição de dossiês internos de IA, zero impacto nos demais clientes).
4. Validar com `npm run build` e publicar com `npm run deploy:pages`.
