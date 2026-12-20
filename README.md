<div align="center">
<img width="118" height="118" src="assets/mark.png" alt="A pencil sketch of two density peaks rising from an open book">
<h1>E<sub>xc</sub> Atlas</h1>
<p><strong>A mathematical history of the exchange–correlation functional</strong><br>
Density functional theory from Thomas–Fermi to machine learning, 1927–2026</p>

<p><a href="https://felixjiashengfu.github.io/exc-functional-history/?lang=en"><strong>Open the atlas ↗</strong></a> &nbsp; · &nbsp; <a href="README.zh-CN.md">简体中文</a> &nbsp; · &nbsp; <a href="https://github.com/FelixJiashengFu/exc-functional-history/archive/refs/heads/main.zip">Offline ZIP</a></p>

<a href="https://github.com/FelixJiashengFu/exc-functional-history/actions/workflows/check.yml"><img alt="Build and browser tests" src="https://github.com/FelixJiashengFu/exc-functional-history/actions/workflows/check.yml/badge.svg?branch=main"></a>
<img alt="6 languages" src="https://img.shields.io/badge/languages-6-005ac7?style=flat-square">
<img alt="56 topics" src="https://img.shields.io/badge/topics-56-35569d?style=flat-square">
<img alt="42 derivations" src="https://img.shields.io/badge/derivations-42-006968?style=flat-square">
<img alt="8 interactive labs" src="https://img.shields.io/badge/labs-8-5e4a94?style=flat-square">

<a href="https://felixjiashengfu.github.io/exc-functional-history/?lang=en#pbe"><img src="docs/hero.png" alt="The PBE chapter on the dial, with neighbouring developments on either side" width="100%"></a>

[Read](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#setup) · [Search all topics](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=index) · [Lab](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=lab) · [Compare](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=compare) · [Papers](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=library)
</div>

## Start with one electron

Why does the Hartree energy of a single hydrogen atom come out positive when there is no second electron to repel it? [Work through the integral](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#hydrogen), then [change the nuclear charge](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=lab&lab=atom&p=1#hydrogen). Exact exchange cancels the full Hartree energy. Local spin-density exchange leaves a measurable residual on that same density.

This example illustrates the central question of the atlas. In Kohn–Sham density functional theory, what do we know about the term left after subtracting the noninteracting kinetic energy and classical electrostatic energy from the universal functional?

$$E_{xc}[\rho] = F[\rho] - T_s[\rho] - E_H[\rho]$$

| If you want to understand… | Start here | Test the idea |
|---|---|---|
| Why the density suffices | [Hohenberg–Kohn](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#hk) → [Levy](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#levy) → [Lieb](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#lieb) | [Invert a Kohn–Sham system](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#ksinv) |
| Why two hybrids both say 25% | [Adiabatic connection](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#ac) → [PBE0](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#pbe0) | [Compare PBE0 and HSE06](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=compare&pair=pbe0,hse#hse) |
| When fractional charges interpolate between neighbours | [PPLB](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#pplb) → [2024 Coulomb counterexample](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#convexity) | [Move an integer above the lower hull](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=lab&lab=charge#convexity) |
| How learning changes the problem | [Kernel regression](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#ml-krr) → [DM21](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#ml-dm21) → [Skala](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#ml-skala) | [Vary a Gaussian kernel](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=lab&lab=krr#ml-krr) |

## Explore a formula

[Open the exchange lab](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=lab&lab=enhance&p=1.5#pbe) and drag the marker to zero. Both PBE and PBEsol recover the uniform limit. Now increase the reduced gradient and watch how their different second-order coefficients change the curvature. Every experiment has a check question, links to the derivations and a CSV export of the curves.

<a href="https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=lab&lab=enhance#pbe"><img src="docs/lab.png" width="100%" alt="PBE and PBEsol exchange factors plotted against reduced gradient with numeric readouts and a self-check"></a>

| Experiment | What changes |
|---|---|
| [Exchange enhancement](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=lab&lab=enhance#pbe) | Compare LDA, PBE and PBEsol as the reduced gradient varies. |
| [Hydrogenic 1s](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=lab&lab=atom#hydrogen) | Follow the radial peak and the residual Hartree plus LSDA exchange energy. |
| [Spin scaling](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=lab&lab=spin#scaling) | Redistribute a uniform gas between spin channels at fixed density. |
| [Hybrid mixing](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=lab&lab=mixing#pbe0) | Integrate a model weight along the adiabatic connection. |
| [Range separation](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=lab&lab=range#hse) | Change the screening parameter of the Coulomb kernel. |
| [Convex envelope](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=lab&lab=charge#convexity) | Move a synthetic energy above and below a chord. |
| [One-qubit VQE](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=lab&lab=vqe#vqe) | Approach the smallest eigenvalue of a two-level Hamiltonian. |
| [Kernel ridge regression](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=lab&lab=krr#ml-krr) | Refit five synthetic samples and inspect an interpolation point. |

The last three are teaching models. The site runs no molecular simulation. Select 1s, 2pₓ or 3dₓᵧ in the header to see a slice of the hydrogen probability density at z = 0. Each surface is scaled separately for shape comparison.

## Read across seven routes

Drag the dial or use <kbd>←</kbd> and <kbd>→</kbd>. Select the route title for its contents. Use <kbd>/</kbd> or <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> to search. The index recognises variants such as `r²SCAN` and `r2scan`. The browser’s back button returns to the previous topic or filtered list.

Choose a route in the sidebar. On mobile, open it with the menu button at the top left. Select **42 Derivations** to see the 41 topics with worked steps. The Hohenberg–Kohn chapter includes two derivations. **Open lab** opens the experiment linked to the current topic, or the exchange experiment when no lab is linked.

<img src="docs/dial.gif" alt="Switching between the definitions, construction and machine learning routes" width="100%">

| Route | Topics | Selected stops |
|---|---:|---|
| [I · Foundations](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#setup) | 6 | HK, Kohn–Sham, hydrogenic 1s, constrained search and convex duality |
| [II · Representations](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#ac) | 4 | Adiabatic connection, Görling–Levy, PBE0, σ-functionals |
| [III · Constraints and limits](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#lo) | 8 | Lieb–Oxford, derivative discontinuities, scaling, SCE, optimal transport, convexity |
| [IV · Approximations](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#tf) | 15 | Thomas–Fermi, B3LYP, PBE, HSE06, vdW-DF and D3, B2PLYP, PBEsol, SCAN, r²SCAN, LAK, RSX |
| [V · Quantum computing](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#qc-why) | 8 | Fermion mappings, VQE, QPE, inversion, QMA hardness, embedding |
| [VI · Machine learning](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#ml-why) | 11 | Regression, differentiable KS, DM21, Skala, recent preprints and limits |
| [VII · Open problems](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#routes) | 4 | Overview, progress, open problems and citation notes |

<details>
<summary><b>See the route map and an example derivation</b></summary>
<p>Expand a derivation to inspect its numbered steps. The expand icon next to a displayed equation opens a larger view and the source LaTeX.</p>
<img src="docs/routes.png" alt="Route map with the questions behind the six research programmes" width="100%">
<img src="docs/derivation.png" alt="One-electron Hartree energy and the LSDA exchange residual" width="100%">
</details>

## Compare functionals and trace sources

Choose any two of **11 functional forms**. The [comparison](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=compare&pair=pbe0,hse#hse) distinguishes occupied and virtual orbitals, exchange by range and perturbative correlation. The linked papers explain the design choices. These inputs alone cannot establish an accuracy ranking.

<img src="docs/compare.png" alt="PBE0 and HSE06 with exchange fractions by range and links to the original papers" width="100%">

The [literature index](https://felixjiashengfu.github.io/exc-functional-history/?lang=en&view=library) contains **90 DOI records and 33 arXiv records**. Search by title, author, year or identifier. Export the matching set as BibTeX or copy a single entry. Journal and preprint versions can describe the same work. Additional sources without either identifier remain in the text.

## Six languages, offline

The reader follows the browser language. Switch among Chinese, English, German, Japanese, Russian and French without losing your topic. Bookmarks, read marks and preferences stay in browser storage. Copy a link to share a topic, filtered index, comparison or lab parameter. Personal bookmarks and read marks do not travel with the link.

<img src="docs/languages.png" alt="Headers in all six languages" width="100%">

<details>
<summary><b>Dark mode and mobile layouts</b></summary>
<table><tr>
<td width="60%"><img src="docs/dark.png" alt="DM21 in dark mode"></td>
<td><img src="docs/mobile.png" alt="Mobile reading and lab views"></td>
</tr></table>
</details>

[Download and extract the ZIP](https://github.com/FelixJiashengFu/exc-functional-history/archive/refs/heads/main.zip), then open `index.html`. Keep `assets/` and `content/` beside it. KaTeX and the webfonts are bundled. External publications require a connection. Links copied from a local file point to the public atlas.

## Contribute

```bash
git clone https://github.com/FelixJiashengFu/exc-functional-history.git
cd exc-functional-history
python3 build.py --strict
npm ci --ignore-scripts
npx playwright install chromium
npm test
```

- Edit `src/zh.html` for the canonical display equations. Other languages use `[[1]]`, `[[2]]` and so on within each topic. Inline mathematics is authored per language. `src/ui.*.json` holds labels and exercises.
- Edit `src/refs.json` for endnotes and `src/bibliography.json` for DOI and arXiv metadata. Each record must link to a topic.
- Edit `src/index.html` and `assets/` for the interface. `build.py` uses only the Python standard library and writes `index.html` and `content/*.js` with content-based versions. Commit these outputs. Normal builds allow a reported Chinese fallback. Strict builds require all six languages.
- `npm run check` validates structure, link targets, 6,881 formula occurrences across the six readers, the eight lab expressions and the numeric models. `npm test` also exercises the browser and visits all 56 topics in six languages at two widths.
- `npm run vendor` refreshes the bundled KaTeX, Source Serif 4 and IBM Plex Sans files and licences. Run the build afterwards. `npm run screenshots` captures the interface. Set `FFMPEG` to an FFmpeg executable to also record the dial.
- GitHub Pages serves the root of `main`. The [check workflow](.github/workflows/check.yml) verifies generated files and browser behaviour. It has read-only repository access.

Existing links such as [`?lang=fr#ml-skala`](https://felixjiashengfu.github.io/exc-functional-history/?lang=fr#ml-skala) and [`?theme=dark&embed=1#ml-2026`](https://felixjiashengfu.github.io/exc-functional-history/?theme=dark&embed=1#ml-2026) still work. A same-origin parent can send `{type:"exc-host", node:"pbe", lang:"en", theme:"dark"}` and receive `exc-state` with the topic, zero-based route and language.

### Scope and corrections

Atomic units throughout unless indicated. Some mathematical arguments are sketches. The [citation notes](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#audit) describe the checks. Metadata checks do not validate every conclusion, and the translations have not had independent native-speaker review. For a correction, [open an issue](https://github.com/FelixJiashengFu/exc-functional-history/issues) with the topic, language and supporting reference.
