import fs from 'node:fs'; import { build } from 'esbuild'; import postcss from 'postcss'; import tw from '@tailwindcss/postcss';
fs.mkdirSync('preview/dist', { recursive: true });
await build({ entryPoints: ['preview/main.tsx'], bundle: true, outfile: 'preview/dist/app.js', format: 'iife', target: 'es2022', jsx: 'automatic', charset: 'utf8', define: { 'process.env.NODE_ENV': '"production"' }, external: ['pdfjs-dist', 'mammoth/*'], alias: { '@': './src' }, supported: { 'dynamic-import': false } });
const css = await postcss([tw()]).process(fs.readFileSync('app/globals.css', 'utf8'), { from: 'app/globals.css' }); fs.writeFileSync('preview/dist/style.css', css.css);
for (const f of fs.readdirSync('app').filter((f) => /\.(jpg|webp)$/.test(f))) fs.copyFileSync('app/' + f, 'preview/dist/' + f);
fs.copyFileSync('preview/index.html', 'preview/dist/index.html'); for (const f of fs.readdirSync('preview/dist')) console.log(f, fs.statSync('preview/dist/' + f).size);
