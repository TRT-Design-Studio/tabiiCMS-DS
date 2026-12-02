// components/upload-loop/spec.md → CSS. States (degrade uçları), Motion ve Keyframes tablolarından üretilir.
// Hareket SVG biriminde: çizim küçülüp büyüyünce dosyaların yolu da aynı oranda ölçeklenir.
export default function css(spec, v) {
  const m = Object.fromEntries(spec.table('Motion').map((r) => [r.property.toLowerCase(), v.num(r.value)]));
  const pct = (t) => `${Math.round((Number(t) * 1e5) / m.duration * 100) / 100}%`;
  const rows = spec.table('Keyframes');
  let out = `.tds-upload-loop { display: block; width: ${v.num(spec.table('Sizes')[0].size)}px; height: auto; overflow: visible; }
.tds-upload-loop [data-sheet] { transform-box: fill-box; transform-origin: center; opacity: 0; animation: tds-loop-move ${m.duration}ms linear infinite; }
.tds-upload-loop [data-sheet] > [data-active] { opacity: 0; animation: tds-loop-active ${m.duration}ms linear infinite; animation-delay: inherit; }
@keyframes tds-loop-move { ${rows.map((r) => `${pct(r.time)} { transform: translate(${r.x}px, ${r.y}px) rotate(${r.rotation}deg) scale(${r.scale}); opacity: ${r.opacity}; }`).join(' ')} 100% { transform: translate(${rows.at(-1).x}px, 0) scale(${rows.at(-1).scale}); opacity: 0; } }
@keyframes tds-loop-active { ${rows.map((r) => `${pct(r.time)} { opacity: ${r.active}; }`).join(' ')} 100% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .tds-upload-loop [data-sheet], .tds-upload-loop [data-active] { animation: none; } }
`;
  for (const r of spec.table('States')) {
    const k = v.slug(r.part);
    out += `.tds-upload-loop [data-from="${k}"] { stop-color: ${v.color(v.first(r.top))}; } .tds-upload-loop [data-to="${k}"] { stop-color: ${v.color(v.first(r.bottom))}; }\n`;
    if (v.first(r.highlight)) out += `.tds-upload-loop [data-highlight="${k}"] { fill: ${v.color(v.first(r.highlight))}; }\n`;
    if (k === 'logo') out += `.tds-upload-loop-logo { fill: ${v.color(v.first(r.top))}; }\n`;
  }
  return out;
}
