<div align="center">
<img width="118" height="118" src="assets/mark.png" alt="翻开的图册与电子密度双峰素描">
<h1>E<sub>xc</sub> Atlas</h1>
<p><strong>交换－相关泛函的数学研究史</strong><br>
从 Thomas–Fermi 到机器学习泛函，1927–2026</p>

<p><a href="https://felixjiashengfu.github.io/exc-functional-history/?lang=zh"><strong>打开中文版 ↗</strong></a> &nbsp; · &nbsp; <a href="README.md">English</a> &nbsp; · &nbsp; <a href="https://github.com/FelixJiashengFu/exc-functional-history/archive/refs/heads/main.zip">下载离线版</a></p>

<a href="https://github.com/FelixJiashengFu/exc-functional-history/actions/workflows/check.yml"><img alt="构建与浏览器测试" src="https://github.com/FelixJiashengFu/exc-functional-history/actions/workflows/check.yml/badge.svg?branch=main"></a>
<img alt="六种语言" src="https://img.shields.io/badge/语言-6-005ac7?style=flat-square">
<img alt="56 个节点" src="https://img.shields.io/badge/节点-56-35569d?style=flat-square">
<img alt="42 段推导" src="https://img.shields.io/badge/推导-42-006968?style=flat-square">
<img alt="八个交互实验" src="https://img.shields.io/badge/交互实验-8-5e4a94?style=flat-square">

<a href="https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#pbe"><img src="docs/hero.zh.png" alt="转盘停在 1996 年的 PBE 节点，正文讲解如何用精确约束确定参数" width="100%"></a>

[阅读](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#setup) · [全文索引](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=index) · [交互实验](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=lab) · [泛函对照](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=compare) · [文献库](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=library)
</div>

## 从一个电子开始

氢原子只有一个电子，为什么还能算出正的 Hartree 能？先[手算一次积分](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#hydrogen)，再[把核电荷从 1 调到 2](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=lab&lab=atom&p=1#hydrogen)。精确交换恰好抵消整个 Hartree 能。把同一份密度代入局域自旋密度近似的交换项，还会剩下一小段能量。

这个例子引出全站的主线。在 Kohn–Sham 密度泛函理论里，把无相互作用动能和经典静电能从普适泛函里扣掉，剩下的部分有哪些已知的数学性质？

$$E_{xc}[\rho] = F[\rho] - T_s[\rho] - E_H[\rho]$$

| 想弄清的问题 | 推荐阅读顺序 | 动手验证 |
|---|---|---|
| 为什么知道密度就够了？ | [Hohenberg–Kohn](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#hk) → [Levy 约束搜索](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#levy) → [Lieb 泛函](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#lieb) | [看怎样从密度反演出势](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#ksinv) |
| 两种泛函里的 25% 含义相同吗？ | [绝热连接](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#ac) → [PBE0](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#pbe0) | [并排看 PBE0 和 HSE06](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=compare&pair=pbe0,hse#hse) |
| 分数电子数一定连接相邻整数点吗？ | [PPLB](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#pplb) → [2024 年库仑体系反例](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#convexity) | [把整数点移到下凸包上方](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=lab&lab=charge#convexity) |
| 机器学习改变了什么？ | [核岭回归](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#ml-krr) → [DM21](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#ml-dm21) → [Skala](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#ml-skala) | [改变高斯核宽度](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=lab&lab=krr#ml-krr) |

## 让公式动起来

打开[交换增强因子实验](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=lab&lab=enhance&p=1.5#pbe)，先把标记拖到零，看 PBE 和 PBEsol 回到同一个均匀极限。再逐渐增大约化梯度，观察两种二阶系数怎样改变曲率。每个实验都有自测题、解答、推导入口和 CSV 数据导出。

<a href="https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=lab&lab=enhance#pbe"><img src="docs/lab.zh.png" width="100%" alt="交换增强因子的三条曲线、实时读数和自测题反馈"></a>

| 交互实验 | 可以观察什么 |
|---|---|
| [交换增强因子](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=lab&lab=enhance#pbe) | 约化梯度相同，LDA、PBE 和 PBEsol 的增强因子相差多少？ |
| [类氢离子 1s](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=lab&lab=atom#hydrogen) | 核电荷增大时，径向概率峰和 LSDA 交换残差怎样变化？ |
| [自旋标度](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=lab&lab=spin#scaling) | 总密度固定时，改变两种自旋的比例会怎样？ |
| [杂化比例](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=lab&lab=mixing#pbe0) | 绝热连接上的一块面积为什么给出 1/4？ |
| [短程与长程](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=lab&lab=range#hse) | 屏蔽参数如何把库仑核分成两项？ |
| [能量下凸包](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=lab&lab=charge#convexity) | 什么时候系综会跳过一个整数电子数？ |
| [单比特 VQE](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=lab&lab=vqe#vqe) | 改变旋转角，能否逼近二能级哈密顿量的最低本征值？ |
| [核岭回归](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=lab&lab=krr#ml-krr) | 五个合成样本拟合得很准，点与点之间的预测就可信吗？ |

最后三项采用教学模型。网站不执行真实分子计算。页首的曲面展示氢原子轨道在 z = 0 平面上的概率密度。点选 1s、2pₓ 或 3dₓᵧ 即可切换。每幅图单独缩放，适合比较形状。

## 一只转盘，七条路线

横向拖动转盘，或用 <kbd>←</kbd> <kbd>→</kbd> 逐节阅读。点路线标题打开本路线目录。按 <kbd>/</kbd> 或 <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> 搜索正文、作者、公式和文献。索引可以识别 `r²SCAN` 和 `r2scan` 等不同写法。浏览器返回键可以回到之前的节点或筛选结果。

在侧栏选择研究路线。手机上点左上角的菜单按钮即可打开侧栏。点击页首的「42 逐步推导」可筛出 41 个含推导的章节，其中 Hohenberg–Kohn 定理一章包含两段推导。点击「进入实验」可打开与当前章节相关的实验。没有配套实验的章节默认打开交换增强因子。

<img src="docs/dial.zh.gif" alt="转盘从存在与定义转到泛函构造、机器学习，再回到第一条路线" width="100%">

| 路线 | 节点 | 代表内容 |
|---|---:|---|
| [I · 存在与定义](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#setup) | 6 | HK 定理、Kohn–Sham、类氢离子、约束搜索、凸对偶 |
| [II · 精确表示](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#ac) | 4 | 绝热连接、Görling–Levy 微扰论、PBE0、σ-泛函 |
| [III · 约束与极限](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#lo) | 8 | Lieb–Oxford、导数不连续性、标度、严格关联电子、最优传输、能量凸性 |
| [IV · 泛函构造](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#tf) | 15 | Thomas–Fermi、B3LYP、PBE、HSE06、vdW-DF 与 D3、B2PLYP、PBEsol、SCAN、r²SCAN、LAK、RSX |
| [V · 量子计算](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#qc-why) | 8 | 费米子映射、VQE、QPE、KS 反演、QMA 困难性、量子嵌入 |
| [VI · 机器学习](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#ml-why) | 11 | 回归、可微 KS、DM21、Skala、近期预印本和适用边界 |
| [VII · 全景与未解](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#routes) | 4 | 路线总览、研究进度、开放问题、引用核对 |

<details>
<summary><b>查看路线总览和一段完整推导</b></summary>
<p>展开推导可逐步检查计算。点行间公式右侧的放大按钮，可以缩放公式、检查源码和复制 LaTeX。</p>
<img src="docs/routes.zh.png" alt="六条研究路线各自的问题和工具" width="100%">
<img src="docs/derivation.zh.png" alt="类氢离子的 Hartree 能及 LSDA 交换残差推导" width="100%">
</details>

## 对照泛函，追溯论文

从 **11 种泛函形式**中任选两种，[对照](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=compare&pair=pbe0,hse#hse)输入量、不同距离上的 Fock 交换比例和二阶微扰关联。每列都能跳转到推导和原始论文。仅凭这些输入无法判断哪种泛函在特定体系上更准确。

<img src="docs/compare.zh.png" alt="PBE0 与 HSE06 的作用距离、输入量和原始论文" width="100%">

[文献库](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh&view=library)收录 **90 条 DOI 记录和 33 条 arXiv 记录**。可以按论文名、作者、年份和编号查找，复制单条 BibTeX 或导出全部筛选结果。预印本与期刊版可能对应同一项研究。未列出这两类编号的资料仍保留在相应正文里。

## 六种语言与离线阅读

网站默认跟随浏览器语言。在中文、英语、德语、日语、俄语、法语之间切换会保留当前节点。收藏、已读标记和偏好保存在本机浏览器里。分享链接可还原节点、筛选、泛函组合或实验参数，个人收藏和已读记录不会随链接传出。

<img src="docs/languages.png" alt="六种语言的网页实机截图" width="100%">

<details>
<summary><b>深色模式和手机界面</b></summary>
<table><tr>
<td width="60%"><img src="docs/dark.zh.png" alt="深色模式下的 DM21 讲解"></td>
<td><img src="docs/mobile.png" alt="手机上的阅读与实验页面"></td>
</tr></table>
</details>

[下载并解压 ZIP](https://github.com/FelixJiashengFu/exc-functional-history/archive/refs/heads/main.zip)，双击 `index.html` 即可。保留同级的 `assets/` 和 `content/` 文件夹。KaTeX 和网页字体随站点提供，首次打开也能离线排版。访问外部论文仍需联网。从本地页面复制的分享链接指向公开站点。

## 编辑和验证

```bash
git clone https://github.com/FelixJiashengFu/exc-functional-history.git
cd exc-functional-history
python3 build.py --strict
npm ci --ignore-scripts
npx playwright install chromium
npm test
```

- `src/zh.html` 存放基准正文和全部行间公式。译文用 `[[1]]`、`[[2]]` 等标记引用本节行间公式。行内数学由各语言分别编写。界面和自测文字位于 `src/ui.*.json`。
- `src/refs.json` 存放文末参考文献，`src/bibliography.json` 保存 DOI 与 arXiv 元数据。每条书目都应能回到正文。
- 页面模板和交互代码位于 `src/index.html` 与 `assets/`。`build.py` 仅用 Python 标准库，生成带内容版本号的 `index.html` 和 `content/*.js`。这些产物需要一并提交。默认构建可在缺译时提示并回退中文，严格模式要求六语完整。
- `npm run check` 校验结构、链接、六语正文和界面中共 6,881 处公式、八个实验的公式及数值模型。`npm test` 还会在浏览器中验证交互，并以两种宽度遍历六种语言的 56 个节点。
- `npm run vendor` 更新本地 KaTeX、Source Serif 4、IBM Plex Sans 及其许可文件，之后需重新构建。`npm run screenshots` 生成界面截图。把 `FFMPEG` 指向 FFmpeg 可执行文件即可同时录制转盘动图。
- GitHub Pages 从 `main` 根目录发布。[检查工作流](.github/workflows/check.yml)验证构建产物和浏览器行为，仓库权限为只读。

原有的 [`?lang=zh#ml-skala`](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#ml-skala) 和 [`?theme=dark&embed=1#ml-2026`](https://felixjiashengfu.github.io/exc-functional-history/?theme=dark&embed=1#ml-2026) 链接继续可用。同源父页面可以发送 `{type:"exc-host", node:"pbe", lang:"zh", theme:"dark"}`，从 `exc-state` 收到当前节点、从零开始的路线编号和语言。

### 准确性和勘误

除特别说明外均采用原子单位。部分论证只给出证明思路。[引用核对说明](https://felixjiashengfu.github.io/exc-functional-history/?lang=zh#audit)列出核对范围。书目元数据核对无法替代对论文结论的复核。各语言译文尚未经过独立母语审校。如有勘误，请在 [Issue](https://github.com/FelixJiashengFu/exc-functional-history/issues) 中注明节点、语言和依据。
