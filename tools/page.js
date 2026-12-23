// Builds the game into a throwaway page with the clock stopped and a line of code added inside it.
const fs = require('fs'),
  os = require('os'),
  path = require('path'),
  { execFileSync } = require('child_process');
const root = path.join(__dirname, '..');
module.exports = (src, inside) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stillwater-')),
    entry = path.join(root, 'build', 'page-' + process.pid + '.js'),
    out = path.join(dir, 'game.js'),
    js = fs
      .readdirSync(src)
      .filter((f) => f.endsWith('.js'))
      .sort()
      .map((f) => fs.readFileSync(path.join(src, f), 'utf8'))
      .join('\n');
  fs.mkdirSync(path.dirname(entry), { recursive: true });
  fs.writeFileSync(entry, js + '\n' + inside);
  execFileSync('npx', ['esbuild', entry, '--bundle', '--format=iife', '--target=es2020', '--log-level=error', '--outfile=' + out], { cwd: root });
  fs.rmSync(entry);
  const code = fs.readFileSync(out, 'utf8').replace(/<\/script/gi, '<\\/script'),
    html = fs.readFileSync(path.join(src, 'index.html'), 'utf8').replace('/*CODE*/', () => 'window.__still = 1; requestAnimationFrame = () => 0;' + code);
  fs.writeFileSync(path.join(dir, 'game.html'), html);
  fs.writeFileSync(path.join(dir, 'empty.html'), '');
  return { url: 'file://' + path.join(dir, 'game.html'), empty: 'file://' + path.join(dir, 'empty.html'), clean: () => fs.rmSync(dir, { recursive: true }) };
};
