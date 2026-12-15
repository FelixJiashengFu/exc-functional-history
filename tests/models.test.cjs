const test = require('node:test');
const assert = require('node:assert/strict');
const katex = require('katex');
const m = require('../assets/models.js');

function close(actual, expected, eps = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= eps, actual + ' ≠ ' + expected);
}
function integrate(fn, a, b, n = 5000) {
  let total = 0;
  for (let i = 0; i < n; i++) total += fn(a + ((i + 0.5) * (b - a)) / n);
  return (total * (b - a)) / n;
}

test('PBE and PBEsol have the same endpoints, ordered enhancement and distinct curvature', () => {
  for (const mu of [m.muPBE, m.muSol]) {
    close(m.enhancement(0, mu), 1);
    close(m.enhancement(1e7, mu), 1.804);
    close((m.enhancement(0.0001, mu) - 1) / 1e-8, mu, 1e-7);
  }
  assert.ok(m.enhancement(1, m.muPBE) > m.enhancement(1, m.muSol));
});
test('1s normalizes to one electron, Hartree is 5Z/16, LSDA leaves a residual', () => {
  for (const z of [1, 2, 6]) {
    close(
      integrate((x) => m.radial(x, z), 0, 20 / z),
      1
    );
    const EH = integrate(
      (x) => (m.radial(x, z) * (1 - (1 + 2 * z * x + 2 * (z * x) ** 2) * Math.exp(-2 * z * x))) / x,
      0,
      20 / z
    );
    close(EH, (5 * z) / 16);
    close(EH + m.exchange(z), z * 0.04446250207566);
  }
});
test('LSDA spin endpoints and symmetry', () => {
  close(m.spin(0), 1);
  close(m.spin(-1), Math.cbrt(2));
  close(m.spin(-0.6), m.spin(0.6));
});
test('area of the hybrid weight and screened kernel limits', () => {
  for (let n = 2; n <= 9; n++) close(integrate(m.models.mixing.at(n).lines[0][1], 0, 1), 1 / n, 2e-8);
  close(m.erf(0), 0);
  close(m.erf(1), 0.8427007929497149);
  close(m.erf(2), 0.9953222650189527);
  close(m.erf(10), 1);
  for (const w of [0, 0.11, 0.5]) {
    const [[, sr], [, lr]] = m.models.range.at(w).lines;
    close(sr(5) + lr(5), 1);
  }
});
test('the convex envelope skips an integer only above the chord', () => {
  for (const d of [-0.5, 0, 0.25]) {
    const hull = m.models.charge.at(d).lines[0][1];
    close(hull(2), 0);
    close(hull(3), -1 + Math.min(0, d));
    close(hull(4), -2);
    close(hull(3.5), 0.5 * (hull(3) + hull(4)));
  }
});
test('VQE obeys the variational bound, KRR solves the training system', () => {
  close(m.energy((Math.atan(0.8) * 180) / Math.PI), m.exact);
  for (let a = -180; a <= 180; a++) assert.ok(m.energy(a) >= m.exact);
  const fit = m.regress(0.03);
  for (const [x, y] of m.samples) close(fit(x), y / 1.001);
  assert.ok(m.regress(0.2)(0.625) !== m.regress(0.6)(0.625));
});
test('all eight lab formulas parse and all slider positions have finite results', () => {
  assert.equal(Object.keys(m.models).length, 8);
  for (const model of Object.values(m.models)) {
    katex.renderToString(model.formula, { displayMode: true, throwOnError: true });
    const [, lo, hi, step] = model.input;
    for (let k = 0; k <= Math.round((hi - lo) / step); k++) {
      const data = model.at(lo + k * step);
      for (const [, val] of data.stats) assert.ok(Number.isFinite(val));
      for (const [, fn] of data.lines)
        for (let i = 0; i <= 10; i++) {
          const y = fn(data.x[0] + ((data.x[1] - data.x[0]) * i) / 10);
          assert.ok(y >= data.y[0] - 1e-8 && y <= data.y[1] + 1e-8);
        }
    }
  }
});
