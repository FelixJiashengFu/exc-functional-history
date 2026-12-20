const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs/promises');
const engine = process.env.BROWSER || 'chromium';
const playwright = require('playwright');
const serve = require('./server.cjs');

async function audit(page, label) {
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const problems = await page.evaluate(async () => {
    const { violations } = await window.axe.run(document);
    return violations.map((v) => [v.id, v.nodes.slice(0, 3).map((n) => n.target.join(','))]);
  });
  assert.deepEqual(problems, [], label + ': ' + JSON.stringify(problems));
}
const widthOK = async (page) => {
  const metric = await page.evaluate(() => [
    document.documentElement.clientWidth,
    document.documentElement.scrollWidth,
  ]);
  assert.equal(metric[0], metric[1], page.url() + ' ' + metric.join(' -> '));
};
const language = async (page, lang) => {
  await page.selectOption('#langs', lang);
  await page.waitForFunction((code) => document.documentElement.lang.startsWith(code), lang);
};
const topic = async (page, id) => {
  await page.locator('#card[data-id="' + id + '"] #node-title').waitFor({ state: 'visible' });
  assert.ok(page.url().endsWith('#' + id), page.url());
};
async function download(page, selector) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.click(selector)]);
  return fs.readFile(await file.path(), 'utf8');
}
async function run() {
  const { server, url, origin } = await serve();
  const browser = await playwright[engine].launch();
  console.log(engine, browser.version());
  const errors = [],
    advisory = new Set();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
    reducedMotion: 'reduce',
    colorScheme: 'light',
  });
  context.setDefaultTimeout(12000);
  context.setDefaultNavigationTimeout(45000);
  context.on('page', (page) => {
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('requestfailed', (r) => errors.push(r.url()));
    page.on('console', (m) => {
      if (!['error', 'warning'].includes(m.type())) return;
      // Retain KaTeX's accessible MathML. Firefox also reports this upstream
      // deprecation for the invisible accessibility tree, even with HTML output.
      if (
        engine === 'firefox' &&
        m.type() === 'warning' &&
        /mathvariant='(bold|script)'[^.]*on MathML elements is deprecated/.test(m.text())
      ) {
        advisory.add('KaTeX MathML mathvariant deprecation (Firefox)');
      } else errors.push(m.text().slice(0, 180));
    });
    page.on('request', (r) => {
      if (!r.url().startsWith(origin + '/') && !r.url().startsWith('file:'))
        errors.push('external ' + r.url());
    });
  });
  try {
    const page = await context.newPage();
    await page.goto(url + '?lang=zh#pbe');
    await topic(page, 'pbe');
    await audit(page, 'Chinese reader');
    await page.click('#toggle-steps');
    assert.equal(await page.locator('.deriv[open]').count(), 0);
    await language(page, 'en');
    await topic(page, 'pbe');
    assert.equal(await page.locator('.deriv[open]').count(), 0);
    await page.reload();
    await page.waitForSelector('html[lang=en] #card[data-id=pbe]');
    await page.click('#contents');
    await page.click('.toc [data-go=hse]');
    await topic(page, 'hse');
    await page.goBack();
    await topic(page, 'pbe');
    await page.goForward();
    await topic(page, 'hse');
    await page.click('#bookmark');
    await page.click('#done');
    await page.reload();
    await page.waitForSelector('html[lang=en] #bookmark[aria-pressed=true]');
    assert.equal(await page.getAttribute('#done', 'aria-pressed'), 'true');
    await page.click('#focus');
    assert.equal(await page.locator('#stage').isVisible(), false);
    await page.keyboard.press('Escape');
    await page.click('.eq-open');
    await page.locator('#viewer pre').waitFor();
    await page.click('[data-zoom="1"]');
    assert.ok((await page.textContent('#viewer pre')).includes('erfc'));
    await page.keyboard.press('Escape');
    await page.keyboard.press('ArrowRight');
    await topic(page, 'vdw');
    await page.keyboard.press('ArrowLeft');
    await topic(page, 'hse');
    await page.click('#top');
    const dial = await page.locator('#instrument').boundingBox();
    await page.mouse.move(dial.x + dial.width / 2, dial.y + 60);
    await page.mouse.down();
    await page.mouse.move(dial.x + dial.width / 2 - 130, dial.y + 60, { steps: 8 });
    await page.mouse.up();
    await topic(page, 'vdw');
    await page.click('.tab[data-route="5"]');
    await topic(page, 'ml-why');
    await page.click('[data-orbital="3d"]');
    assert.equal(await page.getAttribute('[data-orbital="3d"]', 'aria-pressed'), 'true');
    console.log('Reader, dial, history, formula inspector, focus, preferences and language OK');

    await page.keyboard.press('/');
    assert.equal(await page.locator('#query:focus').count(), 1);
    await page.click('[data-subset="saved"]');
    assert.equal(await page.locator('#results li.result').count(), 1);
    await page.click('[data-clear]');
    await page.fill('#query', '10.1103/PhysRevLett.77.3865');
    assert.equal(await page.locator('#results li.result').count(), 1);
    await page.keyboard.press('Enter');
    await topic(page, 'pbe');
    await page.goBack();
    assert.equal(await page.inputValue('#query'), '10.1103/PhysRevLett.77.3865');
    await page.fill('#query', 'PBE');
    for (const total of [2, 1]) {
      await page.click('[data-bookmark=pbe]');
      assert.equal(await page.innerText('#reading-state [data-filter=saved] span:last-child'), String(total));
    }
    assert.ok((await page.locator('#results mark').count()) > 0);
    const href = await page.locator('#results a').first().getAttribute('href');
    assert.ok(href.endsWith('#pbe') && !href.includes('view=index'));
    await page.fill('#query', 'r2scan');
    assert.equal(await page.locator('.result a').first().getAttribute('data-go'), 'r2scan');
    await page.fill('#query', '<x-no-match> __');
    await page.waitForSelector('.empty');
    await page.click('.empty [data-clear]');
    await page.selectOption('#sort', 'year');
    assert.equal(await page.locator('.result a').first().getAttribute('data-go'), 'tf');
    await page.selectOption('#route-filter', '3');
    assert.equal(await page.locator('.result').count(), 15);
    await page.click('[data-view=library]');
    const bib = await download(page, '#export');
    assert.equal((bib.match(/@(?:article|misc)\{/g) || []).length, 123);
    await page.fill('#query', '2409.08632');
    assert.equal(await page.locator('.reference').count(), 1);
    const one = await download(page, '#export');
    assert.equal((one.match(/@misc\{/g) || []).length, 1);
    assert.ok(one.includes('Nenna'));
    await page.click('.cited [data-go=convexity]');
    await topic(page, 'convexity');
    console.log('Search, filters, exact DOI, arXiv, links and BibTeX OK');

    await page.click('#card [data-lab=charge]');
    await page.locator('#parameter').focus();
    await page.keyboard.press('Home');
    assert.equal(await page.locator('#numbers dd').last().innerText(), '0.0000');
    await page.keyboard.press('End');
    assert.equal(await page.locator('#numbers dd').last().innerText(), '0.6000');
    await page.reload();
    assert.equal(await page.inputValue('#parameter'), '0.6');
    await page.click('#reset');
    assert.equal(await page.inputValue('#parameter'), '0.28');
    const keys = { enhance: 1, atom: 0, spin: 2, mixing: 1, range: 2, charge: 2, vqe: 0, krr: 1 };
    for (const item of await page.locator('.lab-tabs button').all()) {
      await item.click();
      assert.ok(!(await page.innerHTML('#chart')).includes('NaN'));
      const correct = keys[await item.getAttribute('data-lab')];
      await page.click('[data-choice="' + ((correct + 1) % 3) + '"]');
      assert.equal(await page.locator('.choices .wrong').count(), 1);
      await page.click('[data-choice="' + correct + '"]');
      assert.equal(await page.locator('.choices .right').count(), 1);
      assert.ok((await page.textContent('.practice p')).length > 10);
      const csv = await download(page, '#csv');
      assert.equal(csv.trim().split(/\r?\n/).length, 242);
    }
    await page.click('[data-lab=enhance]');
    await page.locator('#chart').scrollIntoViewIfNeeded();
    const box = await page.locator('#chart').boundingBox();
    await page.mouse.click(box.x + 46 + (box.width - 68) * 0.5, box.y + 100);
    assert.ok(Math.abs(Number(await page.inputValue('#parameter')) - 3) < 0.02);
    await page.click('[data-view=compare]');
    await page.click('[data-pair="pbe0,hse"]');
    assert.match(await page.innerText('.comparison'), /25% SR/);
    await page.click('#swap');
    assert.equal(await page.inputValue('[data-side="0"]'), 'hse');
    await page.selectOption('[data-side="0"]', 'pbe0');
    assert.equal(await page.inputValue('[data-side="1"]'), 'hse');
    await page.click('.comparison [data-lab=range]');
    assert.equal(await page.inputValue('#parameter'), '0.11');
    console.log('Lab sliders, all eight CSV exports and comparison swaps OK');

    for (const [i, lang] of ['zh', 'en', 'de', 'ja', 'ru', 'fr'].entries()) {
      await language(page, lang);
      for (const w of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width: w, height: 860 });
        for (const v of ['reader', 'index', 'compare', 'lab', 'library']) {
          if (w <= 980) await page.click('#menu');
          await page.click('#views [data-view=' + v + ']');
          assert.equal(await page.locator('#drawer').isVisible(), false);
          await widthOK(page);
          if (((i === 0 && w === 390) || (i === 1 && w === 1440)) && v !== 'library')
            await audit(page, lang + ' ' + w + ' ' + v);
        }
      }
    }
    await page.goto(url + '?lang=de&theme=dark#ml-dm21');
    await page.waitForSelector('html[lang=de][data-theme=dark] #card[data-id=ml-dm21]');
    await page.evaluate(() => document.fonts.ready);
    const focusable = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('#card .katex-display')].every(
          (el) => !el.clientWidth || el.scrollWidth <= el.clientWidth || el.tabIndex === 0
        )
      );
    assert.ok(await focusable(), 'Every scrollable equation is in the keyboard sequence');
    await audit(page, 'German dark reader');
    await page.setViewportSize({ width: 375, height: 780 });
    await page.locator('#card .katex-display[tabindex="0"]').first().waitFor();
    assert.ok(await focusable(), 'Keyboard access is preserved on resize');
    await page.setViewportSize({ width: 1440, height: 860 });
    await page.click('#theme');
    assert.equal(await page.getAttribute('html', 'data-theme'), null);
    console.log('6 languages × 5 viewport widths × 5 views, sampled axe audits and theme OK');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url + '?lang=zh#pbe');
    await topic(page, 'pbe');
    assert.ok(await page.locator('#bar .brand img').evaluate((img) => img.naturalWidth > 0));
    await page.click('#menu');
    await audit(page, 'Mobile navigation');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#menu[aria-expanded=false]:focus');
    await page.click('#menu');
    await page.click('.tab[data-route="0"]');
    await topic(page, 'setup');
    await page.click('#read-here');
    assert.equal(await page.locator('#card:focus').count(), 1);
    await page.click('#try-lab');
    await page.waitForSelector('.lab-tabs [data-lab=atom][aria-current=true]');
    await page.click('#mobile-search');
    assert.equal(await page.locator('#query:focus').count(), 1);
    await page.click('#menu');
    await page.click('.tab[data-route="0"]');
    await topic(page, 'setup');
    await page.click('#stats [data-filter=steps]');
    await page.waitForSelector('[data-subset=steps][aria-pressed=true]');
    await page.click('#menu');
    await page.setViewportSize({ width: 1440, height: 860 });
    await page.waitForSelector('#dock #views');
    assert.equal(await page.locator('#drawer').isVisible(), false);
    console.log('Mobile navigation, focus, shortcuts and resize OK');

    await page.goto(origin + '/embed.html');
    const frame = page.frameLocator('iframe');
    await frame.locator('html[lang=en] #card[data-id=ks]').waitFor();
    await page.click('#update');
    await frame.locator('html[lang=de][data-theme=dark] #card[data-id=pbe]').waitFor();
    await page.waitForFunction(() => document.querySelector('output').textContent.includes('"lang":"de"'));
    assert.deepEqual(JSON.parse(await page.innerText('output')), {
      type: 'exc-state',
      node: 'pbe',
      route: 3,
      lang: 'de',
    });
    const local = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
    await context.setOffline(true);
    await page.goto(local + '?lang=zh#pbe');
    await topic(page, 'pbe');
    await language(page, 'fr');
    await page.waitForSelector('#card .katex-display');
    await page.click('#card [data-lab=enhance]');
    await page.waitForSelector('#chart svg');
    for (const message of advisory) console.warn('Advisory:', message);
    assert.deepEqual(errors, []);
    console.log('Parent iframe sync and offline file:// with local KaTeX OK');
  } finally {
    await browser.close();
    server.close();
  }
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
