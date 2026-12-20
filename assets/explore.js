(() => {
  'use strict';
  const A = Atlas,
    { $, t, roman, order, nodes, icon, esc, math, papers, bib } = A;
  const { fold, plain, terms, rank, bibEntry } = XCSearch;
  const cited = new Map(Object.keys(bib).map((pid) => [pid, []]));
  for (const id of order) for (const pid of papers[id]) cited.get(pid).push(id);
  const library = Object.entries(bib).map(([id, b]) => ({
    id,
    year: Number(b.year),
    routeIds: cited.get(id).map((key) => nodes.get(key).r),
    aliases: [fold(id)],
    title: fold(b.title),
    text: fold([id, b.title, ...b.authors, b.year, b.journal].join(' ')),
  }));
  const aliases = {
    setup: 'DFT density functional theory 密度泛函 交换相关能',
    hk: 'Hohenberg Kohn 霍恩伯格 科恩',
    ks: 'Kohn Sham KS 科恩 沈',
    hydrogen: 'H He+ hydrogen 1s LSDA 氢原子',
    ac: 'adiabatic connection ACFD',
    lo: 'Lieb Oxford LO',
    gl: 'Görling Levy GL2',
    sic: 'PZ SIC',
    pbe: 'Perdew Burke Ernzerhof',
    pbesol: 'PBE sol',
    pbe0: 'PBE1PBE',
    r2scan: 'r²SCAN rSCAN',
    vdw: 'van der Waals D3 dispersion 色散 范德华',
    hse: 'HSE06 Heyd Scuseria Ernzerhof',
    b3lyp: 'B88 LYP VWN',
    b2plyp: 'B2 PLYP PT2 MP2',
    'ml-dm21': 'DeepMind DM21',
    'ml-skala': 'Microsoft Skala',
    convexity: 'Di Marino Lewin Nenna ensemble convex hull',
  };
  let index,
    language,
    visiblePapers = [];
  function catalog() {
    if (index && language === A.lang) return index;
    language = A.lang;
    index = order.map((id) => {
      const { y, tag, who, title, html } = A.L.sections[id];
      const r = nodes.get(id).r;
      const short = A.L.ui.short[id];
      const names = [fold(id), fold(short), fold(EXC.zh.ui.short[id])];
      const metadata = papers[id].map((pid) =>
        [pid, bib[pid].title, ...bib[pid].authors, bib[pid].year].join(' ')
      );
      const text = plain(
        [
          id,
          short,
          y,
          tag,
          who,
          title,
          A.L.ui.routes[r].name,
          aliases[id] || '',
          EXC.zh.ui.short[id],
          html,
          A.refs[id] || '',
          ...metadata,
        ].join(' ')
      );
      // Keep prose and identifiers readable even around complex display equations.
      const mathTokens = [];
      const prose = plain(
        html.replace(/\$\$.*?\$\$/gs, ' ').replace(/\$[^$]*?\$/g, (formula) => {
          mathTokens.push(formula);
          return String.fromCharCode(0xe000 + mathTokens.length - 1);
        })
      );
      return {
        id,
        r,
        prose,
        mathTokens,
        metadata: metadata.join(' · '),
        year: Number(y.match(/\d{4}/)?.[0]) || Infinity,
        aliases: names,
        title: fold(short + ' ' + title + ' ' + (aliases[id] || '')),
        text: fold(text),
        deriv: html.includes('<details'),
      };
    });
    return index;
  }
  A.bibText = (ids) => ids.map((id) => bibEntry(id, bib[id])).join('\n\n') + '\n';
  function option(value, name, selected) {
    return (
      '<option value="' +
      value +
      '"' +
      (value === selected ? ' selected' : '') +
      '>' +
      esc(name) +
      '</option>'
    );
  }
  function topicRow({ id, prose, mathTokens, metadata }, words) {
    const { r } = nodes.get(id),
      s = A.L.sections[id],
      saved = A.saved.has(id);
    const meta = [s.tag, s.who].filter(Boolean).join(' · ') || A.L.ui.routes[r].name;
    const match = words.length && (XCSearch.snippet(prose, words) || XCSearch.snippet(metadata, words));
    const restore = (text) =>
      esc(text).replace(/[\ue000-\uf8ff]/g, (token) => mathTokens[token.charCodeAt(0) - 0xe000] || '');
    const desc = match
      ? '<small class="match">' +
        restore(match[0]) +
        '<mark>' +
        restore(match[1]) +
        '</mark>' +
        restore(match[2]) +
        '</small>'
      : '<small>' + esc(meta) + '</small>';
    return (
      '<li class="result" data-r="' +
      r +
      '"><a href="' +
      A.readUrl(id) +
      '" data-go="' +
      id +
      '">' +
      '<span class="result-year">' +
      esc(s.y) +
      '</span><span class="result-text"><b>' +
      s.title +
      '</b>' +
      desc +
      '</span><span class="number">' +
      roman[r] +
      '</span>' +
      (A.read.has(id) ? '<span title="' + t('read') + '">' + icon('check') + '</span>' : '') +
      '</a>' +
      '<button class="tool" data-bookmark="' +
      id +
      '" aria-pressed="' +
      saved +
      '" title="' +
      t(saved ? 'unsave' : 'save') +
      '" aria-label="' +
      t(saved ? 'unsave' : 'save') +
      ' · ' +
      esc(A.L.ui.short[id]) +
      '">' +
      icon('bookmark', 18, saved) +
      '</button></li>'
    );
  }
  function paperRow(id) {
    const p = bib[id],
      preprint = id.startsWith('arXiv:');
    const url = preprint ? 'https://arxiv.org/abs/' + id.slice(6) : 'https://doi.org/' + id;
    const info = [p.journal, p.volume, p.pages].filter(Boolean).join(' · ');
    const authors =
      p.authors.length > 5 ? p.authors.slice(0, 4).join(' · ') + ' et al.' : p.authors.join(' · ');
    return (
      '<li class="reference"><b class="result-year">' +
      p.year +
      '</b><div><a href="' +
      esc(url) +
      '" target="_blank" rel="noopener noreferrer" lang="en">' +
      esc(p.title) +
      ' ↗</a>' +
      '<p>' +
      esc(authors) +
      '</p><p>' +
      esc(info) +
      ' <code>' +
      esc(id) +
      '</code></p><div class="cited">' +
      t('usedIn') +
      cited
        .get(id)
        .map(
          (node) =>
            '<a href="' + A.readUrl(node) + '" data-go="' + node + '">' + esc(A.L.ui.short[node]) + '</a>'
        )
        .join('') +
      '</div></div>' +
      A.tool('copy', t('copyBib'), 'data-entry="' + esc(id) + '"') +
      '</li>'
    );
  }
  function results() {
    const { q, filter, by, route, view } = A.state;
    const words = terms(q);
    const lib = view === 'library';
    const entries = lib ? library : catalog();
    const rows = entries
      .filter((item) => {
        if (route !== '' && !(lib ? item.routeIds.includes(+route) : item.r === +route)) return false;
        if (filter === 'saved' || filter === 'read') return A[filter].has(item.id);
        if (filter === 'steps') return item.deriv;
        if (filter === 'lab') return !!A.labFor(item.id);
        if (filter === 'doi') return item.id.startsWith('10.');
        if (filter === 'arxiv') return item.id.startsWith('arXiv:');
        return true;
      })
      .map((item) => ({ ...item, score: rank(item, words) }))
      .filter((item) => item.score >= 0);
    rows.sort((a, b) => b.score - a.score || (lib ? b.year - a.year : by === 'year' ? a.year - b.year : 0));
    if (lib) {
      visiblePapers = rows.map((r) => r.id);
      $('export').disabled = !rows.length;
    }
    $('count').textContent = (lib ? t('records') : t('nodes')) + ' · ' + rows.length + ' / ' + entries.length;
    const list = $('results');
    list.innerHTML = rows.length
      ? rows.map((item) => (lib ? paperRow(item.id) : topicRow(item, words))).join('')
      : '<li class="empty"><h2>' +
        t('empty') +
        '</h2><p>' +
        (filter === 'saved' && !A.saved.size ? t('emptySaved') : '') +
        '</p><button data-clear class="primary">' +
        t('clear') +
        '</button></li>';
    if (!lib) math(list);
  }
  function change(key, value) {
    A.state[key] = value;
    A.sync(true);
    results();
  }
  A.explore = () => {
    const { q, filter, by, route, view } = A.state;
    const lib = view === 'library';
    const filters = lib ? ['all', 'doi', 'arxiv'] : ['all', 'steps', 'lab', 'saved', 'read'];
    const box = $('workspace');
    box.innerHTML =
      '<div class="page-head"><h1>' +
      t(lib ? 'library' : 'browse') +
      '</h1>' +
      (lib
        ? '<button id="export" class="primary">' + icon('download') + t('export') + ' · BibTeX</button>'
        : '<button data-share class="secondary">' + icon('share') + t('share') + '</button>') +
      '</div>' +
      (lib ? '<p class="caption">' + t('bibInfo') + '</p>' : '') +
      '<div class="filters"><label class="searchbox">' +
      icon('search', 20) +
      '<input id="query" type="search" maxlength="200" autocomplete="off" aria-label="' +
      t('search') +
      '" placeholder="' +
      t(lib ? 'pubSearch' : 'placeholder') +
      '"></label>' +
      '<select id="route-filter" aria-label="' +
      t('routes') +
      '">' +
      option('', t('allRoutes'), route) +
      A.L.ui.routes.map((r, i) => option(String(i), roman[i] + ' · ' + r.tab, route)).join('') +
      '</select>' +
      (lib
        ? ''
        : '<select id="sort" aria-label="' +
          t('sort') +
          '">' +
          option('route', t('byRoute'), by) +
          option('year', t('byYear'), by) +
          '</select>') +
      '</div>' +
      '<div class="switches" role="group" aria-label="' +
      t('filter') +
      '">' +
      filters
        .map(
          (k) =>
            '<button data-subset="' +
            k +
            '" aria-pressed="' +
            (filter === k) +
            '">' +
            ({ doi: 'DOI', arxiv: 'arXiv' }[k] || t(k)) +
            '</button>'
        )
        .join('') +
      '<button data-clear>' +
      t('clear') +
      '</button><span id="count" role="status"></span></div><ul id="results" class="results"></ul>';
    $('query').value = q;
    $('query').oninput = (e) => {
      if (!e.isComposing) change('q', e.target.value);
    };
    $('query').oncompositionend = (e) => change('q', e.target.value);
    $('query').onkeydown = (e) => {
      if (e.key === 'Enter' && !e.isComposing) $('results').querySelector('a')?.click();
    };
    $('route-filter').onchange = (e) => change('route', e.target.value);
    if (!lib) $('sort').onchange = (e) => change('by', e.target.value);
    if (lib)
      $('export').onclick = () =>
        A.download(A.bibText(visiblePapers), 'exc-references.bib', 'application/x-bibtex;charset=utf-8');
    results();
  };
  $('workspace').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const { bookmark, entry, subset, clear } = b.dataset;
    if (entry) A.copy(A.bibText([entry]));
    if (bookmark) {
      A.toggle('saved', bookmark);
      A.sidebarProgress();
      results();
      ($('results').querySelector('[data-bookmark="' + bookmark + '"]') || $('query')).focus({
        preventScroll: true,
      });
    }
    if (subset) {
      document.querySelectorAll('[data-subset]').forEach((el) => el.setAttribute('aria-pressed', el === b));
      change('filter', subset);
    }
    if (clear != null) {
      Object.assign(A.state, { q: '', filter: 'all', route: '', by: 'route' });
      A.sync(true);
      A.explore();
      $('query').focus();
    }
  });
})();
