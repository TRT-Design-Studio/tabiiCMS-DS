// components/file-sheet/spec.md → CSS. States (zemin, kenarlık) ve Icon (renk) tablolarından üretilir.
export default function css(spec, v) {
  const st = spec.table('States')[0];
  let out = `.tds-file-sheet { display: block; overflow: visible; }
.tds-file-sheet-paper { fill: ${v.color(v.first(st.background))}; stroke: ${v.color(v.first(st.border))}; }
.tds-file-sheet-fold { fill: none; stroke: ${v.color(v.first(st.border))}; }
`;
  for (const r of spec.table('Icon', 1)) out += `.tds-file-sheet-icon[data-state="${v.slug(r.state)}"], [data-state="${v.slug(r.state)}"] > .tds-file-sheet-icon:not([data-state]) { fill: ${v.color(v.first(r['icon color']))}; }\n`;
  return out;
}
