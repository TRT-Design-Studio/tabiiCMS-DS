// components/progress-bar/spec.md → CSS. Sizes ve States (Part) tablolarından üretilir.
export default function css(spec, v) {
  const size = Object.fromEntries(spec.table('Sizes').map((r) => [r.part.toLowerCase(), r]));
  const part = Object.fromEntries(spec.table('States').map((r) => [r.part.toLowerCase(), r]));
  const t = size.track;
  return `.tds-progress-bar { display: block; width: ${v.num(t.width)}px; height: ${v.num(t.height)}px; border-radius: ${v.radius(v.first(t.radius))}; background: ${v.color(v.first(part.track.fill))}; overflow: hidden; }
.tds-progress-bar > span { display: block; height: 100%; border-radius: inherit; background: ${v.color(v.first(part.fill.fill))}; }
`;
}
