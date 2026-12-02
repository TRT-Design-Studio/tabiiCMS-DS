// Progress Bar. Value: 0–100 (Figma'da 25'er adım). Genişlik bulunduğu yere göre CSS ile değişir.
TDS.register('progress-bar', {
  defaults: { Value: '50', label: 'Progress' },
  render(p) {
    const n = Math.max(0, Math.min(100, Number(p.Value) || 0));
    return `<span class="tds-progress-bar" role="progressbar" aria-label="${TDS.esc(p.label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${n}"><span style="width:${n}%"></span></span>`;
  },
});
