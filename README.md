# A mathematical history of the exchange–correlation functional E<sub>xc</sub>[ρ]

**English** · [中文](#中文)

**Live site / 在线访问:** https://felixjiashengfu.github.io/exc-functional-history/

A single-page site that walks through the mathematics of the exchange–correlation functional of density functional theory, 1927 – 2026. Every exact result comes with its derivation written out step by step. Available in Chinese, English, German, Japanese, Russian and French.

The page is one rotating dial. Seven routes sit on it as seven sectors, each with its own timeline. Choosing a route turns the dial to that sector, and clicking a node shows that node's content in place, with no scrolling.

| Route | Topic | Nodes |
|---|---|---|
| I | Existence and rigorous definition | notation, Hohenberg–Kohn, Kohn–Sham, Levy constrained search, Lieb functional |
| II | Exact representation | adiabatic connection, Görling–Levy, the 1/4 in hybrids |
| III | Inequalities, scaling and limits | Lieb–Oxford, derivative discontinuity, coordinate scaling, list of constraints, SCE, fractional charge and spin, optimal transport |
| IV | Construction from constraints | Thomas–Fermi, Dirac exchange, LDA correlation, self-interaction correction, PBE, Jacob's ladder, SCAN, r²SCAN, RSX-r²SCAN |
| V | Quantum computing | Jordan–Wigner and Bravyi–Kitaev, VQE, phase estimation, Kohn–Sham inversion, QMA-hardness, recent papers |
| VI | Machine-learned functionals | regression framing, least-squares pre-history, kernel ridge regression, learning the HK map, neural functionals, differentiable Kohn–Sham, DM21, constraints built into networks, Skala, what cannot be guaranteed |
| VII | Big picture | the four routes, status table, open problems, citation check |

Scope: routes I–IV follow the mathematical and exact-constraint line. Route V covers quantum computing, and route VI covers machine-learned functionals from the 1996 neural-network potential to Skala 1.1, again with derivations.

## View it

Open `index.html` in a browser. Nothing needs to be installed or served: content is loaded with plain `<script>` tags, so it also works from `file://`. KaTeX and the fonts come from public CDNs, so the first load needs a network connection.

The live site is served by GitHub Pages from the `gh-pages` branch, which is kept identical to `main`. After a change, push both: `git push origin main main:gh-pages`.

Links: `index.html#pbe` opens a node directly, `?lang=de` forces a language (`zh`, `en`, `de`, `ja`, `ru`, `fr`). Without it the page follows the browser language.

## Layout

```
index.html            built page (copied from src/index.html)
content/shared.js     route layout and references (language-neutral)
content/<lang>.js     text of the 46 sections plus UI strings, built
src/zh.html           canonical source; holds every display formula
src/<lang>.html       translations
src/ui.<lang>.json    UI strings and short node labels
src/refs.json         references per section
src/index.html        the page shell: CSS and the dial
build.py, check.js    build and formula validation
```

## Edit and rebuild

```
python3 build.py                  # src/ -> index.html + content/
npm install katex && node check.js   # every formula must parse
```

Chinese is the canonical text. A translation does not repeat display formulas. It refers to the n-th display formula of the same section as `[[n]]`, so all six languages always show identical mathematics. `build.py` checks that the tokens, list items, table rows and internal links of every translation line up with the Chinese source, and stops with a non-zero exit code if they do not.

## Accuracy

Passages labelled "sketch" or "argument" are not complete proofs. The last node of route VII ("Citation check") states which references were verified online and which were taken from standard bibliographic records without being checked one by one. Corrections are welcome through issues.

---

## 中文

一个单页网站，讲密度泛函理论里交换－相关泛函 E<sub>xc</sub>[ρ] 的数学研究史（1927 – 2026）。每个精确结果都把推导一步步写出来。支持中文、英语、德语、日语、俄语、法语六种语言切换。

整个页面是一只转盘。七条路线是转盘上的七个扇区，各有自己的时间轴。选一条路线，转盘就转到那个扇区；点一个节点，下面就只显示这个节点的内容，页面不会滚动。

| 路线 | 主题 | 节点 |
|---|---|---|
| I | 存在性与严格定义 | 记号、Hohenberg–Kohn、Kohn–Sham、Levy 约束搜索、Lieb 泛函 |
| II | 精确表示 | 绝热连接、Görling–Levy、杂化泛函的 1/4 |
| III | 不等式、标度与极限 | Lieb–Oxford、导数不连续性、坐标标度、约束清单、SCE、分数电荷与自旋、最优传输 |
| IV | 约束满足的构造 | Thomas–Fermi、Dirac 交换、LDA 关联、自相互作用修正、PBE、Jacob 天梯、SCAN、r²SCAN、RSX-r²SCAN |
| V | 量子计算 | Jordan–Wigner 与 Bravyi–Kitaev、VQE、相位估计、Kohn–Sham 反演、QMA 困难性、近年论文 |
| VI | 机器学习泛函 | 回归问题、最小二乘前史、核岭回归、学 HK 映射、神经网络泛函、可微 Kohn–Sham、DM21、把约束写进网络、Skala、保证不了什么 |
| VII | 全景 | 四条路线、进度表、未解问题、引用核对 |

范围：路线 I 至 IV 走数学与精确约束这条主线。路线 V 讲量子计算，路线 VI 讲机器学习泛函，从 1996 年的神经网络势一直到 Skala 1.1，同样带推导。

### 怎么看

用浏览器直接打开 `index.html` 即可，不需要安装或起服务。内容用普通的 `<script>` 标签加载，所以 `file://` 下也能用。KaTeX 和字体来自公共 CDN，首次打开需要联网。

在线站点由 GitHub Pages 从 `gh-pages` 分支发布，该分支与 `main` 保持一致。改动后两个分支一起推：`git push origin main main:gh-pages`。

链接：`index.html#pbe` 直接打开某个节点，`?lang=de` 指定语言（`zh`、`en`、`de`、`ja`、`ru`、`fr`）。不指定时跟随浏览器语言。

### 怎么改

```
python3 build.py                  # src/ -> index.html + content/
npm install katex && node check.js   # 所有公式都要能解析
```

中文是基准文本。译文不重复行间公式，而是用 `[[n]]` 引用同一节的第 n 个行间公式，所以六种语言的数学内容永远一致。`build.py` 会检查每种译文的公式标记、列表项、表格行和内部链接是否与中文对齐，对不上就以非零状态退出。

### 准确性

标明「骨架」或「论证」的地方不是完整证明。路线 VII 的最后一个节点「引用核对」写明了哪些文献经过在线核实，哪些来自标准文献记录而未逐条验证。发现错误欢迎提 issue。
