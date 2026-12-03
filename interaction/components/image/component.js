// Image. Ratio: 16:9, 4:3, 9:16… src yoksa yer tutucu ikon (Figma'daki placeholder PNG'nin yerine).
TDS.register('image', {
  defaults: { Ratio: '16:9', src: '', alt: '' },
  render(p) {
    return `<span class="tds-image" style="aspect-ratio:${String(p.Ratio).replace(':', ' / ')}">${p.src ? `<img src="${TDS.esc(p.src)}" alt="${TDS.esc(p.alt)}">` : TDS.icon('Image', 48)}</span>`;
  },
});
