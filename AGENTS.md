# Regras Obrigatórias de Deploy: Olhar do Criador

1. **NUNCA faça push manual parcial para a branch `gh-pages`** (por exemplo, copiando um arquivo HTML isolado para `gh-pages` sem refazer o build completo): isso dessincroniza `index.html` com os hashes da pasta `assets/` e derruba o site inteiro com tela branca (HTTP 404 no JS).
2. **Arquivos HTML estáticos de clientes** (como `andreine-kit-organico.html`, `mapa-mental-r2-1.html`, `kit-prints-r2-3.html`) devem sempre ficar dentro de `public/` na branch `main`.
3. **SEMPRE publique usando exclusivamente:**
   ```bash
   npm run deploy:pages
   ```
   Esse comando apaga `dist`, compila com `GITHUB_PAGES=true`, garante `.nojekyll`, executa `scripts/verify-dist.mjs` (bloqueando o deploy se algum JS/CSS do `index.html` não existir em `dist/assets/`) e só então publica `gh-pages`.
4. **Verificação obrigatória pós-deploy:** após o build do GitHub Pages terminar (`status: built`), valide com `curl` que `https://lorenaseverino.github.io/olhar-do-criador/` e os arquivos `assets/index-*.js` e `assets/index-*.css` listados no HTML ao vivo retornam **HTTP 200**.
