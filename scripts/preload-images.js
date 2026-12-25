// Runs after `expo export --platform web` (npm run export:web).
// The first picture on screen is only known once the app's code runs, so on a slow phone it starts late.
// This adds <link rel="preload"> for it to dist/index.html, so it downloads alongside the code.
// It also completes the link-preview picture address when WEB_URL (e.g. https://example.com) is set.
const fs = require('fs');
const path = require('path');

const dist = path.join(__dirname, '..', 'dist');
const FIRST = ['pet_wave', 'pet_idle'];

const files = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else files.push(p);
  }
};
walk(path.join(dist, 'assets'));

const tags = FIRST.map((name) => {
  const f = files.find((p) => new RegExp(`^${name}\\..*webp$`).test(path.basename(p)));
  if (!f) throw new Error(`preload-images: ${name} not found in dist/assets`);
  const href = '/' + path.relative(dist, f).split(path.sep).map(encodeURIComponent).join('/');
  return `<link rel="preload" as="image" type="image/webp" href="${href}" />`;
});

const html = path.join(dist, 'index.html');
let src = fs.readFileSync(html, 'utf8');
if (!src.includes('rel="preload" as="image"')) src = src.replace('</head>', `    ${tags.join('\n    ')}\n  </head>`);
const site = (process.env.WEB_URL || '').replace(/\/$/, '');
if (site) src = src.replace('content="/og.jpg"', `content="${site}/og.jpg"`);
fs.writeFileSync(html, src);
console.log(`preload-images: ${FIRST.join(', ')}${site ? ` · preview ${site}/og.jpg` : ''}`);
