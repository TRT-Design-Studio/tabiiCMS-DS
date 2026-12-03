// components/upload/spec.md → CSS. Sizes, States ve Motion tablolarından üretilir.
export default function css(spec, v) {
  const size = Object.fromEntries(spec.table('Sizes').map((r) => [v.slug(r.part), r]));
  const m = Object.fromEntries(spec.table('Motion').map((r) => [r.property.toLowerCase(), r.value]));
  const c = size.container; const gap = v.space(v.first(c.gap)); const pad = v.space(v.first(size.badges.padding));
  const max = /max (\d+)/.exec(c.size)[1];
  const radius = v.radius(v.first(c.radius));
  const [label, percent] = [...size.status.text.matchAll(/`([^`]+)`/g)].map((x) => x[1]);
  const t = (...p) => p.map((x) => `${x} var(--tds-up-duration) var(--tds-up-easing)`).join(', ');
  // Drag Over'da düğmeler gidince illüstrasyon ve başlık ortaya iner: düğme yüksekliği + boşluğun yarısı.
  const down = `calc((${v.num(size.actions.size)}px + ${gap}) / 2)`;
  let out = `.tds-upload { --tds-up-duration: ${v.num(m.duration)}ms; --tds-up-easing: ${m.easing.trim()}; position: relative; box-sizing: border-box; width: 100%; max-width: ${max}px; aspect-ratio: 16 / 9; overflow: hidden; border-radius: ${radius}; font: ${v.text(v.first(c.text))}; transition: ${t('background-color')}; }
.tds-upload-border { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 3; }
.tds-upload-border rect { x: .5px; y: .5px; width: calc(100% - 1px); height: calc(100% - 1px); rx: calc(${radius} - .5px); fill: none; stroke-width: 1px; transition: ${t('stroke', 'stroke-dasharray')}; }
.tds-upload-layer { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${gap}; opacity: 0; visibility: hidden; transition: ${t('opacity', 'visibility')}; }
.tds-upload-empty { z-index: 2; }
.tds-upload-empty > .tds-upload-illustration, .tds-upload-titles { translate: 0 0; transition: translate 420ms cubic-bezier(0.32, 0.72, 0, 1); }
.tds-upload-titles { display: grid; justify-items: center; text-align: center; }
.tds-upload-titles > span { grid-area: 1 / 1; opacity: 0; white-space: nowrap; transition: ${t('opacity', 'color')}; }
.tds-upload-actions, .tds-upload-overlay-actions { display: flex; gap: ${v.space(v.first(size.actions.gap))}; transition: ${t('opacity', 'visibility')}; }
.tds-upload-status { display: flex; gap: ${v.space(v.first(size.status.gap))}; font: ${v.text(label)}; }
.tds-upload-status > b { font: ${v.text(percent)}; font-variant-numeric: tabular-nums; color: var(--text-primary); }
.tds-upload-loop-box { display: block; width: 50%; max-width: ${v.num(/max (\d+)/.exec(size['upload-loop'].size)[1])}px; }
.tds-upload-loop-box > .tds-upload-loop { width: 100%; }
.tds-upload-uploading > .tds-progress-bar { position: absolute; left: 0; right: 0; bottom: 0; width: auto; border-radius: 0; }
.tds-upload-cancel { position: absolute; top: ${pad}; right: ${pad}; }
.tds-upload-media > .tds-image { width: 100%; height: 100%; border-radius: 0; }
.tds-upload-media[data-filled] > .tds-image { background: none; }
.tds-upload-media[data-filled][data-area] > .tds-image { background: var(--bg-subtle); }
.tds-upload-media[data-box="wide"] > .tds-image { height: auto; }
.tds-upload-media[data-box="tall"] > .tds-image { width: auto; }
.tds-upload-media[data-filled] > .tds-image > img { object-fit: contain; }
.tds-upload-media[data-fit="fill"] > .tds-image > img { object-fit: cover; }
.tds-upload-overlay { background: var(--bg-overlay); z-index: 1; }
.tds-upload-ratio, .tds-upload-source, .tds-upload-fit { position: absolute; z-index: 2; opacity: 0; visibility: hidden; transition: ${t('opacity', 'visibility')}; }
.tds-upload-ratio > .tds-status { transition: var(--tds-transition); }
.tds-upload-ratio, .tds-upload-source { display: flex; }
.tds-upload-ratio { top: ${pad}; right: ${pad}; }
.tds-upload-source { top: ${pad}; left: ${pad}; }
.tds-upload-fit { bottom: ${pad}; right: ${pad}; transform: scale(${v.num(size['fit-fill'].size) / 100}); transform-origin: 100% 100%; }
.tds-upload input[type="file"] { display: none; }
`;
  const S = (...n) => n.map((x) => `.tds-upload[data-state="${x}"]`);
  const on = (sel, part) => sel.map((s) => `${s} ${part}`).join(', ');
  for (const r of [...spec.table('States'), { ...spec.table('States').find((x) => x.state === 'Uploaded Drag Over'), state: 'Uploaded Drag Error', border: '`border/danger`' }]) {
    const [s] = S(v.slug(r.state));
    out += `${s} { background: ${v.color(v.first(r.background))}; color: ${v.color(v.first(r.title))}; }
${s} .tds-upload-border rect { stroke: ${v.color(v.first(r.border))}; stroke-dasharray: ${r.line === 'Dashed' ? '4 4' : '4 0'}; }\n`;
    if (r.ratio !== 'Hidden') out += `${s} .tds-upload-ratio { visibility: visible; opacity: ${r.ratio === 'Shown' ? 1 : v.num(r.ratio) / 100}; }\n`;
  }
  const show = '{ opacity: 1; visibility: visible; }';
  const empty = S('default', 'hover', 'drag-over', 'error', 'disabled', 'uploaded-drag-over', 'uploaded-drag-error');
  const uploaded = S('uploaded', 'uploaded-hover', 'uploaded-drag-over', 'uploaded-drag-error');
  const drag = S('drag-over', 'uploaded-drag-over', 'uploaded-drag-error');
  out += `${on(empty, '.tds-upload-empty')} ${show}
${on(S('uploading'), '.tds-upload-uploading')} ${show}
${on(uploaded, '.tds-upload-media')} ${show}
${on(S('uploaded-hover', 'uploaded-drag-over', 'uploaded-drag-error'), '.tds-upload-overlay')} ${show}
${on(S('default', 'hover', 'disabled'), '[data-title="default"]')}, ${on(S('drag-over'), '[data-title="drag-over"]')}, ${on(S('error', 'uploaded-drag-error'), '[data-title="error"]')}, ${on(S('uploaded-drag-over'), '[data-title="replace"]')} { opacity: 1; }
${on(drag, '.tds-upload-empty > .tds-upload-illustration')}, ${on(drag, '.tds-upload-titles')} { translate: 0 ${down}; }
${on(drag, '.tds-upload-actions')} { opacity: 0; visibility: hidden; }
${on(S('uploaded-drag-over', 'uploaded-drag-error'), '.tds-upload-overlay-actions')} { opacity: 0; visibility: hidden; }
${on(S('uploaded', 'uploaded-hover'), '.tds-upload-source[data-on]')}, ${on(S('uploaded', 'uploaded-hover'), '.tds-upload-fit[data-on]')} ${show}
.tds-upload:not([data-state="uploading"]) .tds-upload-loop * { animation-play-state: paused; }
/* Sürüklerken alttaki düğmeler olayları kesmesin. */
.tds-upload[data-dragging] * { pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .tds-upload, .tds-upload *:not(.tds-upload-loop *) { transition: none !important; } }
`;
  return out;
}
