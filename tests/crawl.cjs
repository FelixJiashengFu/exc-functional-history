const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');
const base = process.env.BASE || pathToFileURL(path.resolve(__dirname, '../index.html')).href;
const langs = ['zh', 'en', 'de', 'ja', 'ru', 'fr'];

async function walk(browser, lang, width) {
  const page = await browser.newPage({
    viewport: { width, height: 880 },
    reducedMotion: 'reduce',
    locale: lang,
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) errors.push(m.text().slice(0, 150));
  });
  page.on('requestfailed', (r) => errors.push(r.url()));
  try {
    await page.goto(base + '?lang=' + lang + '#setup');
    await page.waitForFunction(
      (l) => document.documentElement.lang.startsWith(l) && document.querySelector('#node-title'),
      lang
    );
    await page.evaluate(() => document.fonts.ready);
    const count = await page.locator('.nd').count();
    const seen = new Set();
    let maths = 0,
      derivations = 0;
    for (let i = 0; i < count; i++) {
      const data = await page.evaluate(() => {
        const card = document.querySelector('#card');
        const problems = [];
        const width = document.documentElement.clientWidth;
        if (card.getBoundingClientRect().right > width + 0.5 || document.documentElement.scrollWidth > width)
          problems.push('overflow ' + document.documentElement.scrollWidth);
        if (card.querySelector('.katex-error') || /\$|\[\[\d+\]\]/.test(card.innerText))
          problems.push('math placeholder');
        const expected = window.EXC[window.Atlas.lang].sections[card.dataset.id];
        const display = (expected.html.match(/\$\$/g) || []).length / 2;
        if (display !== card.querySelectorAll('.katex-display').length) problems.push('display count');
        if (!card.querySelector('h2')?.textContent.trim()) problems.push('heading');
        if (document.querySelector('.nd[aria-current=step]').dataset.go !== card.dataset.id)
          problems.push('dial state');
        for (const el of document.querySelectorAll(
          '#card .equation, #card .body-copy, #card .thm, #card .steps, #card .src, #card .quick'
        )) {
          if (!el.closest('.tbl') && el.getBoundingClientRect().right > width + 1)
            problems.push(el.className + ' outside');
        }
        return {
          id: card.dataset.id,
          maths: card.querySelectorAll('.katex').length,
          steps: card.querySelectorAll('details').length,
          problems,
        };
      });
      seen.add(data.id);
      maths += data.maths;
      derivations += data.steps;
      if (data.problems.length) errors.push(data.id + ': ' + data.problems.join(','));
      await page.keyboard.press('ArrowRight');
    }
    assert.equal(count, 56);
    assert.equal(seen.size, count);
    assert.equal(derivations, 42);
    assert.equal(await page.locator('#card').getAttribute('data-id'), 'setup');
    console.log(
      lang,
      width,
      seen.size,
      'sections',
      derivations,
      'derivations',
      maths,
      'rendered formula instances',
      errors.length,
      'errors'
    );
    return errors.map((e) => lang + ' ' + width + ' ' + e);
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  try {
    for (const width of [320, 1440]) {
      for (let i = 0; i < langs.length; i += 2) {
        const reports = await Promise.all(langs.slice(i, i + 2).map((lang) => walk(browser, lang, width)));
        errors.push(...reports.flat());
      }
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
