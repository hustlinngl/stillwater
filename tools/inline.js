const fs = require('fs');
const css = [400, 500, 600]
  .map(
    (w) =>
      `@font-face{font-family:"Hanken Grotesk";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`node_modules/@fontsource/hanken-grotesk/files/hanken-grotesk-latin-${w}-normal.woff2`).toString('base64')}) format("woff2");font-display:swap}`,
  )
  .join('');
let h = fs.readFileSync('src/index.html', 'utf8');
const js = fs.readFileSync('build/bundle.js', 'utf8').replace(/<\/script/gi, '<\\/script');
h = h.replace('/*FONTS*/', () => css).replace('/*CODE*/', () => js);
fs.writeFileSync('dist/stillwater.html', h);
console.log('dist/stillwater.html', (h.length / 1024).toFixed(0) + ' KB');
