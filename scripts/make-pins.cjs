// Renders a 1000x1500 Pinterest image (public/images/pins/<post>.jpg) for each published blog post.
// Run with: npm run pins   (then add pinImage: "/images/pins/<post>.jpg" to the post's front matter)
// Needs Playwright with Chromium available on the machine.
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const FONTS = path.join(ROOT, 'node_modules/@fontsource');
const { chromium } = require('playwright');
const sharp = require(path.join(ROOT, 'node_modules/sharp'));
const blog = path.join(ROOT, 'src/content/blog');
const products = fs.readFileSync(path.join(ROOT, 'src/data/products.ts'), 'utf8');
const productImage = (slug) => {
  const i = products.indexOf(`slug: '${slug}',`);
  if (i < 0) return null;
  const m = products.slice(i, products.indexOf('},', i)).match(/image: '([^']+)'/);
  return m ? m[1] : null;
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
(async () => {
  const outDir = path.join(ROOT, 'public/images/pins');
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  for (const f of fs.readdirSync(blog).filter((x) => x.endsWith('.md'))) {
    const src = fs.readFileSync(path.join(blog, f), 'utf8');
    const fm = src.split('---')[1];
    const get = (k) => (fm.match(new RegExp(`^${k}: "?([^"\\n]*)"?`, 'm')) || [])[1];
    if (get('draft') === 'true') continue;
    const slug = f.replace(/\.md$/, '');
    const img = productImage(get('product'));
    let title = get('title');
    let sub = '';
    const c = title.indexOf(': ');
    if (c > 0) { sub = title.slice(c + 2); title = title.slice(0, c); }
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:C;src:url(file://${FONTS}/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2)}
@font-face{font-family:C;font-style:italic;src:url(file://${FONTS}/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2)}
@font-face{font-family:L;font-weight:700;src:url(file://${FONTS}/lato/files/lato-latin-700-normal.woff2)}
*{margin:0;box-sizing:border-box}
body{width:1000px;height:1500px;background:#fbf7ef;font-family:C;color:#3a3a32;display:flex;flex-direction:column;overflow:hidden}
.ph{height:860px;margin:44px 44px 0;border-radius:22px;overflow:hidden;box-shadow:0 18px 40px rgba(58,58,50,.18);background:#f3ecdd}
.ph img{width:100%;height:100%;object-fit:cover}
.copy{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:0 70px}
.e{font-family:L;font-weight:700;letter-spacing:.2em;font-size:22px;color:#5e6e52;text-transform:uppercase}
h1{font-size:${title.length > 38 ? 70 : 82}px;line-height:1.02;font-weight:600;margin:18px 0 0;text-wrap:balance}
p{font-size:38px;font-style:italic;color:#8a6f3e;margin-top:16px;line-height:1.15;text-wrap:balance}
.u{font-family:L;font-weight:700;font-size:22px;letter-spacing:.08em;color:#fbf7ef;background:#2c3627;height:76px;display:flex;align-items:center;justify-content:center}
</style></head><body>
<div class="ph">${img ? `<img src="file://${path.join(ROOT, 'public', img)}">` : ''}</div>
<div class="copy"><div class="e">${esc(get('category'))}</div><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</div>
<div class="u">COVENANTLIVINGCO.COM</div></body></html>`;
    const tmp = path.join(os.tmpdir(), 'covenantliving-pin.html');
    fs.writeFileSync(tmp, html);
    await p.goto('file://' + tmp, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(150);
    const buf = await p.screenshot();
    await sharp(buf).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(outDir, `${slug}.jpg`));
    console.log(slug);
  }
  await b.close();
})();
