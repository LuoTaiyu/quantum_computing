/* =====================================================================
 * ui.js —— 教学网页公共 UI 工具
 * 依赖 qmath.js（先加载）。提供柱状图绘制、态矢渲染、控件构造等。
 * ===================================================================== */
(function (global) {
  'use strict';
  const Q = global.Q;

  /* ---------- Canvas 概率柱状图 ---------- */
  function drawBars(canvas, labels, values, opts = {}) {
    const dpr = (global.devicePixelRatio || 1) * (opts.scale || 1);
    const W = opts.width || 560, H = opts.height || 220;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const padL = 40, padR = 14, padT = 14, padB = 30;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    ctx.clearRect(0, 0, W, H);

    const n = values.length;
    const bw = Math.min(plotW / n * 0.62, 64);
    const gap = plotW / n;
    const vmax = Math.max(1, ...values);
    const col = opts.color || '#15508c';
    const hiCol = opts.highlightColor || '#006e46';
    const hi = opts.highlight;

    // 网格与基线
    ctx.strokeStyle = '#d8e2ee'; ctx.fillStyle = '#5a5a5a';
    ctx.font = '11px Consolas, monospace'; ctx.textAlign = 'right';
    for (let g = 0; g <= 4; g++) {
      const y = padT + plotH * (1 - g / 4);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
      ctx.fillText((g / 4).toFixed(2), padL - 5, y + 4);
    }
    ctx.textAlign = 'center';
    for (let i = 0; i < n; i++) {
      const x = padL + gap * i + gap / 2;
      const h = plotH * (values[i] / vmax);
      ctx.fillStyle = (hi !== undefined && i === hi) ? hiCol : col;
      ctx.fillRect(x - bw / 2, padT + plotH - h, bw, h);
      // 数值标注
      ctx.fillStyle = '#1c2733';
      ctx.font = '10.5px Consolas, monospace';
      ctx.fillText(values[i].toFixed(3), x, padT + plotH - h - 4);
      // 标签
      ctx.fillStyle = '#003366';
      ctx.font = '13px Consolas, monospace';
      ctx.fillText(labels[i], x, H - padB + 16);
    }
  }

  /* ---------- 态矢 HTML ---------- */
  const ketHTML = (state, n, digits) => Q.stateHTML(state, n, digits);

  /* ---------- 控件 ---------- */
  function slider(opts) {
    const row = document.createElement('div');
    row.className = 'ctrl-row';
    const lab = document.createElement('label');
    lab.textContent = opts.label;
    const input = document.createElement('input');
    input.type = 'range';
    input.min = opts.min; input.max = opts.max; input.step = opts.step || 0.01;
    input.value = opts.value;
    const out = document.createElement('output');
    const fmt = opts.format || ((x) => (+x).toFixed(2));
    out.textContent = fmt(input.value);
    input.addEventListener('input', () => {
      out.textContent = fmt(input.value);
      if (opts.onInput) opts.onInput(+input.value);
    });
    row.append(lab, input, out);
    /* 注意：不在创建时自动回调 onInput，由页面在控件就绪后自行初始化 */
    return { row, input, out };
  }

  function btn(label, onClick, cls) {
    const b = document.createElement('button');
    b.textContent = label;
    if (cls) b.className = cls;
    b.addEventListener('click', onClick);
    return b;
  }

  /* ---------- 数字格式 ---------- */
  const deg = (x) => Math.round((x / Math.PI) * 180);
  /* 把 x/π 显示为 π 的分数，如 0.5π、−π/4 */
  function piStr(x) {
    const v = x / Math.PI;
    const r = Math.round(v * 100) / 100;
    if (Math.abs(r - Math.round(r)) < 0.005) {
      const n = Math.round(r);
      if (n === 0) return '0';
      if (n === 1) return 'π';
      if (n === -1) return '−π';
      return n + 'π';
    }
    return r.toFixed(2) + 'π';
  }

  /* 概率百分比 */
  const pct = (p) => (p * 100).toFixed(1) + '%';

  /* ---------- 量子电路渲染 ----------
   * spec = { wires: n, cols: [ { gates: [ {wire, label} | {ctrl, target} | {wire, meter:true} ] } ] }
   */
  function drawCircuit(canvas, spec) {
    const n = spec.wires, cols = spec.cols || [];
    const wireGap = 46, colW = 66, padL = 56, padR = 22, padT = 26, padB = 18;
    const W = padL + cols.length * colW + padR;
    const H = padT + (n - 1) * wireGap + padB;
    const dpr = (global.devicePixelRatio || 1) * 1.2;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);
    const y = (i) => padT + i * wireGap;

    ctx.strokeStyle = '#15508c'; ctx.lineWidth = 1.6;
    for (let i = 0; i < n; i++) {
      ctx.beginPath(); ctx.moveTo(padL - 14, y(i)); ctx.lineTo(W - padR + 10, y(i)); ctx.stroke();
    }
    ctx.fillStyle = '#003366'; ctx.font = '14px Consolas, monospace'; ctx.textAlign = 'right';
    const init = spec.initLabels || Array(n).fill('|0⟩');
    for (let i = 0; i < n; i++) ctx.fillText(init[i] || '|0⟩', padL - 19, y(i) + 5);

    cols.forEach((col, ci) => {
      const x = padL + ci * colW + colW / 2;
      for (const g of col.gates) {
        if (g.ctrl !== undefined) {
          const yc = y(g.ctrl), yt = y(g.target);
          ctx.strokeStyle = '#15508c'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(x, yc); ctx.lineTo(x, yt); ctx.stroke();
          ctx.fillStyle = '#15508c';
          ctx.beginPath(); ctx.arc(x, yc, 4.2, 0, 7); ctx.fill();
          ctx.strokeStyle = '#15508c'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(x, yt, 10, 0, 7); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x - 6.5, yt); ctx.lineTo(x + 6.5, yt); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x, yt - 6.5); ctx.lineTo(x, yt + 6.5); ctx.stroke();
          ctx.lineWidth = 1.6;
        } else if (g.meter) {
          ctx.strokeStyle = '#006e46'; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(x, y(g.wire) + 2, 9, 0, Math.PI); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x - 7, y(g.wire) + 2); ctx.lineTo(x + 4, y(g.wire) - 5); ctx.stroke();
          ctx.lineWidth = 1.6;
        } else {
          const w = 34, h = 26;
          ctx.strokeStyle = '#15508c'; ctx.fillStyle = '#f2f7fc'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.rect(x - w / 2, y(g.wire) - h / 2, w, h); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#003366'; ctx.font = '13.5px Consolas, monospace'; ctx.textAlign = 'center';
          ctx.fillText(g.label, x, y(g.wire) + 5);
          ctx.lineWidth = 1.6;
        }
      }
    });
  }

  const UI = { drawBars, ketHTML, slider, btn, deg, piStr, pct, drawCircuit };
  global.UI = UI;
  if (typeof module !== 'undefined' && module.exports) module.exports = UI;
})(typeof window !== 'undefined' ? window : globalThis);
