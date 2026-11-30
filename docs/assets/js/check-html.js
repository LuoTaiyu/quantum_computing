/* check-html.js —— 提取 HTML 中的内联 <script> 做语法检查
 * 用法: node check-html.js <html文件...>
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const os = require('os');

let fail = 0;
for (const file of process.argv.slice(2)) {
  const html = fs.readFileSync(file, 'utf8');
  const re = /<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/gi;
  let m, idx = 0, allOk = true;
  while ((m = re.exec(html)) !== null) {
    idx++;
    const tmp = path.join(os.tmpdir(), `chk-${path.basename(file)}-${idx}.js`);
    fs.writeFileSync(tmp, m[1]);
    try {
      execFileSync('node', ['--check', tmp], { stdio: 'pipe' });
    } catch (e) {
      allOk = false;
      console.log(`✗ ${file} [script ${idx}]`);
      console.log(String(e.stderr).split('\n').slice(0, 8).join('\n'));
    } finally {
      fs.unlinkSync(tmp);
    }
  }
  if (allOk) console.log(`✓ ${file}（${idx} 段内联脚本语法通过）`);
  else fail++;
}
process.exit(fail ? 1 : 0);
