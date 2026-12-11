import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const indexPath = path.join(distDir, 'index.html');
const nojekyllPath = path.join(distDir, '.nojekyll');

if (!fs.existsSync(indexPath)) {
  console.error('DEPLOY BLOCKED: dist/index.html not found.');
  process.exit(1);
}

if (!fs.existsSync(nojekyllPath)) {
  console.error('DEPLOY BLOCKED: dist/.nojekyll not found.');
  process.exit(1);
}

const html = fs.readFileSync(indexPath, 'utf8');
const refs = [...html.matchAll(/(?:src|href)="(\/olhar-do-criador\/assets\/[^"]+)"/g)].map(
  (m) => m[1]
);

if (refs.length < 2) {
  console.error(
    'DEPLOY BLOCKED: dist/index.html does not reference /olhar-do-criador/assets/ JS and CSS (did you forget GITHUB_PAGES=true?).'
  );
  process.exit(1);
}

for (const ref of refs) {
  const rel = ref.replace(/^\/olhar-do-criador\//, '');
  const full = path.join(distDir, rel);
  if (!fs.existsSync(full)) {
    console.error(`DEPLOY BLOCKED: Referenced asset missing in dist: ${rel}`);
    process.exit(1);
  }
}

console.log(`VERIFY_DIST_OK: ${refs.length} assets matched in dist/index.html -> ${refs.join(', ')}`);
