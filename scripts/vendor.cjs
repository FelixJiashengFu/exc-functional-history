// Refresh the exact assets needed for an offline, file://-compatible checkout.
const fs = require('node:fs');
const root = 'assets/vendor/';
const copy = (src, dest) => fs.copyFileSync('node_modules/' + src, root + dest);
fs.mkdirSync(root + 'fonts', { recursive: true });
copy('katex/LICENSE', 'KaTeX-LICENSE.txt');
for (const name of ['katex.min.js', 'contrib/auto-render.min.js']) {
  copy('katex/dist/' + name, name.split('/').pop());
}
const katex = fs
  .readFileSync('node_modules/katex/dist/katex.min.css', 'utf8')
  .replace(/,url\(fonts\/[^;{}]+?format\("truetype"\)/g, '');
for (const [, name] of katex.matchAll(/url\((fonts\/[^)]*\.woff2)\)/g)) {
  copy('katex/dist/' + name, name);
}
fs.writeFileSync(root + 'katex.min.css', katex);
const faces = [];
for (const [pkg, weights] of [
  ['@fontsource-variable/source-serif-4', ['wght']],
  ['@fontsource/ibm-plex-sans', ['400', '600', '700']],
]) {
  copy(pkg + '/LICENSE', pkg.split('/')[1] + '-LICENSE.txt');
  for (const weight of weights) {
    const sheet = fs.readFileSync('node_modules/' + pkg + '/' + weight + '.css', 'utf8');
    for (const [rule, file] of sheet.matchAll(
      /@font-face\s*\{[^}]*?url\(\.\/files\/([\w-]+\.woff2)\)[^}]*\}/g
    )) {
      if (!/-(latin(-ext)?|cyrillic|greek)-/.test(file)) continue;
      copy(pkg + '/files/' + file, 'fonts/' + file);
      faces.push(rule.replace('./files/', 'fonts/').replace(/, url\(.*$/m, ';'));
    }
  }
}
fs.writeFileSync(root + 'text.css', faces.join('\n') + '\n');
