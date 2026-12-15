// Pure text/data utilities shared by the offline index and the tests.
((root) => {
  const greek = {
    ρ: 'rho',
    σ: 'sigma',
    ω: 'omega',
    λ: 'lambda',
    κ: 'kappa',
    μ: 'mu',
    β: 'beta',
    τ: 'tau',
    '∇': 'nabla',
    δ: 'delta',
    γ: 'gamma',
  };
  function fold(value) {
    return String(value)
      .normalize('NFKD')
      .toLowerCase()
      .replace(/\p{M}/gu, '')
      .replace(/[ρσωλκμβτ∇δγ]/g, (x) => greek[x])
      .replace(/[^\p{L}\p{N}]/gu, '');
  }
  function plain(markup) {
    return markup
      .replace(/<[^>]*>/g, ' ')
      .replace(/&(?:amp|lt|gt);/g, ' ')
      .replace(/\[\[routes\]\]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function terms(query) {
    return query.trim().split(/\s+/u).map(fold).filter(Boolean);
  }
  function rank(item, words) {
    if (!words.length) return 0;
    if (!words.every((part) => item.text.includes(part))) return -1;
    const query = words.join('');
    return (
      (item.aliases.includes(query) ? 100 : 0) +
      (item.title.includes(query) ? 20 : 0) +
      words.filter((part) => item.title.includes(part)).length
    );
  }
  // Map a hit in normalized text back to the source without constructing a
  // regular expression from the user's query. Return three plain-text pieces.
  function snippet(text, words) {
    const needle = [...words].sort((a, b) => b.length - a.length)[0];
    if (!needle) return null;
    const pos = fold(text).indexOf(needle);
    if (pos < 0) return null;
    let i = 0,
      start,
      end;
    for (let j = 0; j < text.length; j++) {
      const size = fold(text[j]).length;
      if (start == null && i + size > pos) start = j;
      i += size;
      if (i >= pos + needle.length) {
        end = j + 1;
        break;
      }
    }
    if (start == null || !end) return null;
    return [
      (start > 35 ? '…' : '') + text.slice(Math.max(0, start - 35), start),
      text.slice(start, end),
      text.slice(end, end + 76) + (end + 76 < text.length ? '…' : ''),
    ];
  }
  function tex(str) {
    return String(str).replace(
      /[\\%$&#_{}^~]/g,
      (c) =>
        ({
          '\\': '\\textbackslash{}',
          '^': '\\textasciicircum{}',
          '~': '\\textasciitilde{}',
        })[c] || '\\' + c
    );
  }
  function bibEntry(id, record) {
    const preprint = id.startsWith('arXiv:');
    const key = 'xc' + id.replace(/[^a-zA-Z0-9]/g, '');
    const fields = [
      ['title', '{' + tex(record.title) + '}'],
      ['author', record.authors.map(tex).join(' and ')],
      ['year', record.year],
    ];
    if (preprint)
      fields.push(
        ['archivePrefix', 'arXiv'],
        ['eprint', id.slice(6)],
        ['url', 'https://arxiv.org/abs/' + id.slice(6)]
      );
    else
      fields.push(
        ['journal', tex(record.journal)],
        ['volume', record.volume],
        ['pages', record.pages.replace(/[-–]+/g, '--')],
        ['doi', id],
        ['url', 'https://doi.org/' + id]
      );
    return (
      '@' +
      (preprint ? 'misc' : 'article') +
      '{' +
      key +
      ',\n' +
      fields
        .filter(([, value]) => value)
        .map(([name, value]) => '  ' + name + ' = {' + value + '}')
        .join(',\n') +
      '\n}'
    );
  }
  const api = { fold, plain, terms, rank, snippet, bibEntry };
  if (typeof module !== 'undefined') module.exports = api;
  else root.XCSearch = api;
})(globalThis);
