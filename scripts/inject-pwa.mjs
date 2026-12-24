import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const publicDir = path.resolve(process.cwd(), 'public');
const indexPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexPath)) {
  console.error(`dist/index.html not found at ${indexPath}`);
  process.exit(1);
}

// Copy public PWA assets (manifest.json + icons) into dist/
if (fs.existsSync(publicDir)) {
  for (const entry of fs.readdirSync(publicDir)) {
    const src = path.join(publicDir, entry);
    const dst = path.join(distDir, entry);
    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, dst);
    }
  }
}

// Ensure GitHub Pages does not ignore _expo/ via Jekyll
fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf8');

let html = fs.readFileSync(indexPath, 'utf8');

// Convert root-relative Expo paths to relative ./ paths so both subpath (GitHub Pages) & root hosting work
html = html
  .replace(/href="\/favicon\.ico"/g, 'href="./favicon.ico"')
  .replace(/src="\/_expo\//g, 'src="./_expo/')
  .replace(/href="\/_expo\//g, 'href="./_expo/')
  .replace(/href="\/assets\//g, 'href="./assets/')
  .replace(/src="\/assets\//g, 'src="./assets/');

// Rewrite font/asset paths inside the exported web JS bundle from "/assets/" to "./assets/"
const jsDir = path.join(distDir, '_expo', 'static', 'js', 'web');
if (fs.existsSync(jsDir)) {
  for (const f of fs.readdirSync(jsDir)) {
    if (!f.endsWith('.js')) continue;
    const fp = path.join(jsDir, f);
    const raw = fs.readFileSync(fp, 'utf8');
    const patched = raw
      .replaceAll('"/assets/', '"./assets/')
      .replaceAll("'\/assets/", "'./assets/");
    if (patched !== raw) {
      fs.writeFileSync(fp, patched, 'utf8');
      console.log(`[PWA] Patched relative asset paths in ${f}`);
    }
  }
}

// Ensure iOS standalone viewport with viewport-fit=cover
const pwaViewport =
  '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />';
if (/<meta\s+name="viewport"[^>]*>/i.test(html)) {
  html = html.replace(/<meta\s+name="viewport"[^>]*>/i, pwaViewport);
} else {
  html = html.replace('</head>', `  ${pwaViewport}\n</head>`);
}

if (/<title>.*<\/title>/i.test(html)) {
  html = html.replace(/<title>.*<\/title>/i, '<title>Neon Snake</title>');
} else {
  html = html.replace('</head>', '  <title>Neon Snake</title>\n</head>');
}

const pwaHeadBlock = `
  <!-- iOS & Web PWA Configuration -->
  <link rel="manifest" href="./manifest.json" />
  <meta name="theme-color" content="#05070B" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="Neon Snake" />
  <link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png" />
  <style id="neon-snake-pwa-lock">
    html, body, #root {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      background-color: #05070B;
      overscroll-behavior: none;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      -webkit-tap-highlight-color: transparent;
      overflow: hidden;
    }
  </style>
`;

if (!html.includes('id="neon-snake-pwa-lock"')) {
  html = html.replace('</head>', `${pwaHeadBlock}</head>`);
}

fs.writeFileSync(indexPath, html, 'utf8');
console.log('[PWA] Injected relative iOS PWA meta tags, .nojekyll, manifest, icons, and touch-lock CSS');
