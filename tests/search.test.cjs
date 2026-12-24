const test = require('node:test');
const assert = require('node:assert/strict');
const { fold, plain, bibEntry, rank, terms } = require('../assets/search.js');
const bib = require('../src/bibliography.json');

test('scientific typography and aliases normalize to searchable text', () => {
  for (const [a, b] of [
    ['Görling–Levy', 'gorling levy'],
    ['ρ', '\\rho'],
    ['r²SCAN', 'r2scan'],
    ['ωB97M-V', 'omegaB97MV'],
    ['E_{xc}', 'Eₓc'],
  ]) {
    assert.equal(fold(a), fold(b));
  }
  assert.equal(plain('<li>DFT</li>'), 'DFT');
  const hit = { aliases: ['pbe'], title: 'pbe', text: 'pbeperdew1996' };
  assert.equal(rank(hit, terms('pbe 2002')), -1);
  assert.ok(rank(hit, terms('perdew 1996')) >= 0);
  assert.ok(rank(hit, terms('pbe')) > rank(hit, terms('p')));
});
test('every bibliography record produces a unique citation key and persistent identifier', () => {
  const keys = new Set();
  for (const [id, record] of Object.entries(bib)) {
    const entry = bibEntry(id, record);
    const key = entry.match(/@\w+\{(\w+),/)[1].toLowerCase();
    assert.ok(!keys.has(key), key);
    keys.add(key);
    assert.match(entry, /author = \{.+\}/);
    assert.match(entry, /year = \{\d{4}\}/);
    assert.ok(entry.includes(id.replace(/^arXiv:/, '')));
    assert.ok(!entry.includes('�'));
  }
  assert.equal(keys.size, 125);
});

test('snippets retain original typography and safely handle punctuation', () => {
  const { snippet } = require('../assets/search.js');
  assert.equal(snippet('The Görling–Levy expansion', ['gorlinglevy'])[1], 'Görling–Levy');
  assert.equal(snippet('A comparison of r²SCAN and SCAN', ['r2scan'])[1], 'r²SCAN');
  assert.equal(snippet('电子密度 ρ 的积分', ['rho'])[1], 'ρ');
  assert.equal(snippet('abc', terms('[.*]')), null);
});
