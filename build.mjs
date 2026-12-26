import { build } from 'esbuild';
import { readFileSync, readdirSync } from 'fs';
const parts = readdirSync('src').filter(f => /^\d\d-.*\.js$/.test(f)).sort();
const code = parts.map(f => `// ---- ${f} ----\n` + readFileSync('src/' + f, 'utf8')).join('\n').replace('__BUILD__', (process.env.GITHUB_SHA || 'dev').slice(0, 8));
await build({ stdin: { contents: code, resolveDir: 'src', sourcefile: 'app-src.js', loader: 'js' }, bundle: true, format: 'esm', outfile: 'www/app.js', minify: true, sourcemap: false, target: ['chrome90'], logLevel: 'info' });
await build({ entryPoints: ['src/fonts.css'], bundle: true, outfile: 'www/app.css', loader: { '.woff2': 'file', '.woff': 'file' }, assetNames: 'fonts/[name]-[hash]', logLevel: 'info' });
