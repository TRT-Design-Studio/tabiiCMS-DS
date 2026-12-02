// Upload/Badge. Oran, kaynak ve durum rozeti.
TDS.register('upload-badge', {
  defaults: { Tone: 'Neutral', Label: '16:9', Icon: 'FrameCorners', 'Show icon': true },
  render(p) {
    const size = TDS.num(TDS.spec('upload-badge', 'Parts', 'part', 'Icon').size); // 12
    return `<span class="tds-upload-badge" data-tone="${TDS.slug(p.Tone)}">${p['Show icon'] ? TDS.icon(p.Icon, size) : ''}<span data-label>${TDS.esc(p.Label)}</span></span>`;
  },
});
