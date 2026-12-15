(() => {
  'use strict';
  const A = Atlas,
    { $, t, icon, esc, math, tool } = A;
  const { models } = XCModels;
  const keys = Object.keys(models);
  A.models = models;
  A.labFor = (id) => keys.find((k) => models[k].nodes.includes(id));
  const demo = (key) => ['charge', 'vqe', 'krr'].includes(key);
  const samples = (data, n = 240) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const x = data.x[0] + ((data.x[1] - data.x[0]) * i) / n;
      return [x, ...data.lines.map(([, fn]) => fn(x))];
    });
  const fixed = (val, places = 4) => val.toFixed(places).replace(/^-/, '−');
  const tick = (x) => Number(x.toFixed(3)).toString().replace(/^-/, '−');
  function graph(data, title) {
    const W = Math.max(290, $('chart').clientWidth),
      H = W < 500 ? 250 : 308;
    const left = 46,
      end = W - 22,
      bottom = H - 36,
      top = 24;
    const X = (x) => left + ((end - left) * (x - data.x[0])) / (data.x[1] - data.x[0]);
    const Y = (y) => bottom - ((bottom - top) * (y - data.y[0])) / (data.y[1] - data.y[0]);
    let svg = '<svg role="img" aria-label="' + esc(title) + '" viewBox="0 0 ' + W + ' ' + H + '">';
    function axis([lo, hi], num, horizontal, ticks) {
      const values = ticks || Array.from({ length: num + 1 }, (_, i) => lo + (i * (hi - lo)) / num);
      for (const value of values) {
        const pos = horizontal ? X(value) : Y(value);
        svg +=
          '<path class="gridline" d="' +
          (horizontal ? 'M' + pos + ' ' + top + 'V' + bottom : 'M' + left + ' ' + pos + 'H' + end) +
          '"/>' +
          '<text text-anchor="' +
          (horizontal ? 'middle' : 'end') +
          '" x="' +
          (horizontal ? pos : left - 9) +
          '" y="' +
          (horizontal ? bottom + 18 : pos + 4) +
          '">' +
          tick(value) +
          '</text>';
      }
    }
    axis(data.x, W >= 500 && [6, 180].includes(data.x[1]) ? 6 : 4, true);
    axis(data.y, 4, false, data.yt);
    svg +=
      '<text x="' +
      left +
      '" y="14">' +
      data.axes[1] +
      '</text><text text-anchor="end" x="' +
      end +
      '" y="' +
      (H - 1) +
      '">' +
      data.axes[0] +
      '</text>';
    const coords = samples(data);
    data.lines.forEach((line, i) => {
      const d = coords.map((row) => X(row[0]).toFixed(2) + ',' + Y(row[i + 1]).toFixed(2)).join(' ');
      if (!i && data.fill)
        svg +=
          '<polygon class="integral" points="' +
          left +
          ',' +
          bottom +
          ' ' +
          d +
          ' ' +
          end +
          ',' +
          bottom +
          '"/>';
      svg += '<polyline class="trace trace-' + i + '" points="' + d + '"/>';
    });
    if (data.mark != null) {
      const x = X(data.mark);
      svg += '<path class="marker" d="M' + x + ' ' + top + 'V' + bottom + '"/>';
      data.lines.forEach(
        ([, f], i) =>
          (svg +=
            '<circle class="probe point-' + i + '" cx="' + x + '" cy="' + Y(f(data.mark)) + '" r="4.5"/>')
      );
    }
    if (data.points && data.mark === 3) {
      const midpoint = data.points[1][1],
        base = data.lines[0][1](3);
      if (midpoint > base) svg += '<path class="gap" d="M' + X(3) + ' ' + Y(base) + 'V' + Y(midpoint) + '"/>';
    }
    for (const [x, y] of data.points || []) {
      svg += '<rect class="sample" x="' + (X(x) - 4) + '" y="' + (Y(y) - 4) + '" width="8" height="8"/>';
    }
    return svg + '</svg>';
  }
  function valueFor(input, p) {
    const [, lo, hi, step, fallback] = input;
    if (p == null || p === '' || !Number.isFinite(+p)) return fallback;
    const n = Math.max(lo, Math.min(hi, Number(p)));
    return +(lo + Math.round((n - lo) / step) * step).toFixed(6);
  }
  A.valueFor = valueFor;
  function draw() {
    if (!$('chart')) return;
    const { lab: key } = A.state,
      m = models[key];
    const value = valueFor(m.input, A.state.p);
    const data = m.at(value);
    $('chart').innerHTML = graph(data, t(key + 'Name') + ' · ' + m.input[0] + ' = ' + value);
    $('value').textContent = value;
    $('legend').innerHTML =
      data.lines
        .map(([label], i) => '<span><i class="line-' + i + '"></i>' + esc(label) + '</span>')
        .join('') + (data.points ? '<span><i class="point-key"></i>' + t('sampleData') + '</span>' : '');
    $('numbers').innerHTML = data.stats
      .map(([label, n, d]) => '<div><dt>' + esc(label) + '</dt><dd>' + fixed(n, d) + '</dd></div>')
      .join('');
  }
  const nodeLink = (id, text) =>
    '<a class="topic-link" href="' +
    A.readUrl(id) +
    '" data-go="' +
    id +
    '">' +
    esc(text || A.L.ui.short[id]) +
    icon('right', 15) +
    '</a>';
  const share = () => '<button data-share class="secondary">' + icon('share', 17) + t('share') + '</button>';
  A.lab = () => {
    const key = A.state.lab,
      m = models[key];
    const [sym, min, max, step, initial] = m.input;
    const val = valueFor(m.input, A.state.p);
    $('workspace').innerHTML =
      '<div class="page-head"><h1>' +
      t('lab') +
      '</h1>' +
      share() +
      '</div><div class="lab-grid">' +
      '<nav class="lab-tabs" aria-label="' +
      t('lab') +
      '">' +
      keys
        .map(
          (k, i) =>
            '<button data-lab="' +
            k +
            '" aria-current="' +
            (k === key ? 'true' : 'false') +
            '"><span>0' +
            (i + 1) +
            '</span>' +
            t(k + 'Name') +
            '</button>'
        )
        .join('') +
      '</nav>' +
      '<section class="experiment"><div class="lab-head"><div><small>' +
      t(demo(key) ? 'model' : 'analytic') +
      '</small>' +
      '<h2>' +
      t(key + 'Name') +
      '</h2></div><button id="csv" class="secondary">' +
      icon('download', 16) +
      'CSV</button></div>' +
      '<p>' +
      t(key + 'Desc') +
      '</p><div class="model-eq">' +
      m.formula
        .split(/,\\quad /)
        .map((part) => '<div>$$' + esc(part) + '$$</div>')
        .join('') +
      '</div>' +
      '<div id="legend"></div><div id="chart"></div>' +
      '<div class="slider"><label for="parameter">' +
      esc(sym) +
      ' = <output for="parameter" id="value"></output></label>' +
      '<input id="parameter" type="range" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '" value="' +
      val +
      '">' +
      tool('reset', t('reset'), 'id="reset"') +
      '</div>' +
      '<dl id="numbers" aria-live="polite" aria-label="' +
      t('inset') +
      '"></dl>' +
      A.practice(key) +
      '<div class="related"><h3>' +
      t('readMore') +
      '</h3>' +
      m.nodes
        .slice(0, 3)
        .map((id) => nodeLink(id))
        .join('') +
      '</div></section></div>';
    math($('workspace'));
    draw();
    // The dial's global arrow shortcut leaves this native slider alone.
    // Drag the probe directly for models whose control is the x coordinate.
    if (['enhance', 'spin', 'vqe'].includes(key)) {
      const chart = $('chart');
      chart.classList.add('interactive');
      function move(e) {
        const box = chart.getBoundingClientRect();
        const x = ((e.clientX - box.left) * Math.max(box.width, 290)) / box.width;
        const p = valueFor(m.input, min + ((x - 46) / (Math.max(box.width, 290) - 68)) * (max - min));
        $('parameter').value = p;
        A.state.p = String(p);
        draw();
      }
      chart.onpointerdown = (e) => {
        if (e.isPrimary && e.button === 0) {
          chart.setPointerCapture(e.pointerId);
          move(e);
        }
      };
      chart.onpointermove = (e) => {
        if (chart.hasPointerCapture(e.pointerId)) move(e);
      };
      chart.onlostpointercapture = () => A.sync(true);
    }
    $('parameter').oninput = (e) => {
      A.state.p = e.target.value;
      draw();
      A.sync(true);
    };
    $('reset').onclick = () => {
      $('parameter').value = initial;
      A.state.p = '';
      draw();
      A.sync(true);
    };
    $('csv').onclick = () => {
      const p = valueFor(m.input, A.state.p),
        data = m.at(p);
      const observed = new Map(data.points || []);
      const rows = [
        [sym, data.axes[0], ...data.lines.map(([name]) => name), ...(observed.size ? [t('sampleData')] : [])],
        ...samples(data).map((row) => [p, ...row, ...(observed.size ? [observed.get(row[0]) ?? ''] : [])]),
      ];
      A.download(
        '\uFEFF' + rows.map((row) => row.join(',')).join('\r\n') + '\r\n',
        'exc-' + key + '-' + p + '.csv',
        'text/csv;charset=utf-8'
      );
    };
    const current = $('workspace').querySelector('[aria-current=true]');
    if (current.parentNode.scrollWidth > current.parentNode.clientWidth)
      current.parentNode.scrollLeft = current.offsetLeft - 15;
  };
  window.addEventListener('resize', draw);

  // Base functionals. The two exchange fractions for range-separated
  // hybrids are coefficients of the short- and long-range kernels.
  const rho = 'ρ',
    gga = 'ρ, ∇ρ',
    meta = gga + ', τ';
  const methods = {
    ldac: ['LDA (PW92)', 1992, 'LDA', rho, 0, 'Dirac + PW92'],
    pbe: ['PBE', 1996, 'GGA', gga, 0, 'μ ≈ 0.21951 · β ≈ 0.066725'],
    pbesol: ['PBEsol', 2008, 'GGA', gga, 0, 'μ = 10/81 · β = 0.046'],
    scan: ['SCAN', 2015, 'meta-GGA', meta, 0, 'α = (τ − τᵂ) / τᵘⁿⁱᶠ'],
    r2scan: ['r²SCAN', 2020, 'meta-GGA', meta, 0, 'ᾱ = (τ − τᵂ) / (τᵘⁿⁱᶠ + η τᵂ)'],
    b3lyp: ['B3LYP', 1994, 'hybrid', gga + ', φᵢ', 20, 'B88 · VWN · LYP'],
    pbe0: ['PBE0', 1999, 'hybrid', gga + ', φᵢ', 25, '¾ PBEₓ + ¼ Fock + PBEᶜ'],
    hse: ['HSE06', 2006, 'screened', gga + ', φᵢ', '25% SR · 0% LR', 'ω = 0.11 a₀⁻¹'],
    rsx: ['RSX-r²SCAN', 2026, 'long', meta + ', φᵢ', '0% SR · 100% LR', 'ω = 0.209 a₀⁻¹'],
    vdw: ['vdW-DF1', 2004, 'nonlocal', 'ρ(r), ρ(r′), ∇ρ', 0, 'revPBEₓ + LDAᶜ + Eᶜⁿˡ'],
    b2plyp: ['B2PLYP', 2006, 'double', gga + ', φᵢ, φₐ', 53, 'B88 · LYP · PT2', 27],
  };
  const source = {
    ldac: '10.1103/PhysRevB.45.13244',
    pbe: '10.1103/PhysRevLett.77.3865',
    pbesol: '10.1103/PhysRevLett.100.136406',
    scan: '10.1103/PhysRevLett.115.036402',
    r2scan: '10.1021/acs.jpclett.0c02405',
    b3lyp: '10.1021/j100096a001',
    pbe0: '10.1063/1.478522',
    hse: '10.1063/1.2404663',
    rsx: '10.1021/acs.jctc.6c01471',
    vdw: '10.1103/PhysRevLett.92.246401',
    b2plyp: '10.1063/1.2148954',
  };
  function sourceLink(id) {
    const doi = source[id],
      record = A.bib[doi];
    return (
      '<a lang="en" class="source-link" href="https://doi.org/' +
      doi +
      '" target="_blank" rel="noopener noreferrer">' +
      esc(record.title) +
      ' ↗</a>'
    );
  }
  const pairs = ['pbe,pbesol', 'b3lyp,pbe0', 'pbe0,hse', 'scan,r2scan', 'hse,rsx', 'b3lyp,b2plyp'];
  A.pairFor = (id) =>
    Object.hasOwn(methods, id)
      ? id +
        ',' +
        (pairs
          .find((p) => p.split(',').includes(id))
          ?.split(',')
          .find((k) => k !== id) || 'pbe')
      : null;
  A.validPair = (str) => {
    const ids = (str || '').split(',');
    return ids.length === 2 && ids[0] !== ids[1] && ids.every((id) => Object.hasOwn(methods, id))
      ? str
      : pairs[0];
  };
  A.compare = () => {
    const ids = A.state.pair.split(',');
    function select(id, side) {
      return (
        '<select class="pick" aria-label="' +
        t('method') +
        ' ' +
        (side + 1) +
        '" data-side="' +
        side +
        '">' +
        Object.entries(methods)
          .map(
            ([k, [name]]) =>
              '<option value="' + k + '"' + (k === id ? ' selected' : '') + '>' + name + '</option>'
          )
          .join('') +
        '</select>'
      );
    }
    const values = ids.map((id) => {
      const [, year, type, inputs, fock, notes, pt2 = 0] = methods[id];
      const lab = A.labFor(id);
      return {
        family: t(type) || type,
        origin: year,
        ingredients: inputs,
        fock: typeof fock === 'number' ? fock + '%' + (fock ? ' · ' + t('global') : '') : fock,
        perturb: pt2 + '%',
        design: notes,
        readMore: nodeLink(id),
        primaryRefs: sourceLink(id),
        lab: lab
          ? '<button data-lab="' + lab + '">' + t(lab + 'Name') + icon('right', 14) + '</button>'
          : '—',
      };
    });
    $('workspace').innerHTML =
      '<div class="page-head"><h1>' +
      t('compare') +
      '</h1>' +
      share() +
      '</div><p class="caption">' +
      t('compareDesc') +
      '</p>' +
      '<div class="pair-set">' +
      pairs
        .map(
          (p) =>
            '<button data-pair="' +
            p +
            '" aria-pressed="' +
            (p === A.state.pair) +
            '">' +
            p
              .split(',')
              .map((k) => methods[k][0])
              .join(' / ') +
            '</button>'
        )
        .join('') +
      '</div>' +
      '<div class="comparison"><div class="row picks">' +
      tool('swap', t('swap'), 'id="swap"') +
      ids.map(select).join('') +
      '</div>' +
      Object.keys(values[0])
        .map(
          (k) =>
            '<div class="row' +
            (values[0][k] !== values[1][k] ? ' diff' : '') +
            '"><b>' +
            t(k) +
            '</b>' +
            values
              .map((v, i) => '<div><span class="sr">' + methods[ids[i]][0] + ' </span>' + v[k] + '</div>')
              .join('') +
            '</div>'
        )
        .join('') +
      '</div><p class="caption">' +
      t('notation') +
      '</p>';
    const swap = () => {
      A.state.pair = ids.reverse().join(',');
      A.sync(true);
      A.compare();
    };
    $('swap').onclick = () => {
      swap();
      $('swap').focus({ preventScroll: true });
    };
    $('workspace')
      .querySelectorAll('.pick')
      .forEach(
        (input) =>
          (input.onchange = () => {
            const side = +input.dataset.side;
            if (ids[1 - side] === input.value) swap();
            else {
              ids[side] = input.value;
              A.state.pair = ids.join(',');
              A.sync(true);
              A.compare();
            }
            $('workspace').querySelectorAll('.pick')[side].focus({ preventScroll: true });
          })
      );
  };
})();
