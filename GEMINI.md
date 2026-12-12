# Olhar do Criador · Inteligência de Negócio Zampri (Lorena Severino & Matheus Oliveira)

Este arquivo carrega automaticamente o contexto de negócio, regras visuais, arquitetura técnica e governança para qualquer sócio da Zampri (Lorena ou Matheus) que abrir este repositório no Antigravity.

## 1. Arquitetura Multi-Cliente e Isolamento de Marca

- O projeto atende clientes da **Lorena Severino** (identidade botânica verde e papel editorial: Diandra Santos, Natália Palmero, Ana Eliza) e clientes da **Zampri** (identidade oficial Zampri: Fernanda Lima `@fernandalimapediatria`).
- **Regra inegociável:** nunca alterar o visual botânico das clientes da Lorena. Todo o tema Zampri vive isolado sob `[data-theme="zampri"]` (`src/index.css`) e `src/components/zampri/`.
- **Admin compartilhado:** Lorena (`lorenaseverinocopy@gmail.com`) e Matheus (`matheus.oliver353@gmail.com` / `grupozampri@gmail.com`) operam como Admins completos via `public.admin_users` no Supabase (acesso a todas as clientes, nunca via `user_metadata`).

## 2. Identidade Visual Oficial Zampri (`Proposta de Identidade Visual v2`)

- **Cores:** fundo laranja luminoso oficial (`src/assets/zampri/zampri-bg-orange.jpg`), preto/controle `#000114`, impulso `#F5400A`, atenção `#F59B0A`, grafite `#323232`/`#646464`, branco `#FFFFFF`. **Zero vermelho** (`#C10801`, `red-*`).
- **Tipografia:** `Inter`, logotipo `zampri` em minúsculo forte.
- **Avatar Ciborgue:** figura de corpo inteiro (`src/assets/zampri/zampri-cyborg.png`) fixa na lateral direita do desktop + cabeça do ciborgue (`src/assets/zampri/zampri-cyborg-profile.jpg`) no topo de `Evolução e próximos passos` e no login.
- **Proporção anti-IA:** coluna central compacta (`max-w-[760px]`), grades limpas de 2 colunas e menu lateral enxuto sem itens duplicados.

## 3. Regras Editoriais e de Compliance (Operação Fernanda Lima)

1. **Zero travessões** (`—` e `–`) na interface e nos textos da Fernanda.
2. **Zero palavra "real" / "reais" / "realmente" / "realidade"** em títulos, textos e roteiros da Fernanda (usar `R$` para valores).
3. **Sentence case** em títulos (apenas a primeira letra da primeira palavra em maiúscula, exceto nomes próprios).
4. **Zero hashtags** em legendas, roteiros e stories da Fernanda.
5. **Compliance jurídico estrito:** nunca usar fotos de menores ou clipes de terceiros sem autorização em anúncios ou orgânico (processo da Amanda encerrado por acordo de R$ 500; alerta aberto da Paula Philipson `@amamentaremdobro` no anúncio `1837430660845643`). Nas *Autópsias da indústria*, usar apenas fatos históricos e estudos publicados.
6. **Sigilo interno:** nunca colocar dossiês internos gerados com IA na aba `Nossos links` da cliente. Pontos cegos estratégicos ficam trancados sob `state_key like 'blindspots%'` com RLS exclusivo para `public.admin_users`.
7. **Anúncios e boas-vindas sem risco de bloqueio:** espelhamento de anúncios apenas via **Meta Marketing API oficial** (System User read-only `ads_read` em Edge Function + UTMs dinâmicas `ad_id={{ad.id}}` + webhook Hubla); boas-vindas apenas via **ManyChat oficial** (Follow-to-DM se elegível ou Comment-to-DM / Story-Reply-to-DM + templates humanos).

## 4. Ecossistema Oficial da Fernanda Lima (`@fernandalimapediatria`)

- **Reuniões fixas (BRT):** segundas às 09h e sábados às 08h (`https://meet.google.com/xou-odsi-npi`).
- **WhatsApp:** grupo `Funil` (Comunidade `Fernanda Lima [Conteúdo]`).
- **Plataforma produto:** `https://mamaoca.lovable.app` · Conta Hubla: `mamaocaprodutosdigitais@gmail.com` · VTurb: pasta `My Videos > FERNANDA`.
- **ClickUp:** Entregas `1100730000003578` · Funil de produtos `901820299907` · Banco de assuntos `901818287772`.
- **Google Drive:** VSL editada `1QAuoFifL_1ykfYVXbbcMNm_LhjWcbYUm` · Anúncios Editados Leva 1 `1qL_CSWwlvrzM6PgcvIZSoGR7LSPE9gcD` · Microleads + Leva 2 `1_n8JKo96Z8hvdbcX8gOl-aTgW7pRtFfs` · Aulas Editadas `1_e-dgLo_yajJ625WhGQor7vc-xJoPrrQ` · Depoimentos `13nYxpBAu1Y5ibx59XaM1bNxJRPUBeG-6`.
- **Workflow de publicação:** testar sempre com `npm run build` e publicar no GitHub Pages com `npm run deploy:pages` (nunca subir chaves `service_role`).
