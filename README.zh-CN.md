<div align="center">

<h1>交换－相关泛函 E<sub>xc</sub>[ρ] 的数学研究史</h1>

<p><b>1927 – 2026 · 密度泛函理论里缺的那块拼图</b><br>
七条路线，七段时间轴，装在同一只转盘上。每个精确结果都把推导一步步写出来。</p>

<p>
  <a href="https://felixjiashengfu.github.io/exc-functional-history/"><img alt="在线访问" src="https://img.shields.io/badge/%E5%9C%A8%E7%BA%BF%E8%AE%BF%E9%97%AE-%E6%89%93%E5%BC%80-2a47a8?style=flat-square"></a>
  <img alt="语言" src="https://img.shields.io/badge/%E8%AF%AD%E8%A8%80-6-6d3aa0?style=flat-square">
  <img alt="路线" src="https://img.shields.io/badge/%E8%B7%AF%E7%BA%BF-7-a3264c?style=flat-square">
  <img alt="节点" src="https://img.shields.io/badge/%E8%8A%82%E7%82%B9-49-95580a?style=flat-square">
  <img alt="公式" src="https://img.shields.io/badge/%E5%85%AC%E5%BC%8F-6586%20%E6%9D%A1%E7%BB%8F%20KaTeX%20%E6%A0%A1%E9%AA%8C-0f7466?style=flat-square">
  <img alt="运行依赖" src="https://img.shields.io/badge/%E8%BF%90%E8%A1%8C%E4%BE%9D%E8%B5%96-%E6%97%A0-3c7a1e?style=flat-square">
</p>

<p><a href="README.md">English</a> · <b>简体中文</b></p>

<a href="https://felixjiashengfu.github.io/exc-functional-history/?lang=zh"><img src="docs/hero.zh.png" alt="网站停在路线 IV 的 PBE 节点" width="880"></a>

<p><a href="https://felixjiashengfu.github.io/exc-functional-history/?lang=zh"><b>打开在线网站 →</b></a></p>

</div>

## 这是什么

密度泛函理论在原则上是精确的。它在实际计算中的全部近似都压在一项上，也就是交换－相关泛函 $E_{xc}[\rho]$：1964 年就证明了它存在，可是至今没人写得出它的显式表达式。这个网站讲的是近一百年里围绕这一个对象的数学：它到底是什么数学对象，有哪些精确公式能表示它，它必须满足哪些不等式和极限，人们怎样从这些约束出发构造近似，以及量子计算和机器学习带来了什么。

整个网站只有一个页面，不依赖任何前端框架，也不用安装什么，打开就能看。正文有中文、英语、德语、日语、俄语、法语六种语言，六种语言显示的数学公式完全相同。

## 转盘

<div align="center">
<img src="docs/dial.zh.gif" alt="转盘从路线 I 转到路线 IV，再转到路线 VI，然后转回来" width="820">
</div>

整个页面是一只转盘。七条路线是转盘上的七个扇区，各有自己的时间轴。选一条路线，转盘就转到那个扇区。点一个节点，内容就地显示，页面不会滚走。转盘也可以用鼠标拖，或者用 <kbd>←</kbd> <kbd>→</kbd> 键一格一格走。

## 七条路线，49 个节点

| | 路线 | 它问的问题 | 节点 |
|:-:|---|---|---|
| **I** | 存在性与严格定义 | $F[\rho]$ 到底是什么数学对象，定义在哪，有什么正则性？ | 记号与定义 · Hohenberg–Kohn 定理 · Kohn–Sham 方程 · Levy 约束搜索 · Lieb 泛函 |
| **II** | 精确表示 | 能否把 $E_{xc}$ 写成某个可以逐步逼近的精确公式？ | 绝热连接 · Görling–Levy 微扰论 · 杂化泛函的 1/4 · 第五级与 σ-泛函 |
| **III** | 不等式、标度与极限 | 不知道泛函本身，能否知道它必须满足什么，以及它在极端情形下等于什么？ | Lieb–Oxford 界 · 导数不连续性 · 坐标标度 · 约束清单 · 严格关联电子 · 分数电荷与自旋 · 最优传输 |
| **IV** | 约束满足的构造 | 把前三条路线的结论当作设计规范，能造出多好的近似？ | Thomas–Fermi · Dirac 交换 · LDA 关联能 · 自相互作用修正 · PBE · Jacob 天梯 · SCAN · r²SCAN · LAK · RSX-r²SCAN |
| **V** | 量子计算 | 不写公式，直接把 $E_{xc}$ 算出来行不行？ | 两个目标 · Jordan–Wigner 与 Bravyi–Kitaev 映射 · VQE · 相位估计 · Kohn–Sham 反演 · QMA 困难性 · 近期代表论文 · 三方分工 |
| **VI** | 机器学习泛函 | 写不出公式，能不能让数据在约束划定的范围内把它挑出来？ | 回归问题 · 拟合前史 · 核岭回归 · 学 HK 映射 · 神经网络泛函 · 可微 Kohn–Sham · DM21 · 约束写进网络 · Skala · 2026 年末前沿 · 保证不了什么 |
| **VII** | 全景与未解问题 | 每条路线走到了哪一步，还剩什么没解决？ | 四条路线 · 进度表 · 未解问题 · 引用核对 |

<br>

<div align="center">
<img src="docs/routes.zh.png" alt="总览节点，每条路线一张卡片" width="720">
</div>

## 每个节点里有什么

### 完整写出的推导

每个精确结果都带一段可以折叠的推导，从起点的定义一步一步编号写到最后的公式，不留“读者自证”。这样的推导一共 35 段。下图是从 Hartree–Fock 交换积分推到 Dirac 的 $\rho^{4/3}$ 那五步里的前三步。

<div align="center">
<img src="docs/derivation.zh.png" alt="Dirac 交换能的逐步推导" width="760">
</div>

### 六种语言，同一套公式

中文是基准文本。译文从不重抄行间公式，只写“本节第 n 个行间公式”，所以六种语言的数学内容不可能各改各的。页面默认跟随浏览器语言，右上角可以随时切换，切换后仍停在当前节点。

<div align="center">
<img src="docs/languages.png" alt="同一个网站的中文、英语、德语、日语、俄语、法语界面" width="100%">
</div>

### 深色模式与手机

页面跟随系统的深浅色设置，在手机上会重新排版。

<table>
<tr>
<td width="62%"><img src="docs/dark.png" alt="深色模式下机器学习路线的 DM21 节点"></td>
<td width="38%"><img src="docs/mobile.png" alt="手机上的浅色和深色界面"></td>
</tr>
</table>

### 直达链接

| 链接 | 作用 |
|---|---|
| [`…/#pbe`](https://felixjiashengfu.github.io/exc-functional-history/#pbe) | 直接打开某个节点 |
| [`…/?lang=zh`](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh) | 指定语言：`zh`、`en`、`de`、`ja`、`ru`、`fr` |
| [`…/?lang=zh#ml-skala`](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#ml-skala) | 两者一起用 |
| [`…/?theme=dark&embed=1#ml-2026`](https://felixjiashengfu.github.io/exc-functional-history/?theme=dark&embed=1#ml-2026) | 指定深浅色与紧凑嵌入模式 |

## 在本地打开

```bash
git clone https://github.com/FelixJiashengFu/exc-functional-history.git
cd exc-functional-history
open index.html        # 或者直接双击；Linux 上用 xdg-open index.html
```

不用安装任何东西，也不用起服务器。内容用普通的 `<script>` 标签加载，所以从 `file://` 打开也能用。KaTeX 和字体来自公共 CDN，第一次打开需要联网。

## 构建方式

```mermaid
flowchart LR
  zh["src/zh.html<br/>基准文本，全部行间公式"] --> build
  tr["src/&lt;lang&gt;.html<br/>译文，公式写作 [[n]]"] --> build
  ui["src/ui.&lt;lang&gt;.json<br/>src/refs.json"] --> build
  shell["src/index.html<br/>样式与转盘"] --> build
  build(["python3 build.py"]) --> out["index.html<br/>content/shared.js<br/>content/&lt;lang&gt;.js"]
  build --> maths[".build/maths.json"]
  maths --> check(["node check.js<br/>KaTeX 逐条解析公式"])
```

```
index.html            构建产物（由 src/index.html 复制而来）
content/shared.js     路线布局和参考文献（与语言无关）
content/<lang>.js     49 节正文和界面文字，构建产物
src/zh.html           基准源文件，包含全部行间公式
src/<lang>.html       各语言译文
src/ui.<lang>.json    界面文字和节点短标签
src/refs.json         每节的参考文献
src/index.html        页面外壳：样式和转盘
build.py, check.js    构建脚本和公式校验
docs/                 本说明用到的截图
```

### 修改与重新构建

```bash
python3 build.py                       # src/ -> index.html + content/（只用标准库）
npm install katex && node check.js     # 所有公式都必须能解析
```

`build.py` 会检查每种译文的公式标记、列表项、表格行和内部链接是否与中文源文件一一对应，还会检查英、德、俄、法四种译文里有没有漏掉没翻的中文。有任何一处对不上，它就以非零退出码停下。某种语言缺某一节时，会先用中文原文顶上并打印提示，所以新内容可以先上中文、再补译文。

### 新增一种语言

1. 仿照现有的一对文件，添加 `src/<lang>.html` 和 `src/ui.<lang>.json`。
2. 在 `build.py` 的语言列表里加上语言代码，并给 `FT`（公式内部出现的文字）的每一条补上译文。
3. 在 `src/index.html` 的语言栏里加一个按钮，并把语言代码加进 `LANGS` 正则。
4. 重新构建并运行校验。

### 部署

GitHub Pages 发布的是 `gh-pages` 分支，它始终与 `main` 保持一致：

```bash
git push origin main main:gh-pages
```

## 准确性

全文使用原子单位。标明「骨架」或「论证」的段落不是完整证明，完整证明请读原始论文，相关节点都列出了文献。路线 VII 的最后一个节点[“引用核对”](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#audit)写明了哪些文献在线核实过，哪些取自常见书目记录而没有逐条核对。各语言译文没有经过母语者审校。

欢迎纠错，请[提交 issue](https://github.com/FelixJiashengFu/exc-functional-history/issues)。
