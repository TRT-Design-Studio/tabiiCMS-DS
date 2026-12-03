// components/upload-illustration/spec.md → CSS. Positions, States ve Motion tablolarından üretilir.
// Her parça kendi merkezinden konumlanır; state değişince konum, dönüş ve boyut yumuşak geçer.
export default function css(spec, v) {
  const size = Object.fromEntries(spec.table('Sizes').map((r) => [r.part.toLowerCase(), r]));
  const m = Object.fromEntries(spec.table('Motion').map((r) => [r.property.toLowerCase(), r.value]));
  const [w, h] = size.container.size.match(/\d+/g); const [sw, sh] = size.sheet.size.match(/\d+/g).map(Number);
  const st = Object.fromEntries(spec.table('States').map((r) => [r.state, r]));
  const move = `var(--tds-ill-duration) var(--tds-ill-easing)`;
  let out = `.tds-upload-illustration { --tds-ill-duration: ${v.num(m.duration)}ms; --tds-ill-easing: ${m.easing.trim()}; position: relative; display: block; flex: none; width: ${w}px; height: ${h}px; }
.tds-upload-illustration > * { position: absolute; left: 0; top: 0; }
.tds-upload-illustration > .tds-file-sheet { width: ${sw}px; height: ${sh}px; transition: transform ${move}, opacity ${move}; }
.tds-upload-illustration .tds-file-sheet-icon { transition: fill ${move}; }
.tds-upload-illustration-card { box-sizing: border-box; display: grid; place-items: center; border: 1px solid; border-radius: ${v.radius(v.first(size.card.radius))}; transition: transform ${move}, width ${move}, height ${move}, border-color ${move}, background-color ${move}, box-shadow ${move}; }
.tds-upload-illustration-card > .tds-icon { grid-area: 1 / 1; transition: opacity ${move}, transform ${move}, color ${move}; }
`;
  for (const p of spec.table('Positions')) {
    const r = st[p.state]; const s = `.tds-upload-illustration[data-state="${v.slug(p.state)}"]`; const n = (k) => Number(p[k]);
    for (const [k, i] of [['image', 1], ['video', 2]]) out += `${s} > .tds-file-sheet:nth-child(${i}) { transform: translate(${n(`${k} sheet x`) - sw / 2}px, ${n(`${k} sheet y`) - sh / 2}px) rotate(${n(`${k} sheet rotation`)}deg); opacity: ${v.num(r['sheet opacity']) / 100}; }\n`;
    const c = n('card size');
    out += `${s} > .tds-upload-illustration-card { width: ${c}px; height: ${c}px; transform: translate(${n('card x') - c / 2}px, ${n('card y') - c / 2}px); background: ${v.color(v.first(r['card fill']))}; border-color: ${v.color(v.first(r['card border']))}; box-shadow: ${v.first(r.shadow) ? v.shadow(v.first(r.shadow)) : 'none'}; color: ${v.color(v.first(r['icon color']))}; }\n`;
    out += `${s} [data-icon]:not([data-icon="${r.icon}"]) { opacity: 0; transform: scale(.5) rotate(-45deg); }\n`;
  }
  return out + `@media (prefers-reduced-motion: reduce) { .tds-upload-illustration, .tds-upload-illustration * { transition: none !important; } }\n`;
}
