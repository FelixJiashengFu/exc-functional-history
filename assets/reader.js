(() => {
  'use strict';
  const A = Atlas,
    { $, t, roman, order, nodes, routes, icon, esc, math, tool, papers, refs } = A;
  const card = $('card');
  const links = {
    setup: ['hydrogen', 'hk', 'ks'],
    hk: ['levy', 'lieb'],
    ks: ['ksinv', 'pplb', 'hydrogen'],
    hydrogen: ['sic', 'scaling', 'dirac'],
    ac: ['gl', 'pbe0', 'sce'],
    pbe0: ['pbe', 'b3lyp', 'hse'],
    pbe: ['pbesol', 'lo', 'pbe0'],
    pbesol: ['pbe', 'ladder', 'scan'],
    r2scan: ['scan', 'lak', 'rsx'],
    b3lyp: ['pbe0', 'b2plyp', 'ml-fit'],
    hse: ['pbe0', 'rsx', 'pplb'],
    vdw: ['ac', 'sigma', 'b2plyp'],
    b2plyp: ['gl', 'ladder', 'sigma'],
    pplb: ['convexity', 'frac', 'ml-dm21'],
    convexity: ['pplb', 'frac', 'open'],
    sic: ['hydrogen', 'frac', 'ml-dm21'],
    ml: ['ml-krr', 'ml-dm21', 'ml-skala'],
    'ml-dm21': ['frac', 'ml-cons', 'ml-skala'],
    'ml-2026': ['ml-skala', 'ml-limits', 'lak'],
    vqe: ['jw', 'qpe', 'qc-papers'],
    qma: ['lieb', 'qc-ai', 'ml-limits'],
  };
  function related(id) {
    const targets = links[id] || Array.from(A.L.sections[id].html.matchAll(/href="#([\w-]+)"/g), (m) => m[1]);
    const { r } = nodes.get(id);
    const more = [...new Set([...targets, ...(r === 5 ? links.ml : []), 'routes', 'constraints', 'status'])]
      .filter((x) => x !== id)
      .slice(0, 3);
    return (
      '<div class="related"><h3>' +
      t('related') +
      '</h3>' +
      more
        .map(
          (k) =>
            '<a href="#' +
            k +
            '" data-go="' +
            k +
            '" data-r="' +
            nodes.get(k).r +
            '">' +
            esc(A.L.ui.short[k]) +
            icon('right', 15) +
            '</a>'
        )
        .join('') +
      '</div>'
    );
  }
  function routeCards() {
    return (
      '<div class="rcards">' +
      routes
        .slice(0, -1)
        .map((ids, r) => {
          const desc = A.L.ui.routes[r];
          return (
            '<button class="rcard" data-r="' +
            r +
            '" data-go="' +
            ids[0] +
            '"><b>' +
            roman[r] +
            ' · ' +
            esc(desc.name) +
            '</b><span>' +
            esc(desc.q) +
            '</span><small>' +
            esc(desc.tools) +
            '</small></button>'
          );
        })
        .join('') +
      '</div>'
    );
  }
  function neighbour(id, next) {
    if (!id) return '<span></span>';
    const ui = A.L.ui,
      r = nodes.get(id).r;
    return (
      '<a href="#' +
      id +
      '" data-r="' +
      r +
      '" data-go="' +
      id +
      '"><small>' +
      (next ? ui.next + ' →' : '← ' + ui.prev) +
      ' · ' +
      roman[r] +
      '</small><b>' +
      esc(ui.short[id]) +
      '</b></a>'
    );
  }
  function setYear(el, year, animate) {
    const [digits, suffix] = [year.match(/^\d{4}/)?.[0], year.slice(4)];
    if (!digits) {
      el.textContent = year;
      return;
    }
    for (const [i, d] of [...digits].entries()) {
      const slot = document.createElement('span');
      slot.textContent = d;
      el.append(slot);
      if (animate && !A.motion.matches) {
        slot.animate(
          [
            { transform: 'translateY(-95%)', opacity: 0 },
            { transform: 'translateY(0)', opacity: 1 },
          ],
          { duration: 280, delay: i * 46, easing: 'ease-out', fill: 'backwards' }
        );
      }
    }
    el.append(suffix);
  }
  function updateSteps() {
    if (!$('toggle-steps')) return;
    const opened = !!card.querySelector('.deriv[open]');
    $('toggle-steps').textContent = opened ? t('closeAll') : t('openAll');
  }
  function updateProgress() {
    const id = A.state.id;
    const done = A.read.has(id),
      saved = A.saved.has(id);
    const mark = $('bookmark');
    mark.innerHTML = icon('bookmark', 19, saved);
    mark.setAttribute('aria-pressed', saved);
    A.label(mark, t(saved ? 'unsave' : 'save'));
    $('done').setAttribute('aria-pressed', done);
    $('done').innerHTML = icon(done ? 'check' : 'circle') + t(done ? 'read' : 'done');
    $('done').title = t(done ? 'undo' : 'done');
    A.sidebarProgress();
    for (const n of nodes.values()) n.el.classList.toggle('read', A.read.has(n.id));
  }
  A.sidebarProgress = () => {
    const resume = nodes.has(A.resume) && A.resume !== A.state.id;
    $('reading-state').innerHTML =
      '<div><b>' +
      t('progress') +
      '</b><span>' +
      A.read.size +
      ' / ' +
      order.length +
      '</span></div>' +
      '<progress aria-label="' +
      t('progress') +
      '" value="' +
      A.read.size +
      '" max="' +
      order.length +
      '"></progress>' +
      '<button data-filter="saved" title="' + esc(t('saved')) + '">' +
      icon('bookmark', 16) +
      '<span class="sr">' + esc(t('saved')) + '</span><span>' +
      A.saved.size +
      '</span></button>' +
      (resume
        ? '<button class="resume" data-go="' +
          A.resume +
          '">' +
          icon('reader', 16) +
          t('resume') +
          '<span>' +
          esc(A.L.ui.short[A.resume]) +
          '</span></button>'
        : '') +
      '<p>' +
      t(A.storage ? 'localOnly' : 'noStorage') +
      '</p>';
  };
  function tools(id) {
    const lab = A.labFor(id),
      pair = A.pairFor(id);
    return (
      '<div class="quick">' +
      (lab
        ? '<button data-lab="' +
          lab +
          '">' +
          icon('lab', 17) +
          t('lab') +
          ' · ' +
          esc(t(lab + 'Name')) +
          icon('right', 14) +
          '</button>'
        : '') +
      (pair ? '<button data-pair="' + pair + '">' + icon('compare', 16) + t('compare') + '</button>' : '') +
      (A.L.sections[id].html.includes('<details') ? '<button id="toggle-steps"></button>' : '') +
      '</div>'
    );
  }
  // Webfont substitution can change a formula's intrinsic width without
  // resizing the article. Observe the rendered expression as well as the card.
  function updateOverflow() {
    const expressions = [...card.querySelectorAll('.katex-display,.katex')].filter(
      (el) => !el.classList.contains('katex') || !el.closest('.katex-display')
    );
    const scrollable = expressions.map((el) => el.clientWidth && el.scrollWidth > el.clientWidth);
    expressions.forEach((el, i) => {
      if (scrollable[i]) el.tabIndex = 0;
      else el.removeAttribute('tabindex');
    });
  }
  const sizing = window.ResizeObserver && new ResizeObserver(updateOverflow);
  if (!sizing) window.addEventListener('resize', updateOverflow);
  if (document.fonts) document.fonts.addEventListener('loadingdone', updateOverflow);
  card.addEventListener('toggle', updateOverflow, true);
  function decorateEquations() {
    sizing?.disconnect();
    sizing?.observe(card);
    card.querySelectorAll('.katex-display').forEach((formula, i) => {
      const wrap = document.createElement('div');
      wrap.className = 'equation';
      const button = document.createElement('button');
      button.className = 'eq-open tool';
      button.dataset.eq = i;
      button.innerHTML = icon('focus', 15);
      A.label(button, t('formula') + ' ' + (i + 1));
      formula.before(wrap);
      wrap.append(formula, button);
      if (formula.firstElementChild) sizing?.observe(formula.firstElementChild);
    });
    card.querySelectorAll('.tbl').forEach((el) => (el.tabIndex = 0));
    updateOverflow();
  }
  function article(id, animate = false) {
    const s = A.L.sections[id],
      ix = order.indexOf(id);
    card.dataset.r = nodes.get(id).r;
    card.dataset.id = id;
    card.innerHTML =
      '<div class="article-head"><div class="byline"><span id="odo"></span>' +
      (s.tag ? '<span>' + esc(s.tag) + '</span>' : '') +
      '</div><div class="actions">' +
      tool('bookmark', t('save'), 'id="bookmark"') +
      tool('share', t('share'), 'data-share') +
      tool('focus', t('focus'), 'id="focus"') +
      '</div></div>' +
      '<h2 id="node-title">' +
      s.title +
      '</h2>' +
      (s.who ? '<p class="who">' + esc(s.who) + '</p>' : '') +
      tools(id) +
      '<div class="body-copy"' +
      (s.fallback ? ' lang="zh-CN"' : '') +
      '>' +
      s.html.replace('[[routes]]', routeCards()).replaceAll('<h4>', '<h3>').replaceAll('</h4>', '</h3>') +
      '</div>' +
      (refs[id] || papers[id].length
        ? '<div class="src"><div><h3>' +
          esc(A.L.ui.refs) +
          '</h3>' +
          (papers[id].length
            ? '<button data-bib-node="' +
              id +
              '">' +
              icon('copy', 15) +
              t('copyBib') +
              ' (' +
              papers[id].length +
              ')</button>'
            : '') +
          '</div>' +
          (refs[id] ? '<p>' + refs[id] + '</p>' : '') +
          '</div>'
        : '') +
      related(id) +
      '<button id="done"></button>' +
      '<div class="c-nav">' +
      neighbour(order[ix - 1], false) +
      neighbour(order[ix + 1], true) +
      '</div>';
    card.querySelectorAll('a[href^="#"]').forEach((a) => {
      const id = a.hash.slice(1);
      if (nodes.has(id)) {
        a.dataset.go = id;
        a.href = A.readUrl(id);
      }
    });
    setYear($('odo'), s.y, animate);
    math(card);
    decorateEquations();
    updateSteps();
    updateProgress();
    focusLabel();
    if (animate && !A.motion.matches) {
      card.animate(
        [
          { opacity: 0.45, transform: 'translateY(7px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 260, easing: 'ease-out' }
      );
    }
    $('announce').textContent = s.y + ' · ' + A.L.ui.short[id];
  }
  function focusLabel() {
    const name = document.body.classList.contains('focused') ? 'exit' : 'focus';
    A.label($('focus'), t(name));
    $('focus').innerHTML = icon(name);
  }
  A.focusReading = (on) => {
    document.body.classList.toggle('focused', on);
    focusLabel();
    if (!on) A.dial.activate(false);
    A.scrollTo(on ? 'card' : 'stage');
  };
  $('contents').onclick = () => {
    const { r } = nodes.get(A.state.id);
    A.dialog(
      roman[r] + ' · ' + A.L.ui.routes[r].name,
      '<div class="toc">' +
        routes[r]
          .map((id) => {
            const s = A.L.sections[id];
            return (
              '<button data-go="' +
              id +
              '" aria-current="' +
              (id === A.state.id ? 'true' : 'false') +
              '"><span>' +
              esc(s.y) +
              '</span><b>' +
              s.title +
              '</b>' +
              (A.read.has(id) ? icon('check') : icon('next')) +
              '</button>'
            );
          })
          .join('') +
        '</div>'
    );
    math($('dialog-body'));
    $('dialog-body').querySelector('[aria-current=true]')?.scrollIntoView({ block: 'nearest' });
  };
  let eqTex = '';
  function equation(index) {
    const formula = card.querySelectorAll('.katex-display')[index];
    eqTex = formula.querySelector('annotation').textContent;
    A.dialog(
      t('formula') + ' · ' + (Number(index) + 1),
      '<div id="large-eq" tabindex="0"></div>' +
        '<pre tabindex="0">' +
        esc(eqTex) +
        '</pre><div class="eq-controls">' +
        tool('minus', t('zoomOut'), 'data-zoom="-1"') +
        tool('plus', t('zoomIn'), 'data-zoom="1"') +
        '<button class="primary" id="copy-eq">' +
        icon('copy') +
        t('copyTex') +
        '</button></div>'
    );
    $('large-eq').append(formula.cloneNode(true));
    let size = 22;
    $('dialog-body')
      .querySelectorAll('[data-zoom]')
      .forEach(
        (b) =>
          (b.onclick = () => {
            size = Math.min(44, Math.max(10, size + Number(b.dataset.zoom) * 3));
            $('large-eq').style.fontSize = size + 'px';
          })
      );
    $('copy-eq').onclick = () => A.copy(eqTex);
  }
  card.addEventListener('toggle', updateSteps, true);
  card.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'focus') A.focusReading(!document.body.classList.contains('focused'));
    if (b.dataset.eq != null) equation(b.dataset.eq);
    if (b.id === 'toggle-steps') {
      const expand = !card.querySelector('.deriv[open]');
      card.querySelectorAll('.deriv').forEach((el) => (el.open = expand));
      updateSteps();
    }
    if (b.id === 'done' || b.id === 'bookmark') {
      A.toggle(b.id === 'done' ? 'read' : 'saved', A.state.id);
      updateProgress();
    }
  });
  A.article = article;
})();
