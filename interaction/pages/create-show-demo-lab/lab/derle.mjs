#!/usr/bin/env node
// lab.css'i Tailwind ile düz CSS'e derler, sistemde olmayan paletleri (paletler.js) Tailwind'den çeker. İnternet ister; repoya paket kurmaz.
// Sadece lab.css veya Tailwind sürümü değişince çalıştırılır. Sonra: node interaction/build.mjs create-show-demo-lab
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const TAILWIND = '4.3.5';
// Tailwind renkleri oklch yayınlar; bizde renk değeri her yerde hex'tir. Saydamlık son iki hanede (#ffffff1a = %10).
const toHex = (value) => value.replace(/oklch\(([\d.]+)(%?) ([\d.]+) ([\d.]+|none)(?: \/ ([\d.]+)%)?\)/g, (_, l, pct, c, h, a) => {
  const L = l / (pct ? 100 : 1), hue = (h === 'none' ? 0 : +h) * Math.PI / 180, A = c * Math.cos(hue), B = c * Math.sin(hue);
  const x = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, y = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, z = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const rgb = [4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z, -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z, -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z]
    .map((n) => Math.min(1, Math.max(0, n <= 0.0031308 ? 12.92 * n : 1.055 * n ** (1 / 2.4) - 0.055)));
  return `#${(a ? [...rgb, a / 100] : rgb).map((n) => Math.round(n * 255).toString(16).padStart(2, '0')).join('')}`;
});
const here = dirname(fileURLToPath(import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'lab-'));
try {
  execFileSync('npm', ['install', '--silent', '--ignore-scripts', '--prefix', tmp, `tailwindcss@${TAILWIND}`], { stdio: 'inherit' });
  const tw = join(tmp, 'node_modules', 'tailwindcss');
  const theme = toHex(readFileSync(join(tw, 'theme.css'), 'utf8'));
  const palettes = {};
  for (const [, name, step, value] of theme.matchAll(/--color-([a-z]+)-(\d+):\s*([^;]+);/g)) (palettes[name] ||= {})[step] = value;
  if (JSON.stringify(palettes).includes('oklch')) throw new Error('Hex\'e çevrilemeyen renk var');
  writeFileSync(join(here, 'paletler.js'), `// derle.mjs üretir, elle düzenleme. Kaynak: tailwindcss@${TAILWIND}\nwindow.LAB_PALETTES = ${JSON.stringify(palettes)};\n`);

  const { compile } = await import(pathToFileURL(join(tw, 'dist', 'lib.mjs')).href);
  const { build } = await compile(readFileSync(join(here, 'lab.css'), 'utf8'), { base: here, loadStylesheet: async (id, base) => ({ path: id, base, content: id === 'tailwindcss/theme' ? theme : readFileSync(join(base, id), 'utf8') }) });
  writeFileSync(join(here, 'lab.derlenmis.css'), `/* derle.mjs üretir, elle düzenleme */\n${build([])}`);
  console.log('✓ lab.derlenmis.css, paletler.js');
} finally { rmSync(tmp, { recursive: true, force: true }); }
