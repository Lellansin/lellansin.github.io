import fs from 'node:fs';
import path from 'node:path';

const TARGET = 'https://lellansin.dev';
const OUT = path.resolve('public');

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

function renderRedirectHtml(destPath, isCatchAll = false) {
  const canonicalUrl = `${TARGET}${destPath}`;
  const jsRedirect = isCatchAll
    ? `const target = '${TARGET}' + window.location.pathname + window.location.search + window.location.hash; window.location.replace(target);`
    : `window.location.replace('${canonicalUrl}' + window.location.search + window.location.hash);`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Moved to ${canonicalUrl}</title>
  <link rel="canonical" href="${canonicalUrl}" />
  <meta http-equiv="refresh" content="0; url=${canonicalUrl}" />
  <script>${jsRedirect}</script>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; display: grid; place-items: center; min-height: 100vh; margin: 0; color: #334155; background: #f8fafc; }
    a { color: #0f766e; }
  </style>
</head>
<body>
  <p>Redirecting to <a href="${canonicalUrl}">${canonicalUrl}</a>…</p>
</body>
</html>
`;
}

const exactRoutes = [
  '/',
  '/archives/',
  '/2025/03/10/AI-is-reshaping-the-front-end-value-chain-a-paradigm-shift-from-code-centric-approaches-to-Agent-oriented-engineering/',
  '/2026/01/27/Why-Cursor-Rules-Failed-and-Claude-Skill-Succeeded/',
];

for (const route of exactRoutes) {
  const dir = path.join(OUT, route.replace(/^\/|\/$/g, ''));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), renderRedirectHtml(route, false), 'utf8');
}

// Catch-all 404.html redirects any remaining path cleanly to lellansin.dev
fs.writeFileSync(path.join(OUT, '404.html'), renderRedirectHtml('/', true), 'utf8');

// Preserve Search Console verification & favicon
for (const file of ['googleae6aba06344b4559.html', 'favicon.ico']) {
  const src = path.join('source', file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(OUT, file));
  }
}

console.log(`Built redirect site in ${OUT} for ${exactRoutes.length} exact routes + catch-all 404.`);
