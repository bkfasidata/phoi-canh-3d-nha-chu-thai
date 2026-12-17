const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');
const out = process.argv[2];
const r = esbuild.buildSync({ entryPoints: [path.join(__dirname, 'main.js')], bundle: true, minify: true, format: 'iife', write: false, target: 'es2019', legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8').replace('/*BUNDLE*/', () => js);
fs.writeFileSync(out, html);
console.log('wrote', out, (html.length / 1024).toFixed(0) + ' KB');
