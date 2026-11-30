/* qmath.js 单元测试（node test-qmath.js） */
'use strict';
const Q = require('./qmath.js');
let pass = 0, fail = 0;
function ok(name, cond) {
  if (cond) { pass++; console.log('  ✓ ' + name); }
  else { fail++; console.log('  ✗ FAIL: ' + name); }
}
function approx(a, b, tol = 1e-9) {
  if (a.length !== undefined) return a.every((x, i) => approx(x, b[i], tol));
  return Math.abs(a - b) < tol;
}
function approxV(a, b, tol = 1e-9) {
  return a.length === b.length && a.every((x, i) => approx(x[0], b[i][0], tol) && approx(x[1], b[i][1], tol));
}

console.log('== 复数运算 ==');
ok('乘法 (1+i)(1-i)=2', approx(Q.cMul([1, 1], [1, -1]), [2, 0]));
ok('模 |3+4i|=5', approx(Q.cAbs([3, 4]), 5));
ok('e^{iπ}=-1', approx(Q.cExpI(Math.PI), [-1, 0], 1e-9));
ok('共轭与模方', approx(Q.cAbs2([2, 3]), 13));

console.log('== 向量/矩阵 ==');
ok('内积 <1,0|0,1>=0', approx(Q.vInner([[1, 0], [0, 0]], [[0, 0], [1, 0]]), [0, 0]));
ok('内积 <+|+>=1', approx(Q.vInner([[1 / Math.SQRT2, 0], [1 / Math.SQRT2, 0]], [[1 / Math.SQRT2, 0], [1 / Math.SQRT2, 0]]), [1, 0]));
ok('张量积 |0>⊗|1>=|01>', approxV(Q.vTensor([[1, 0], [0, 0]], [[0, 0], [1, 0]]), Q.basisState('01')));
ok('H 是酉矩阵', Q.mIsUnitary(Q.H));
ok('CNOT 是酉矩阵', Q.mIsUnitary(Q.CNOT));
ok('X·Z = -Z·X', approxV(Q.mMul(Q.X, Q.Z).flat(), Q.mScale(-1, Q.mMul(Q.Z, Q.X)).flat()));

console.log('== 量子门与态演化 ==');
ok('H|0⟩=|+⟩', approxV(Q.mV(Q.H, Q.basisState('0')), [[1 / Math.SQRT2, 0], [1 / Math.SQRT2, 0]]));
ok('X|0⟩=|1⟩', approxV(Q.mV(Q.X, Q.basisState('0')), Q.basisState('1')));
ok('Rz(π/2) 与 S 仅差全局相位 e^{-iπ/4}',
  Q.RZ(Math.PI / 2).every((row, i) => row.every((z, j) =>
    Q.cApproxEq(z, Q.cMul(Q.cExpI(-Math.PI / 4), Q.S[i][j]), 1e-9))));
ok('CNOT|11⟩=|10⟩', approxV(Q.mV(Q.CNOT, Q.basisState('11')), Q.basisState('10')));
ok('CNOT|10⟩=|11⟩', approxV(Q.mV(Q.CNOT, Q.basisState('10')), Q.basisState('11')));
ok('SWAP|01⟩=|10⟩', approxV(Q.mV(Q.SWAP, Q.basisState('01')), Q.basisState('10')));

console.log('== applyGate（n 比特通用作用）==');
{
  let s = Q.stateZero(2);
  s = Q.applyGate(s, 2, Q.H, [0]);
  ok('(H⊗I)|00⟩=|+0⟩', approxV(s, Q.vTensor([[1 / Math.SQRT2, 0], [1 / Math.SQRT2, 0]], [[1, 0], [0, 0]])));
  s = Q.applyGate(s, 2, Q.CNOT, [0, 1]);
  ok('贝尔态 Φ⁺', approxV(s, Q.vScale(1 / Math.SQRT2, Q.vAdd(Q.basisState('00'), Q.basisState('11')))));
}
{
  let s = Q.basisState('11');
  s = Q.applyGate(s, 2, Q.CZ, [0, 1], []);          // CZ 直接作用
  ok('CZ|11⟩=-|11⟩', approxV(s, Q.vScale(-1, Q.basisState('11'))));
}
{
  let s = Q.basisState('11');
  s = Q.applyGate(s, 2, Q.X, [1], [{ bit: 0, on: 1 }]); // 受控 X，控制位 0 为 1
  ok('CNOT|11⟩=|10⟩（受控实现）', approxV(s, Q.basisState('10')));
}
{
  let s = Q.stateZero(3);
  s = Q.applyGate(s, 3, Q.H, [1]);                  // 只作用中间比特
  const want = Q.vTensor([[1, 0], [0, 0]], Q.vTensor([[1 / Math.SQRT2, 0], [1 / Math.SQRT2, 0]], [[1, 0], [0, 0]]));
  ok('I⊗H⊗I|000⟩=|0+0⟩', approxV(s, want));
}

console.log('== 测量 ==');
{
  const s = Q.basisState('0');
  const p = Q.probs(Q.mV(Q.H, s));
  ok('H|0⟩ 测量 0/1 各 0.5', approx(p, [0.5, 0.5]));
}
{
  let s = Q.stateZero(2);
  s = Q.applyGate(s, 2, Q.H, [0]);
  s = Q.applyGate(s, 2, Q.CNOT, [0, 1]);
  const p = Q.probs(s);
  ok('Φ⁺ 概率 00/11 各 0.5', approx(p, [0.5, 0, 0, 0.5]));
}

console.log('== 期望值 ==');
{
  const s = Q.mV(Q.H, Q.basisState('0'));           // |+⟩
  ok('<+|X|+>=1', approx(Q.expectation(s, 1, 0, Q.X), 1));
  ok('<+|Z|+>=0', approx(Q.expectation(s, 1, 0, Q.Z), 0, 1e-9));
}
{
  const s = Q.basisState('0');
  ok('<0|Z|0>=1', approx(Q.expectation(s, 1, 0, Q.Z), 1));
  ok('<0|X|0>=0', approx(Q.expectation(s, 1, 0, Q.X), 0, 1e-9));
}

console.log('== 算法级验证 ==');
/* QFT2 = H */
{
  const qft2 = Q.mId(2).map((row, i) => row.map((_, j) => {
    const th = Math.PI * i * j;                      // 2πij/2 = πij
    return [Math.cos(th) / Math.SQRT2, Math.sin(th) / Math.SQRT2];
  }));
  ok('QFT_2 = H', approxV(qft2.flat(), Q.H.flat()));
}
/* Grover N=4, M=1 一次迭代必中 */
{
  const n = 2, target = '10';
  let s = Q.stateZero(n);
  s = Q.applyGate(s, n, Q.H, [0]);
  s = Q.applyGate(s, n, Q.H, [1]);                   // |s⟩
  // oracle：目标相位 -1
  const idx = parseInt(target, 2);
  s[idx] = Q.cNeg(s[idx]);
  // 扩散算子：H^⊗n (2|0⟩⟨0|-I) H^⊗n，用（I - 2|s⟩⟨s| 实现为两反射，这里直接按定义：
  // 先 H^⊗n
  s = Q.applyGate(s, n, Q.H, [0]); s = Q.applyGate(s, n, Q.H, [1]);
  // 2|0..0⟩⟨0..0| - I
  const zero = Q.basisState('0'.repeat(n));
  const D = Q.vZero(4);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    let el = Q.cScale(i === j ? -1 : 0, [1, 0]);
    el = Q.cAdd(el, Q.cScale(2, Q.cMul(zero[i], Q.cConj(zero[j]))));
    D[i] = D[i]; // placeholder
  }
  // 直接矩阵构建
  const Dm = Q.vZero(4).map(() => Q.vZero(4));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    Dm[i][j] = Q.cAdd(Q.cScale(i === j ? -1 : 0, [1, 0]), Q.cScale(2, Q.cMul(zero[i], Q.cConj(zero[j]))));
  }
  s = Q.mV(Dm, s);
  s = Q.applyGate(s, n, Q.H, [0]); s = Q.applyGate(s, n, Q.H, [1]);
  ok('Grover N=4 一次迭代后 |10⟩ 概率=1', approx(Q.probs(s)[idx], 1, 1e-9));
}
/* 隐形传态：|ψ⟩⊗Φ⁺ → 测量 → Bob 修正 */
{
  const psi = Q.stateFromBloch(1.1, 0.7);
  const a = psi[0][0];                               // a = cos(θ/2)
  const phi = Q.vScale(1 / Math.SQRT2, Q.vAdd(Q.basisState('00'), Q.basisState('11')));
  let s3 = Q.vTensor(psi, phi);                      // 3 比特（psi 为最高位）
  s3 = Q.applyGate(s3, 3, Q.CNOT, [0, 1]);
  s3 = Q.applyGate(s3, 3, Q.H, [0]);
  const p = Q.probs(s3);
  ok('隐形传态 |00⟩ 分支概率 |a|²/4', approx(p[0], a * a / 4, 1e-9));
  // 测量结果为 00 时，Bob（第三比特）的状态无需修正即为 |ψ⟩
  const bob = Q.vNormalize([s3[0], s3[1]]);
  ok('00 分支 Bob 态即为 |ψ⟩（无需修正）', approxV(bob, psi, 1e-9));
}

console.log('\n结果：' + pass + ' 通过, ' + fail + ' 失败');
process.exit(fail === 0 ? 0 : 1);
