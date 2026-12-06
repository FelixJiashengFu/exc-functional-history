<div align="center">

<h1>A mathematical history of the<br>exchange–correlation functional E<sub>xc</sub>[ρ]</h1>

<p><b>1927 – 2026 · the missing piece of density functional theory</b><br>
Seven routes, seven timelines, one rotating dial. Every exact result comes with its derivation, step by step.</p>

<p>
  <a href="https://felixjiashengfu.github.io/exc-functional-history/"><img alt="live site" src="https://img.shields.io/badge/live%20site-open-2a47a8?style=flat-square"></a>
  <img alt="languages" src="https://img.shields.io/badge/languages-6-6d3aa0?style=flat-square">
  <img alt="routes" src="https://img.shields.io/badge/routes-7-a3264c?style=flat-square">
  <img alt="sections" src="https://img.shields.io/badge/sections-49-95580a?style=flat-square">
  <img alt="formulas" src="https://img.shields.io/badge/formulas-6586%20checked%20with%20KaTeX-0f7466?style=flat-square">
  <img alt="runtime dependencies" src="https://img.shields.io/badge/runtime%20dependencies-none-3c7a1e?style=flat-square">
</p>

<p><b>English</b> · <a href="README.zh-CN.md">简体中文</a></p>

<a href="https://felixjiashengfu.github.io/exc-functional-history/"><img src="docs/hero.png" alt="The site opened at the PBE node of route IV" width="880"></a>

<p><a href="https://felixjiashengfu.github.io/exc-functional-history/"><b>Open the live site →</b></a></p>

</div>

## What this is

Density functional theory is exact in principle. Everything that makes it approximate in practice is packed into one term, the exchange–correlation functional $E_{xc}[\rho]$, whose existence was proved in 1964 and whose explicit form nobody has. This site follows a century of mathematics aimed at that one object: what kind of thing it is, what exact formulas represent it, which inequalities and limits it must obey, how approximations are built from those constraints, and what quantum computers and machine learning change.

It is a single page with no framework and nothing to install. The text is available in Chinese, English, German, Japanese, Russian and French, and all six show the same mathematics.

## The dial

<div align="center">
<img src="docs/dial.gif" alt="The dial turning from route I to route IV, then to route VI and back" width="820">
</div>

The whole page is one dial. The seven routes are seven sectors on it, each with its own timeline. Choosing a route turns the dial to that sector. Clicking a node shows that node in place, so the page never scrolls away from where you are. The dial can also be dragged, or stepped with the <kbd>←</kbd> and <kbd>→</kbd> keys.

## Seven routes, 49 nodes

| | Route | The question it asks | Nodes |
|:-:|---|---|---|
| **I** | Existence and rigorous definition | What kind of mathematical object is $F[\rho]$, where is it defined, and how regular is it? | Notation · Hohenberg–Kohn theorem · Kohn–Sham equations · Levy constrained search · Lieb functional |
| **II** | Exact representation | Can $E_{xc}$ be written as an exact formula that can be approached step by step? | Adiabatic connection · Görling–Levy perturbation theory · The 1/4 in hybrids · Rung 5 & σ-functionals |
| **III** | Inequalities, scaling and limits | Without knowing the functional itself, what must it satisfy, and what does it equal in extreme cases? | Lieb–Oxford bound · Derivative discontinuity · Coordinate scaling · List of constraints · Strictly correlated electrons · Fractional charge and spin · Optimal transport |
| **IV** | Construction from constraints | Taking the first three routes as a design specification, how good an approximation can be built? | Thomas–Fermi · Dirac exchange · LDA correlation · Self-interaction correction · PBE · Jacob's ladder · SCAN · r²SCAN · LAK · RSX-r²SCAN |
| **V** | Quantum computing | What if we skip the formula and just compute $E_{xc}$ directly? | Two goals · Jordan–Wigner and Bravyi–Kitaev mappings · VQE · Phase estimation · Kohn–Sham inversion · QMA-hardness · Recent papers · Division of labour |
| **VI** | Machine-learned functionals | If no formula can be written down, can data pick one out within the bounds the constraints set? | A regression problem · Before deep learning · Kernel ridge regression · Learning the HK map · Neural functionals · Differentiable Kohn–Sham · DM21 · Constraints built in · Skala · Late 2026 frontiers · No guarantees |
| **VII** | The big picture and open problems | Where does each route stand, and what is still open? | Four routes · Status table · Open problems · Citation check |

<br>

<div align="center">
<img src="docs/routes.png" alt="The overview node, with one card per route" width="720">
</div>

## What you get on each node

### Derivations written out in full

Each exact result has a collapsible derivation that goes from the starting definition to the final formula in numbered steps, with nothing left as an exercise. There are 35 of these. Below are the first three of the five steps from the Hartree–Fock exchange integral to Dirac's $\rho^{4/3}$.

<div align="center">
<img src="docs/derivation.png" alt="Step-by-step derivation of the Dirac exchange energy" width="760">
</div>

### Six languages, identical mathematics

Chinese is the canonical text. A translation never repeats a display formula. It points to the n-th display formula of the same section, so the six languages cannot drift apart in their mathematics. The page follows the browser language, and the switch at the top right changes it without leaving the current node.

<div align="center">
<img src="docs/languages.png" alt="The same site in Chinese, English, German, Japanese, Russian and French" width="100%">
</div>

### Dark mode and small screens

The page follows the system colour scheme and reflows for phones.

<table>
<tr>
<td width="62%"><img src="docs/dark.png" alt="Dark mode at the DM21 node of the machine-learning route"></td>
<td width="38%"><img src="docs/mobile.png" alt="The site on a phone, in light and dark mode"></td>
</tr>
</table>

### Deep links

| Link | Effect |
|---|---|
| [`…/#pbe`](https://felixjiashengfu.github.io/exc-functional-history/#pbe) | opens a node directly |
| [`…/?lang=de`](https://felixjiashengfu.github.io/exc-functional-history/?lang=de) | forces a language: `zh`, `en`, `de`, `ja`, `ru`, `fr` |
| [`…/?lang=fr#ml-skala`](https://felixjiashengfu.github.io/exc-functional-history/?lang=fr#ml-skala) | both at once |
| [`…/?theme=dark&embed=1#ml-2026`](https://felixjiashengfu.github.io/exc-functional-history/?theme=dark&embed=1#ml-2026) | force dark/light theme and compact iframe embed mode |

## Run it locally

```bash
git clone https://github.com/FelixJiashengFu/exc-functional-history.git
cd exc-functional-history
open index.html        # or double-click it; on Linux: xdg-open index.html
```

Nothing needs to be installed or served. Content is loaded with plain `<script>` tags, so the page also works from `file://`. KaTeX and the fonts come from public CDNs, so the first load needs a network connection.

## How it is built

```mermaid
flowchart LR
  zh["src/zh.html<br/>canonical text, all display formulas"] --> build
  tr["src/&lt;lang&gt;.html<br/>translations, formulas as [[n]]"] --> build
  ui["src/ui.&lt;lang&gt;.json<br/>src/refs.json"] --> build
  shell["src/index.html<br/>CSS and the dial"] --> build
  build(["python3 build.py"]) --> out["index.html<br/>content/shared.js<br/>content/&lt;lang&gt;.js"]
  build --> maths[".build/maths.json"]
  maths --> check(["node check.js<br/>KaTeX parses every formula"])
```

```
index.html            built page (copied from src/index.html)
content/shared.js     route layout and references (language-neutral)
content/<lang>.js     text of the 49 sections plus UI strings, built
src/zh.html           canonical source; holds every display formula
src/<lang>.html       translations
src/ui.<lang>.json    UI strings and short node labels
src/refs.json         references per section
src/index.html        the page shell: CSS and the dial
build.py, check.js    build and formula validation
docs/                 screenshots used in this README
```

### Edit and rebuild

```bash
python3 build.py                       # src/ -> index.html + content/   (standard library only)
npm install katex && node check.js     # every formula must parse
```

`build.py` checks that the formula tokens, list items, table rows and internal links of every translation line up with the Chinese source, and that no untranslated Chinese is left in the English, German, Russian and French text. It stops with a non-zero exit code if anything is off. A section that is missing from a translation falls back to the Chinese text and is reported, so new material can ship in Chinese first.

### Add a language

1. Add `src/<lang>.html` and `src/ui.<lang>.json`, following an existing pair.
2. In `build.py`, add the code to the language list and give each entry of `FT` (the words that appear inside formulas) a translation.
3. In `src/index.html`, add the button to the language bar and the code to the `LANGS` pattern.
4. Rebuild and run the check.

### Deploy

GitHub Pages serves the `gh-pages` branch, which is kept identical to `main`:

```bash
git push origin main main:gh-pages
```

## Accuracy

Atomic units are used throughout. Passages labelled "sketch" or "argument" are not complete proofs; for those, read the original papers, which the nodes cite. The last node of route VII, [Citation check](https://felixjiashengfu.github.io/exc-functional-history/?lang=en#audit), states which references were verified online and which were taken from standard bibliographic records without being checked one by one. The translations were not reviewed by native speakers.

Corrections are welcome: please [open an issue](https://github.com/FelixJiashengFu/exc-functional-history/issues).
