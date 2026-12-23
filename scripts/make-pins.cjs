// Renders a 1000x1500 Pinterest image (public/images/pins/<post>.jpg) for each published blog post.
// Run with: npm run pins
// The text comes from each post's `pin:` front matter (style: photo | bold | number).
// Needs Playwright with Chromium available on the machine.
const fs = require('fs');
const os = require('os');
const path = require('path');
const YAML = require('yaml');
const { chromium } = require('playwright');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '..');
const FONTS = path.join(ROOT, 'node_modules/@fontsource');
const BLOG = path.join(ROOT, 'src/content/blog');
const products = fs.readFileSync(path.join(ROOT, 'src/data/products.ts'), 'utf8');
const productImage = (slug) => {
  const i = products.indexOf(`slug: '${slug}',`);
  if (i < 0) return null;
  const m = products.slice(i, products.indexOf('},', i)).match(/image: '([^']+)'/);
  return m ? path.join(ROOT, 'public', m[1]) : null;
};
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const font = (f) => `url(file://${FONTS}/${f})`;
const size = (t, big, mid, small, tiny) => (t.length <= 24 ? big : t.length <= 36 ? mid : t.length <= 48 ? small : tiny);

const base = `
@font-face{font-family:C;font-weight:700;src:${font('cormorant-garamond/files/cormorant-garamond-latin-700-normal.woff2')}}
@font-face{font-family:C;font-weight:600;font-style:italic;src:${font('cormorant-garamond/files/cormorant-garamond-latin-600-italic.woff2')}}
@font-face{font-family:L;font-weight:900;src:${font('lato/files/lato-latin-900-normal.woff2')}}
@font-face{font-family:L;font-weight:700;src:${font('lato/files/lato-latin-700-normal.woff2')}}
*{margin:0;box-sizing:border-box}
body{width:1000px;height:1500px;overflow:hidden;position:relative;font-family:C}
.k{font-family:L;font-weight:900;font-size:26px;letter-spacing:.18em;text-transform:uppercase}
h1{font-weight:700;line-height:.98;letter-spacing:-.01em;text-wrap:balance;font-variant-numeric:lining-nums}
.sub{font-style:italic;font-weight:600;line-height:1.15;text-wrap:balance}
.cta{display:inline-flex;align-items:center;gap:14px;font-family:L;font-weight:900;font-size:28px;letter-spacing:.04em;padding:22px 38px;border-radius:999px}
.cta::after{content:'→';font-size:32px}
.brand{font-family:L;font-weight:700;font-size:21px;letter-spacing:.24em;text-transform:uppercase}
`;

const templates = {
  // Product photo fills the top; bold headline card overlaps the bottom
  photo: (pin, img) => `<style>${base}
body{background:#2c3627}
.ph{position:absolute;inset:0 0 auto 0;height:1000px}
.ph img{width:100%;height:100%;object-fit:cover}
.ph::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(28,34,25,.25),transparent 30%,transparent 55%,rgba(44,54,39,.95))}
.tag{position:absolute;top:0;left:50%;transform:translate(-50%,-50%);white-space:nowrap;background:#8a6f3e;color:#fbf7ef;padding:16px 30px;border-radius:999px;box-shadow:0 8px 20px rgba(0,0,0,.25)}
.card{position:absolute;left:48px;right:48px;bottom:48px;background:#fbf7ef;border-radius:30px;padding:60px 58px 46px;box-shadow:0 30px 70px rgba(0,0,0,.4);text-align:center}
.card h1{color:#2c3627;font-size:${size(pin.title, 112, 100, 90, 80)}px}
.card .sub{color:#8a6f3e;font-size:44px;margin-top:20px}
.row{display:flex;justify-content:space-between;align-items:center;margin-top:40px;padding-top:32px;border-top:2px solid #e3d3b0}
.cta{background:#2c3627;color:#fbf7ef}
.brand{color:#5e6e52}
</style>
<div class="ph">${img ? `<img src="file://${img}">` : ''}</div>
<div class="card">${pin.kicker ? `<div class="tag k">${esc(pin.kicker)}</div>` : ''}<h1>${esc(pin.title)}</h1>${pin.sub ? `<p class="sub">${esc(pin.sub)}</p>` : ''}
<div class="row"><span class="cta">${esc(pin.cta)}</span><span class="brand">Covenant Living</span></div></div>`,

  // Deep green with a big cream headline; the product photo tilts in below
  bold: (pin, img) => `<style>${base}
body{background:radial-gradient(ellipse at 85% 8%,rgba(201,169,106,.35),transparent 55%),radial-gradient(ellipse at 0% 100%,rgba(138,154,123,.35),transparent 55%),#2c3627;color:#fbf7ef;display:flex;flex-direction:column;align-items:center;text-align:center;padding:96px 70px 64px}
.k{color:#c9a96a}
h1{font-size:${size(pin.title, 128, 116, 104, 92)}px;margin-top:26px;color:#fbf7ef}
.sub{font-size:48px;color:#d9c49a;margin-top:22px}
.ph{flex:1;display:flex;align-items:center;justify-content:center;width:100%;min-height:0;padding:40px 0}
.ph img{max-width:720px;max-height:100%;border-radius:22px;transform:rotate(-3deg);box-shadow:0 40px 80px rgba(0,0,0,.55);border:10px solid #fbf7ef}
.cta{background:#fbf7ef;color:#2c3627}
.brand{color:#c9a96a;margin-top:26px}
</style>
<div class="k">${esc(pin.kicker)}</div><h1>${esc(pin.title)}</h1>${pin.sub ? `<p class="sub">${esc(pin.sub)}</p>` : ''}
<div class="ph">${img ? `<img src="file://${img}">` : ''}</div>
<span class="cta">${esc(pin.cta)}</span><div class="brand">Covenant Living</div>`,

  // A giant gold number leads; headline and photo follow
  number: (pin, img) => `<style>${base}
body{background:radial-gradient(ellipse at 50% 0%,rgba(201,169,106,.45),transparent 60%),#f6efe0;color:#2c3627;display:flex;flex-direction:column;align-items:center;text-align:center;padding:70px 70px 60px}
.k{color:#5e6e52;background:#fbf7ef;border:2px solid #d9c49a;padding:14px 26px;border-radius:999px}
.num{font-variant-numeric:lining-nums;font-weight:700;font-size:${pin.number && pin.number.length > 2 ? 330 : 400}px;line-height:.78;color:#a8864c;margin-top:40px;letter-spacing:-.03em}
h1{font-size:${size(pin.title, 96, 88, 80, 72)}px;margin-top:18px}
.sub{font-size:42px;color:#8a6f3e;margin-top:16px}
.ph{flex:1;display:flex;align-items:center;justify-content:center;width:100%;min-height:0;padding:34px 0 30px}
.ph img{max-width:560px;max-height:100%;border-radius:20px;transform:rotate(3deg);box-shadow:0 30px 60px rgba(58,58,50,.35);border:8px solid #fff}
.cta{background:#2c3627;color:#fbf7ef}
.brand{color:#5e6e52;margin-top:22px}
</style>
<div class="k">${esc(pin.kicker)}</div><div class="num">${esc(pin.number)}</div><h1>${esc(pin.title)}</h1>${pin.sub ? `<p class="sub">${esc(pin.sub)}</p>` : ''}
<div class="ph">${img ? `<img src="file://${img}">` : ''}</div>
<span class="cta">${esc(pin.cta)}</span><div class="brand">Covenant Living</div>`,
};

(async () => {
  const only = process.argv[2];
  const outDir = path.join(ROOT, 'public/images/pins');
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1000, height: 1500 } });
  const tmp = path.join(os.tmpdir(), 'covenantliving-pin.html');
  for (const f of fs.readdirSync(BLOG).filter((x) => x.endsWith('.md'))) {
    const slug = f.replace(/\.md$/, '');
    if (only && slug !== only) continue;
    const data = YAML.parse(fs.readFileSync(path.join(BLOG, f), 'utf8').split(/^---$/m)[1]);
    if (data.draft) continue;
    const pin = { style: 'photo', cta: 'Read the post', ...(data.pin || { title: data.title.split(': ')[0], kicker: data.category }) };
    fs.writeFileSync(tmp, `<!doctype html><html><head><meta charset="utf-8"></head><body>${templates[pin.style](pin, productImage(data.product))}</body></html>`);
    await page.goto('file://' + tmp, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    const buf = await page.screenshot();
    await sharp(buf).jpeg({ quality: 86, mozjpeg: true }).toFile(path.join(outDir, `${slug}.jpg`));
    console.log(`${pin.style.padEnd(6)} ${slug}`);
  }
  await browser.close();
})();
