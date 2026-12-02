// components/upload-badge/spec.md → CSS. Sizes, States (Tone) ve Parts tablolarından üretilir.
export default function css(spec, v) {
  const s = spec.table('Sizes')[0];
  let out = `.tds-upload-badge { display: inline-flex; align-items: center; box-sizing: border-box; height: ${v.num(s.height)}px; padding: 0 ${v.space(v.first(s['padding h']))}; gap: ${v.space(v.first(s.gap))}; border: 1px solid; border-radius: ${v.radius(v.first(s.radius))}; font: ${v.text(v.first(s.text))}; white-space: nowrap; transition: var(--tds-transition); }
`;
  for (const t of spec.table('States')) out += `.tds-upload-badge[data-tone="${v.slug(t.tone)}"] { background: ${v.color(v.first(t.background))}; border-color: ${v.color(v.first(t.border))}; color: ${v.color(v.first(t.text))}; }\n`;
  return out;
}
