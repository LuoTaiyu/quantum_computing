# 量子计算：理论、方法与应用

一本从**高中毕业生零基础**出发、循序渐进的量子计算中文教材，最终以 231 页 A4 PDF 交付。

## 版权与许可

**© 2026 LuoTaiyu（骆泰宇） 著**

本作品（含 PDF 与全部 LaTeX 源码）采用
[知识共享 署名-非商业性使用-相同方式共享 4.0 国际许可协议（CC BY-NC-SA 4.0）](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh)
授权，许可全文见 [LICENSE](LICENSE)。你可以自由地：

- **分享** —— 以任何媒介或格式复制、发行本作品；
- **演绎** —— 修改、转换本作品并以此为基础创作。

但必须遵守以下条件：

- **署名** —— 注明作者（LuoTaiyu）与出处；
- **非商业性使用** —— 不得将本作品用于商业目的；
- **相同方式共享** —— 若你改编本作品，必须采用与原许可相同的协议发布。


## 关于本书

- **读者定位**：只要求高中数学与基础物理（复数、向量、概率），所有工具随用随建；
- **编写主线**：先回答“为什么”，再回答“是什么”，最后回答“怎么做”；
- **内容特色**：每个重要结论都有完整推导，67 道例题全部配有【思路分析】与【解析】，
  全书 12 个“思维方法”框提炼可迁移的思考策略，140+ 道分级练习题（基础/进阶/挑战）；
- **配图配表**：约 40 张图（布洛赫球、量子电路、算法几何图像、流程图）与 20 余张三线表。

## 目录结构

| 章节 | 内容 |
|---|---|
| 第 1–2 章 | 绪论与数学基础（复数/欧拉公式、线性代数、张量积、概率、复杂度） |
| 第 3–4 章 | 量子比特与布洛赫球、测量公设、多量子比特与纠缠、CHSH、隐形传态、超密编码 |
| 第 5–6 章 | 量子门与量子电路、Deutsch / Deutsch–Jozsa / Bernstein–Vazirani / Simon 算法 |
| 第 7–9 章 | 量子傅里叶变换与相位估计、Shor 算法（N=15 全流程推演）、Grover 搜索 |
| 第 10–14 章 | 密度矩阵与量子信道、量子纠错、量子硬件、BB84 量子密码、VQE/QAOA 变分算法 |
| 附录 A / B | 数学工具箱与习题答案、Qiskit 仿真实验指南 |

## 配套教学网页（交互式实验）

教材配有 9 个纯前端交互式教学实验（无服务器、无依赖，打开即用）：

| 实验 | 内容 | 教材章节 |
|---|---|---|
| 1 | 布洛赫球与单比特量子门（拖拽球面、门操作、测量统计） | §3.2 · §5.2 |
| 2 | 概率幅与量子干涉（复平面矢量叠加、相长/相消） | §1.2 · 例 1.3 |
| 3 | 贝尔态、隐形传态与超密编码（逐步运行） | §4.4–4.7 |
| 4 | 量子电路沙盒（1–5 比特电路搭建与模拟） | 第 5 章 |
| 5 | Deutsch 算法（黑箱判定、相位反冲） | §6.2 |
| 6 | Grover 搜索（二维子空间旋转几何动画） | 第 9 章 |
| 7 | 量子纠错：三比特码（症状测量、纠错恢复） | §11.3 |
| 8 | BB84 量子密钥分发（含窃听者检测模拟） | §13.2 |
| 9 | Qiskit 仿真实验指南（Python 代码） | 附录 B |

源码位于 [`docs/`](docs/)（入口 `docs/index.html`）。本地运行：在 `docs/` 目录下
执行 `python3 -m http.server` 后访问 `http://127.0.0.1:8000`。
若已启用 GitHub Pages（`Settings → Pages → main /docs`），在线访问地址为
<https://luotaiyu.github.io/quantum_computing/>。

## 文件说明

- `量子计算：理论、方法与应用.pdf` — 最终成品 PDF（230 页 A4）；
- `src/main.tex` — 主文件；
- `src/preamble.tex` — 全书公共宏包与宏定义（统一记号、例题/思维方法盒子的样式）；
- `src/chapters/*.tex` — 第 1–14 章正文与附录 A、B；
- `src/STYLE.md` — 写作规范（供协作作者使用）。

## 如何重新编译

需要 XeLaTeX 与 ctex 中文支持（TeX Live 2023+），以及以下宏包：
`ctex pgf pgfplots quantikz tcolorbox amscls mathtools siunitx listings enumitem
cleveref bookmark tabularx multirow caption bm cancel colortbl mathrsfs tikz-cd
tikzfill pdfcol xargs xstring varwidth`。

```bash
tlmgr install ctex pgf pgfplots quantikz tcolorbox amscls mathtools siunitx \
  listings enumitem cleveref bookmark tabularx multirow caption bm cancel \
  colortbl mathrsfs tikz-cd tikzfill pdfcol xargs xstring varwidth needspace \
  skeleton verbatim ltxcmds mdframed zref ifoddpage mweights fontaxes translations

cd src
latexmk -xelatex -interaction=nonstopmode -halt-on-error main.tex
```

生成结果位于 `src/main.pdf`。
