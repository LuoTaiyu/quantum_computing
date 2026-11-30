/* =====================================================================
 * qmath.js —— 《量子计算：理论、方法与应用》配套教学网页核心库
 * 复数以 [re, im] 数组表示；态矢为复数数组（长度 2^n）；
 * 量子比特编号约定：qubit 0 是最高位（与教材二进制排序 |q0 q1 ...⟩ 一致）。
 * 无任何外部依赖，浏览器与 Node.js 均可运行。
 * ===================================================================== */
(function (global) {
  'use strict';

  /* ---------------- 复数 ---------------- */
  const C = (re, im = 0) => [re, im];
  const cAdd = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const cSub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const cMul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cScale = (k, a) => [k * a[0], k * a[1]];          // 实标量
  const cNeg = (a) => [-a[0], -a[1]];
  const cConj = (a) => [a[0], -a[1]];
  const cAbs2 = (a) => a[0] * a[0] + a[1] * a[1];
  const cAbs = (a) => Math.hypot(a[0], a[1]);
  const cExpI = (th) => [Math.cos(th), Math.sin(th)];
  const cDiv = (a, b) => {
    const d = cAbs2(b);
    return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
  };
  const cApproxEq = (a, b, tol = 1e-10) =>
    Math.abs(a[0] - b[0]) < tol && Math.abs(a[1] - b[1]) < tol;

  /* 复数的短字符串：0.707 / -0.5 / 0.707i / 0.5+0.5i */
  function cShort(z, digits = 3) {
    const r = Math.round(z[0] * 10 ** digits) / 10 ** digits;
    const im = Math.round(z[1] * 10 ** digits) / 10 ** digits;
    const f = (x) => {
      if (x === 0) return '';
      const neg = x < 0 ? '-' : '';
      return neg + Math.abs(x);
    };
    const fr = f(r), fi = f(im);
    if (fr === '' && fi === '') return '0';
    if (fi === '') return fr;
    if (fr === '') return fi + 'i';
    return fr + (im < 0 ? '−' : '+') + fi + 'i';
  }

  /* ---------------- 向量与矩阵 ---------------- */
  const vZero = (n) => Array.from({ length: n }, () => [0, 0]);
  const vAdd = (a, b) => a.map((x, i) => cAdd(x, b[i]));
  const vScaleC = (c, v) => v.map((x) => cMul(c, x));
  const vScale = (k, v) => v.map((x) => cScale(k, x));
  const vInner = (a, b) => {
    /* <a|b> = Σ conj(a_i) b_i */
    let acc = [0, 0];
    for (let i = 0; i < a.length; i++) acc = cAdd(acc, cMul(cConj(a[i]), b[i]));
    return acc;
  };
  const vNorm = (v) => Math.sqrt(v.reduce((s, x) => s + cAbs2(x), 0));
  const vNormalize = (v) => {
    const n = vNorm(v);
    return v.map((x) => [x[0] / n, x[1] / n]);
  };
  const vTensor = (a, b) => {
    const out = [];
    for (const x of a) for (const y of b) out.push(cMul(x, y));
    return out;
  };

  const mId = (n) =>
    Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i === j ? [1, 0] : [0, 0])));
  const mMul = (A, B) =>
    A.map((row) =>
      B[0].map((_, j) => {
        let acc = [0, 0];
        for (let k = 0; k < B.length; k++) acc = cAdd(acc, cMul(row[k], B[k][j]));
        return acc;
      }));
  const mV = (A, v) => A.map((row) => vInner(row, v));
  const mTensor = (A, B) => {
    const out = [];
    for (let i = 0; i < A.length; i++) {
      for (let p = 0; p < B.length; p++) {
        const row = [];
        for (let j = 0; j < A[0].length; j++)
          for (let q = 0; q < B[0].length; q++)
            row.push(cMul(A[i][j], B[p][q]));
        out.push(row);
      }
    }
    return out;
  };
  const mConjT = (A) => A[0].map((_, j) => A.map((row) => cConj(row[j])));
  const mScale = (k, A) => A.map((row) => row.map((z) => cScale(k, z)));
  const mIsUnitary = (A, tol = 1e-10) => {
    const d = A.length;
    const P = mMul(mConjT(A), A);
    for (let i = 0; i < d; i++)
      for (let j = 0; j < d; j++) {
        const want = i === j ? [1, 0] : [0, 0];
        if (!cApproxEq(P[i][j], want, tol)) return false;
      }
    return true;
  };

  /* ---------------- 量子门（统一为二维矩阵 [行][列]） ---------------- */
  const I2 = mId(2);
  const X = [
    [[0, 0], [1, 0]],
    [[1, 0], [0, 0]],
  ];
  const Y = [
    [[0, 0], [0, -1]],
    [[0, 1], [0, 0]],
  ];
  const Z = [
    [[1, 0], [0, 0]],
    [[0, 0], [-1, 0]],
  ];
  const H = [
    [[1 / Math.SQRT2, 0], [1 / Math.SQRT2, 0]],
    [[1 / Math.SQRT2, 0], [-1 / Math.SQRT2, 0]],
  ];
  const S = [
    [[1, 0], [0, 0]],
    [[0, 0], [0, 1]],
  ];
  const T = [
    [[1, 0], [0, 0]],
    [[0, 0], [Math.SQRT1_2, Math.SQRT1_2]],
  ];
  const RX = (th) => [
    [[Math.cos(th / 2), 0], [0, -Math.sin(th / 2)]],
    [[0, -Math.sin(th / 2)], [Math.cos(th / 2), 0]],
  ];
  const RY = (th) => [
    [[Math.cos(th / 2), 0], [-Math.sin(th / 2), 0]],
    [[Math.sin(th / 2), 0], [Math.cos(th / 2), 0]],
  ];
  const RZ = (th) => [
    [[Math.cos(th / 2), -Math.sin(th / 2)], [0, 0]],
    [[0, 0], [Math.cos(th / 2), Math.sin(th / 2)]],
  ];
  const P = (phi) => [
    [[1, 0], [0, 0]],
    [[0, 0], [Math.cos(phi), Math.sin(phi)]],
  ];

  /* CNOT: 控制位为高位（|00⟩,|01⟩,|10⟩,|11⟩，作用 |c,t⟩ -> |c, t⊕c⟩） */
  const CNOT = [
    [[1, 0], [0, 0], [0, 0], [0, 0]],
    [[0, 0], [1, 0], [0, 0], [0, 0]],
    [[0, 0], [0, 0], [0, 0], [1, 0]],
    [[0, 0], [0, 0], [1, 0], [0, 0]],
  ];
  const CZ = [
    [[1, 0], [0, 0], [0, 0], [0, 0]],
    [[0, 0], [1, 0], [0, 0], [0, 0]],
    [[0, 0], [0, 0], [1, 0], [0, 0]],
    [[0, 0], [0, 0], [0, 0], [-1, 0]],
  ];
  const SWAP = [
    [[1, 0], [0, 0], [0, 0], [0, 0]],
    [[0, 0], [0, 0], [1, 0], [0, 0]],
    [[0, 0], [1, 0], [0, 0], [0, 0]],
    [[0, 0], [0, 0], [0, 0], [1, 0]],
  ];

  /* ---------------- 态矢操作 ---------------- */
  /* n 比特全 |0...0⟩ */
  const stateZero = (n) => {
    const v = vZero(2 ** n);
    v[0] = [1, 0];
    return v;
  };
  /* 由二进制字符串 '101' 构造基态（高位在前） */
  const basisState = (bits) => {
    const n = bits.length;
    const v = vZero(2 ** n);
    v[parseInt(bits, 2)] = [1, 0];
    return v;
  };

  /* 对 n 比特态矢作用 U（2^q × 2^q，作用于 qubits[q] 列表，qubits[0] 为高位），
     可带受控条件 controls = [{bit, on}] */
  function applyGate(state, n, U, qubits, controls = []) {
    const N = 2 ** n, q = qubits.length;
    const out = vZero(N);
    for (let i = 0; i < N; i++) {
      let ok = true;
      for (const c of controls) {
        if (((i >> (n - 1 - c.bit)) & 1) !== c.on) { ok = false; break; }
      }
      if (!ok) { out[i] = state[i].slice(); continue; }
      let col = 0;
      for (let k = 0; k < q; k++) col = (col << 1) | ((i >> (n - 1 - qubits[k])) & 1);
      for (let row = 0; row < 2 ** q; row++) {
        let j = i;
        for (let k = 0; k < q; k++) {
          const bit = (row >> (q - 1 - k)) & 1;
          const pos = n - 1 - qubits[k];
          if (bit) j |= (1 << pos); else j &= ~(1 << pos);
        }
        out[j] = cAdd(out[j], cMul(U[row][col], state[i]));
      }
    }
    return out;
  }

  /* 各基态概率 */
  const probs = (state) => state.map((x) => cAbs2(x));

  /* 采样测量：返回 { index, bits } */
  function measure(state, n) {
    const p = probs(state);
    let r = Math.random(), acc = 0;
    for (let i = 0; i < p.length; i++) {
      acc += p[i];
      if (r <= acc) {
        return { index: i, bits: i.toString(2).padStart(n, '0') };
      }
    }
    return { index: p.length - 1, bits: (p.length - 1).toString(2).padStart(n, '0') };
  }

  /* 测量坍缩到指定基矢（归一化） */
  function collapse(state, index) {
    const out = vZero(state.length);
    const amp = state[index];
    const nrm = cAbs(amp);
    out[index] = [amp[0] / nrm, amp[1] / nrm];
    return out;
  }

  /* 部分测量坍缩：测量 wire 得结果 res（0/1），保留该分支并归一 */
  function collapseWire(state, n, wire, res) {
    const pos = n - 1 - wire;
    return vNormalize(state.map((z, i) => (((i >> pos) & 1) === res) ? z : [0, 0]));
  }

  /* 单比特约化期望：<ψ| (I⊗...⊗U⊗...⊗I) |ψ> 的实部 */
  function expectation(state, n, qubit, U) {
    const pos = n - 1 - qubit;
    let acc = [0, 0];
    for (let i = 0; i < 2 ** n; i++) {
      const b = (i >> pos) & 1;
      for (let b2 = 0; b2 < 2; b2++) {
        const j = b2 === b ? i : i ^ (1 << pos);
        acc = cAdd(acc, cMul(cMul(cConj(state[i]), state[j]), U[b2][b]));
      }
    }
    return acc[0];
  }

  /* 态矢 → 人类可读文本（含 <i>|bits⟩</i> HTML） */
  function stateHTML(state, n, digits = 3) {
    const N = state.length;
    const terms = [];
    for (let i = 0; i < N; i++) {
      const a = state[i];
      const mag = cAbs(a);
      if (mag < 1e-9) continue;
      const bits = i.toString(2).padStart(n, '0');
      terms.push({ s: cShort(a, digits), bits });
    }
    if (terms.length === 0) return '<span>0</span>';
    let html = '';
    terms.forEach((t, idx) => {
      if (idx === 0) html += `<span class="amp">${t.s}</span><i>|${t.bits}⟩</i>`;
      else {
        const neg = t.s[0] === '−' || t.s[0] === '-';
        html += ` <span class="op">${neg ? '−' : '+'}</span> <span class="amp">${neg ? t.s.slice(1) : t.s}</span><i>|${t.bits}⟩</i>`;
      }
    });
    return html;
  }
  function stateText(state, n, digits = 3) {
    return stateHTML(state, n, digits).replace(/<[^>]+>/g, '');
  }

  /* 由布洛赫球角 (θ,φ) 构造单比特态（教材式 (3.4)：cos θ/2 |0⟩ + e^{iφ} sin θ/2 |1⟩） */
  const stateFromBloch = (theta, phi) => {
    const a = Math.cos(theta / 2);
    const b = cScale(Math.sin(theta / 2), cExpI(phi));
    return [C(a), b];
  };

  const Q = {
    C, cAdd, cSub, cMul, cScale, cNeg, cConj, cAbs2, cAbs, cExpI, cDiv,
    cApproxEq, cShort,
    vZero, vAdd, vScaleC, vScale, vInner, vNorm, vNormalize, vTensor,
    mId, mMul, mV, mTensor, mConjT, mScale, mIsUnitary,
    I2, X, Y, Z, H, S, T, RX, RY, RZ, P, CNOT, CZ, SWAP,
    stateZero, basisState, applyGate, probs, measure, collapse, collapseWire,
    expectation, stateHTML, stateText, stateFromBloch,
  };

  global.Q = Q;
  if (typeof module !== 'undefined' && module.exports) module.exports = Q;
})(typeof window !== 'undefined' ? window : globalThis);
