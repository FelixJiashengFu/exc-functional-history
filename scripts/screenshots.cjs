// Reproducible captures of the offline build. Optional FFMPEG enables the GIFs.
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const start = pathToFileURL(path.resolve('index.html')).href;
const name = (stem, lang, ext = 'png') => 'docs/' + stem + (lang === 'zh' ? '.zh' : '') + '.' + ext;
// Make captures reproducible regardless of this machine's accessibility settings.
async function glass(page, motion = 'reduce') {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setEmulatedMedia', {
    features: [
      { name: 'prefers-reduced-transparency', value: 'no-preference' },
      { name: 'prefers-reduced-motion', value: motion },
    ],
  });
}
async function ready(page, lang) {
  await page.locator('html[lang^="' + lang + '"] #node-title').waitFor();
  await page.evaluate(() => document.fonts.ready);
}
async function record(page, lang) {
  const out = '.build/gif-' + lang;
  await fs.mkdir(out, { recursive: true });
  const box = await page.locator('.desk').boundingBox();
  const clip = { x: box.x - 12, y: box.y, width: box.width + 24, height: 490 };
  let frame = 0;
  async function sequence(ms) {
    const begin = Date.now();
    do {
      const buffer = await page.screenshot({ clip });
      const next = frame + Math.max(1, Math.round((Date.now() - begin) / 85) - (frame - offset));
      while (frame < next) await fs.writeFile(out + '/' + frame++ + '.png', buffer);
    } while (Date.now() - begin < ms);
  }
  let offset = 0;
  for (const sel of ['', '.tab[data-route="3"]', '.tab[data-route="5"]', '.tab[data-route="0"]']) {
    if (sel) await page.click(sel);
    offset = frame;
    await sequence(sel ? 1440 : 790);
  }
  execFileSync(process.env.FFMPEG, [
    '-loglevel',
    'error',
    '-framerate',
    '12',
    '-i',
    out + '/%d.png',
    '-frames:v',
    String(frame),
    '-filter_complex',
    'scale=944:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle',
    '-loop',
    '0',
    '-y',
    name('dial', lang, 'gif'),
  ]);
  console.log('GIF', lang, frame);
}
async function montage(browser, stem, columns, w, h, queries, scale) {
  const page = await browser.newPage({
    viewport: { width: columns * (w + 12) + 12, height: Math.ceil(queries.length / columns) * (h + 12) + 12 },
    deviceScaleFactor: scale,
  });
  await glass(page);
  const doc =
    '<!doctype html><style>body{margin:12px;display:grid;grid-template-columns:repeat(' +
    columns +
    ',1fr);gap:12px;background:#d3ebff}iframe{border:none}</style>' +
    queries
      .map((q) => '<iframe src="' + start + '?' + q + '" width="' + w + '" height="' + h + '"></iframe>')
      .join('');
  const p = path.resolve('.build/' + stem + '.html');
  await fs.writeFile(p, doc);
  await page.goto(pathToFileURL(p).href, { waitUntil: 'networkidle' });
  for (const f of page.frames().slice(1)) await f.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'docs/' + stem + '.png' });
  await page.close();
}
(async () => {
  const browser = await chromium.launch();
  try {
    for (const lang of ['en', 'zh']) {
      const page = await browser.newPage({
        viewport: { width: 1344, height: 1040 },
        locale: lang,
        reducedMotion: 'reduce',
      });
      await glass(page);
      await page.goto(start + '?lang=' + lang + '#pbe');
      await ready(page, lang);
      await page.screenshot({ path: name('hero', lang) });
      await page.goto(start + '?lang=' + lang + '#hydrogen');
      await ready(page, lang);
      await page.locator('#card .deriv').screenshot({ path: name('derivation', lang) });
      await page.goto(start + '?lang=' + lang + '#routes');
      await ready(page, lang);
      await page.locator('.rcards').screenshot({ path: name('routes', lang) });
      await page.setViewportSize({ width: 1392, height: 1030 });
      await page.goto(start + '?lang=' + lang + '&view=lab&lab=enhance#pbe');
      await page.locator('html[lang^="' + lang + '"] #chart svg').waitFor();
      await page.click('[data-choice="1"]');
      await page.hover('#workspace h1');
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: name('lab', lang), fullPage: true });
      await page.goto(start + '?lang=' + lang + '&view=compare&pair=pbe0,hse#hse');
      await page
        .locator('html[lang^="' + lang + '"] .pick')
        .first()
        .waitFor();
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: name('compare', lang), fullPage: true });
      await page.goto(start + '?lang=' + lang + '&theme=dark#ml-dm21');
      await ready(page, lang);
      await page.screenshot({ path: name('dark', lang) });
      if (process.env.FFMPEG) {
        await page.setViewportSize({ width: 1320, height: 950 });
        await glass(page, 'no-preference');
        await page.goto(start + '?lang=' + lang + '#setup');
        await ready(page, lang);
        await record(page, lang);
      }
      await page.close();
      console.log('captured', lang);
    }
    await montage(
      browser,
      'languages',
      3,
      1240,
      414,
      ['zh', 'en', 'de', 'ja', 'ru', 'fr'].map((l) => 'lang=' + l + '#pbe'),
      0.55
    );
    await montage(
      browser,
      'mobile',
      2,
      390,
      844,
      ['lang=zh#pbe', 'lang=en&theme=dark&view=lab&lab=enhance#pbe'],
      1
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
