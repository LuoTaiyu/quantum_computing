# 《量子计算：理论、方法与应用》写作规范（供各章撰写者使用）

本书由 XeLaTeX + ctex 编译（TinyTeX，安装在 `.tinytex/`）。**每章只需编写一个文件
`chapters/chXX.tex`**，其中**不包含** `\documentclass`、宏包加载与前导区，直接以
`\chapter{...}` 开头。全书统一由 `main.tex` 合并编译。

## 0. 编译验证（必须执行）

```bash
export PATH="/home/luotaiyu/Documents/deepseek-harness/default-workspace/quantum-textbook/.tinytex/bin/x86_64-linux:$PATH"
cd /home/luotaiyu/Documents/deepseek-harness/default-workspace/quantum-textbook
# 单独测试自己章节（自行创建 test-chXX.tex）：
cat > test-chXX.tex <<'EOF'
\documentclass[fontset=fandol,a4paper,11pt,openany,oneside]{ctexbook}
\input{preamble}
\begin{document}
\mainmatter
\include{chapters/chXX}
\end{document}
EOF
latexmk -xelatex -interaction=nonstopmode -halt-on-error test-chXX.tex
```

**交付前必须达到 0 error**（warning 可接受，但应尽量少）。不要修改
`main.tex`、`preamble.tex`、其他章节文件。若确需某个新宏，在你自己章节文件
顶部用 `\newcommand` 定义并加一行注释说明（命名以 `\qXxx` 前缀避免冲突），
不要在章节里 `\usepackage`。

## 1. 已提供的宏（preamble.tex 中定义，直接使用）

Dirac 记号：`\ket{\psi}`、`\bra{\psi}`、`\braket{\phi}{\psi}`、`\op{a}{b}`(=|a><b|)、
`\proj{\psi}`(=|ψ><ψ|)、`\avg{A}`、`\norm{v}`、`\abs{z}`、`\ip{a}{b}`。

运算：`\Tr`、`\diag`、`\Span`、`\CNOT`、`\adj{A}`(A^†)、`\conj{z}`、`\transp{A}`、
`\ot`、`\dd`、`\e`、`\im`、`\half`、`\bigO{n}`、`\wN`(=ω_N)、`\pmat{a\\b}`(小矩阵)。

数集：`\CC`、`\RR`、`\NN`、`\ZZ`、`\FF`。其他：`\Id`(单位矩阵 I)、`\calH`、`\calF`。

量子门：`\X` `\Y` `\Z` `\Hh`、`\Rz{\theta}` `\Ry{\theta}` `\Rx{\theta}`、`\qC` `\qT`
（电路图中受控点/目标点）。概率：`\Prb`、`\Exp{X}`、`\Var{X}`。

**禁止**：不要 `\usepackage{physics}`；不要自定义与上面冲突的 `\ket` 等；不要用
`\H`（LaTeX 已有定义，Hadamard 用 `\Hh`）。

## 2. 环境清单

- 定理类：`definition`（定义）、`theorem`、`lemma`、`corollary`、`proposition`、
  `axiom`（公设）、`remark`（注）。全部按章编号，与 theorem 共用一个计数器。
- 例题盒子：`\begin{qexample}{例名}` … `\end{qexample}`，自动编号“例题 X.Y”。
  内部顺序：题目 → `\sikao{...}`（思路分析）→ `\jiexi` 后写解答 →
  可选 `\pingzhu{...}`（评注）。
- `qmethod{主题}`：思维方法框；`qnotice{注意}`：提醒/易错点框；
  `goals`：章首学习目标；`qsummary`：章末小结。
- 练习题：章末用 `\begin{enumerate}[label=习题~\arabic{chapter}.\arabic*,leftmargin=3em]`
  分级：基础题 → 进阶题 → 挑战题（用小标题 `\paragraph*{}` 分隔），每题配简短
  提示或答案（可放附录或题后括号）。

## 3. 每章固定结构（务必遵循）

1. `\chapter{标题}`，其后紧跟 `goals` 盒子（4~6 条学习目标）。
2. 引言段落：从读者已有知识（高中）出发，讲清“为什么要学本章”。
3. 正文分节 `\section` / `\subsection`：**每个概念先给直觉与动机，再给严格定义，
   再做推导，最后用例题巩固**。推导要分步、解释每一步的目的，不跳步。
4. 每章至少 3 个 `qexample`（含【思路分析】与【解析】），重要结论配 `qmethod`。
5. 每章至少 2 张图（TikZ/quantikz/pgfplots）与 1 张表（booktabs 三线表）。
6. 章末 `qsummary`（要点回顾）＋练习题（至少 6 题，分基础/进阶）。

## 4. 图表规范

- 图：`\begin{figure}[htbp]\centering <tikz代码或\includegraphics> \caption{...}
  \label{fig:chX-名字}\end{figure}`；引用用 `\cref{fig:chX-名字}`。
- 电路图用 quantikz，如：
  ```latex
  \begin{quantikz}
    \lstick{\ket{0}} & \gate{\Hh} & \ctrl{1} & \qw \\
    \lstick{\ket{0}} & \qw        & \targ{}  & \qw
  \end{quantikz}
  ```
- 表：booktabs 三线表（`\toprule \midrule \bottomrule`，不用竖线）。
- 颜色只用 qblue/qdeep/qgreen/qorange/qgray 与它们的浅色底 qbg 系列。
- label 命名：eq:chX-xxx、fig:chX-xxx、tab:chX-xxx、ex:chX-xxx、thm:chX-xxx。

## 5. 写作风格（面向高中毕业生零基础）

- 中文书面语，逻辑连贯，句末用中文标点；公式独立成行时标点自然衔接。
- 每引入一个抽象概念，先给 1~2 个具体数字实例；先直觉后严格；明确点出
  “从高中学过的什么知识出发”。
- 例题解答用 `\jiexi` 分段写，关键步骤写明理由（如“由式 (x.x) 代入”）。
- 交叉引用一律 `\cref{eq:...}`（自动带“公式 (x.x)”字样），不要手写编号。
- 行内公式 $...$，独立公式用 equation / align / aligned / cases / gather。

## 6. 记号约定（全书统一）

量子态：`\ket{\psi}`；基态 `\ket{0}`、`\ket{1}`、`\ket{+}`、`\ket{-}`；
贝尔态 `\ket{\Phi^{\pm}}`、`\ket{\Psi^{\pm}}`。测量：Born 规则
$\Prb(m)=\braket{\psi}{P_m}{\psi}$（写作 `\Prb(m)=\avg{\proj{m}}` 亦可）。
Pauli 矩阵用 `\X,\Y,\Z`，Hadamard 用 `\Hh`，旋转门 `\Rx{\theta}` 等。
相位门 S、T 直接写 $S,T$。张量积用 `\ot`。第 i 个量子比特用下标注明。
复数 $z=a+\im b$，模长 `\abs{z}`，共轭 `\conj{z}`。
特征值 $\lambda$，特征向量 `\ket{u_\lambda}`。
复杂度 `\bigO{...}`；精确 vs 近似等措辞需严谨。
