// Deterministic teaching models in atomic units. No electronic structure solver runs here.
((root) => {
  'use strict';
  const { exp, PI, sqrt, cbrt, sin, cos } = Math;
  const kappa = 0.804,
    muPBE = 0.2195149727645171,
    muSol = 10 / 81;
  const enhancement = (s, mu) => 1 + kappa - kappa / (1 + (mu * s * s) / kappa);
  const radial = (r, z) => 4 * z ** 3 * r * r * exp(-2 * z * r);
  const exchange = (z) => (-cbrt(2) * 0.75 * cbrt(3 / PI) * 27 * z) / (64 * cbrt(PI));
  const spin = (zeta) => ((1 + zeta) ** (4 / 3) + (1 - zeta) ** (4 / 3)) / 2;
  const energy = (deg) => 0.5 * (1 - cos((deg * PI) / 180)) - 0.4 * sin((deg * PI) / 180);
  const exact = 0.5 - sqrt(0.41);
  // Composite Simpson quadrature for x >= 0. Tail above 6 is below 3e-17.
  function erf(x) {
    if (x >= 6) return 1;
    const n = 256,
      h = x / n;
    let sum = 1 + exp(-x * x);
    for (let i = 1; i < n; i++) sum += (i % 2 === 0 ? 2 : 4) * exp(-((i * h) ** 2));
    return Math.min(1, (2 * h * sum) / (3 * sqrt(PI)));
  }
  const samples = [
    [0, 0.12],
    [0.25, 0.82],
    [0.5, 0.48],
    [0.75, -0.24],
    [1, 0.18],
  ];
  function regress(width) {
    // (K + 0.001 I) α = y. Cholesky avoids forming an inverse.
    const K = (x, y) => exp(-((x - y) ** 2) / (2 * width ** 2));
    const n = samples.length,
      L = Array.from({ length: n }, () => Array(n).fill(0));
    const alpha = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j <= i; j++) {
        let s = K(samples[i][0], samples[j][0]) + (i === j ? 0.001 : 0);
        for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
        L[i][j] = i === j ? sqrt(s) : s / L[j][j];
      }
      let y = samples[i][1];
      for (let k = 0; k < i; k++) y -= L[i][k] * alpha[k];
      alpha[i] = y / L[i][i];
    }
    for (let i = n - 1; i >= 0; i--) {
      for (let k = i + 1; k < n; k++) alpha[i] -= L[k][i] * alpha[k];
      alpha[i] = alpha[i] / L[i][i];
    }
    return (x) => samples.reduce((sum, [a], i) => sum + K(x, a) * alpha[i], 0);
  }
  // input = [label, min, max, step, default]. All outputs and CSV rows
  // use the same functions as the plot.
  const models = {
    enhance: {
      input: ['s', 0, 6, 0.01, 1.5],
      nodes: ['pbe', 'pbesol', 'lo', 'constraints', 'ladder'],
      formula: 'F_x(s)=1+\\kappa-\\frac{\\kappa}{1+\\mu s^2/\\kappa}',
      at(s) {
        const a = (x) => enhancement(x, muPBE),
          b = (x) => enhancement(x, muSol);
        return {
          x: [0, 6],
          y: [0.95, 1.85],
          yt: [1, 1.2, 1.4, 1.6, 1.8],
          axes: ['s', 'Fₓ'],
          mark: s,
          lines: [
            ['PBE', a],
            ['PBEsol', b],
            ['LDA', () => 1],
          ],
          stats: [
            ['PBE', a(s)],
            ['PBEsol', b(s)],
            ['ΔFₓ', a(s) - b(s)],
          ],
        };
      },
    },
    atom: {
      input: ['Z', 1, 6, 1, 2],
      nodes: ['hydrogen', 'setup', 'sic', 'ks'],
      formula: 'P_Z(r)=4Z^3r^2 e^{-2Zr},\\quad E_H=5Z/16',
      at(z) {
        const h = (5 * z) / 16;
        return {
          x: [0, 5],
          y: [0, 0.6 * z],
          axes: ['r / a₀', 'P(r) · a₀'],
          mark: 1 / z,
          lines: [['Z = ' + z, (x) => radial(x, z)], ...(z === 1 ? [] : [['H', (x) => radial(x, 1)]])],
          stats: [
            ['E_H / Eₕ', h],
            ['Eₓ (LSDA) / Eₕ', exchange(z)],
            ['Δ / Eₕ', h + exchange(z)],
          ],
        };
      },
    },
    spin: {
      input: ['ζ', -1, 1, 0.01, 0.6],
      nodes: ['scaling', 'dirac', 'ldac', 'frac'],
      formula: 'f_x(\\zeta)=\\tfrac12[(1+\\zeta)^{4/3}+(1-\\zeta)^{4/3}]',
      at(z) {
        return {
          x: [-1, 1],
          y: [0.95, 1.3],
          yt: [1, 1.1, 1.2, 1.3],
          axes: ['ζ', 'fₓ'],
          mark: z,
          lines: [
            ['LSDA', spin],
            ['ζ = 0', () => 1],
          ],
          stats: [
            ['ρ↑ / ρ', (1 + z) / 2],
            ['ρ↓ / ρ', (1 - z) / 2],
            ['fₓ(ζ)', spin(z)],
          ],
        };
      },
    },
    mixing: {
      input: ['n', 2, 9, 1, 4],
      nodes: ['pbe0', 'ac', 'gl', 'b3lyp'],
      formula: 'w_n(\\lambda)=(1-\\lambda)^{n-1},\\quad \\int_0^1 w_n\\,d\\lambda=1/n',
      at(n) {
        return {
          x: [0, 1],
          y: [0, 1],
          axes: ['λ', 'wₙ'],
          fill: true,
          lines: [
            ['n = ' + n, (x) => (1 - x) ** (n - 1)],
            ...(n === 4 ? [] : [['n = 4', (x) => (1 - x) ** 3]]),
          ],
          stats: [
            ['1 / n', 1 / n],
            ['Fock (%)', 100 / n, 2],
            ['DFA (%)', 100 - 100 / n, 2],
          ],
        };
      },
    },
    range: {
      input: ['ω / a₀⁻¹', 0, 0.5, 0.005, 0.11],
      nodes: ['hse', 'rsx', 'qc-papers'],
      formula: '\\operatorname{erfc}(\\omega r)+\\operatorname{erf}(\\omega r)=1',
      at(w) {
        const sr = (x) => 1 - erf(w * x),
          lr = (x) => erf(w * x);
        return {
          x: [0, 20],
          y: [0, 1],
          axes: ['r / a₀', 'w'],
          mark: 5,
          lines: [
            ['SR', sr],
            ['LR', lr],
          ],
          stats: [
            ['SR (5 a₀)', sr(5)],
            ['LR (5 a₀)', lr(5)],
            ['0.25 × SR', 0.25 * sr(5)],
          ],
        };
      },
    },
    charge: {
      input: ['δ / Eₕ', -0.6, 0.6, 0.01, 0.28],
      nodes: ['convexity', 'pplb', 'ml-dm21'],
      formula: 'E_2=0,\\quad E_3=-1+\\delta,\\quad E_4=-2',
      at(d) {
        const between = (x) => 2 - x + d * (1 - Math.abs(x - 3));
        const hull = (x) => Math.min(2 - x, between(x));
        return {
          x: [2, 4],
          y: [-2.1, 0.1],
          yt: [-2, -1.5, -1, -0.5, 0],
          axes: ['N', 'E / Eₕ'],
          mark: 3,
          lines: [
            ['ℰ(N)', hull],
            ['2 ↔ 4', (x) => 2 - x],
          ],
          points: [
            [2, 0],
            [3, -1 + d],
            [4, -2],
          ],
          stats: [
            ['E₃', -1 + d],
            ['ℰ(3)', hull(3)],
            ['E₃ − ℰ(3)', Math.max(0, d)],
          ],
        };
      },
    },
    vqe: {
      input: ['θ / °', -180, 180, 1, 80],
      nodes: ['vqe', 'qc-why', 'qpe', 'jw'],
      formula: 'E(\\theta)=\\tfrac12(1-\\cos\\theta)-0.4\\sin\\theta',
      at(a) {
        return {
          x: [-180, 180],
          y: [-0.2, 1.2],
          axes: ['θ / °', 'E / Eₕ'],
          mark: a,
          lines: [
            ['E(θ)', energy],
            ['E₀', () => exact],
          ],
          stats: [
            ['E(θ)', energy(a)],
            ['E₀', exact],
            ['E(θ) − E₀', energy(a) - exact],
          ],
        };
      },
    },
    krr: {
      input: ['σ', 0.03, 0.8, 0.01, 0.19],
      nodes: ['ml-krr', 'ml-why', 'ml-hk', 'ml-fit'],
      formula: 'K_{ij}=e^{-(x_i-x_j)^2/(2\\sigma^2)},\\quad(K+0.001I)\\alpha=y',
      at(w) {
        const predict = regress(w);
        const mse = samples.reduce((s, [x, y]) => s + (y - predict(x)) ** 2, 0) / samples.length;
        return {
          x: [0, 1],
          y: [-0.6, 1.1],
          yt: [-0.5, 0, 0.5, 1],
          axes: ['x', 'ŷ'],
          points: samples,
          mark: 0.625,
          lines: [['KRR', predict]],
          stats: [
            ['λ', 0.001],
            ['RMSE', sqrt(mse)],
            ['ŷ(0.625)', predict(0.625)],
          ],
        };
      },
    },
  };
  const api = {
    models,
    enhancement,
    muPBE,
    muSol,
    radial,
    exchange,
    spin,
    erf,
    energy,
    exact,
    regress,
    samples,
  };
  if (typeof module !== 'undefined') module.exports = api;
  else root.XCModels = api;
})(globalThis);
