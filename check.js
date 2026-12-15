// Validate every formula with KaTeX:  npm install katex && python3 build.py && node check.js
const katex = require('katex');
const maths = require('./.build/maths.json');
let bad = 0;
for (const [display, src] of maths) {
  try {
    katex.renderToString(src, { displayMode: display, throwOnError: true, strict: 'ignore' });
  } catch (e) {
    bad++;
    console.log('ERR', e.message.slice(0, 150), '\n   ', src.slice(0, 120));
  }
}
console.log(bad, 'bad of', maths.length);
process.exit(bad ? 1 : 0);
