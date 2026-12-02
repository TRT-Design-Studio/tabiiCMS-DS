// Upload Loop. Klasörlerin yolları Figma ile aynı; dosyalar file-sheet çizimini kullanır.
TDS.register('upload-loop', {
  defaults: {},
  uid: 0,
  render() {
    const id = `tdsloop${++TDS.get('upload-loop').uid}`;
    const stagger = TDS.num(TDS.spec('upload-loop', 'Motion', 'property', 'Stagger').value);
    const total = TDS.num(TDS.spec('upload-loop', 'Motion', 'property', 'Duration').value);
    const back = 'M0 2.73C0 .91.91 0 2.73 0H9.09L11.82 2.73H26.36C28.18 2.73 29.09 3.64 29.09 5.45V20.91C29.09 22.73 28.18 23.64 26.36 23.64H2.73C.91 23.64 0 22.73 0 20.91Z';
    const front = 'M0 2.27C0 .76.76 0 2.27 0H26.82C28.33 0 29.09.76 29.09 2.27V15C29.09 16.52 28.33 17.27 26.82 17.27H2.27C.76 17.27 0 16.52 0 15Z';
    const grad = (k) => `<linearGradient id="${id}-${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" data-from="${k}"/><stop offset="1" data-to="${k}"/></linearGradient>`;
    // Parlaklık (Figma'da inner shadow): ön yüz açık renkle çizilir, üstüne biraz aşağı kaydırılmış degrade gelir.
    const folder = (x, k) => `<g transform="translate(${x} 20.91)"><path d="${front}" fill="url(#${id}-${k})"/><path data-highlight="${k}" d="M0 2.27C0 .76.76 0 2.27 0H26.82C28.33 0 29.09.76 29.09 2.27V2.8C29.09 1.28 28.33.53 26.82.53H2.27C.76.53 0 1.28 0 2.8Z"/></g>`;
    // Zaten akan bir döngü görünsün diye gecikme eksi verilir.
    const sheet = (type, i) => `<g transform="translate(7.27 18.18)"><g data-sheet style="animation-delay:${i * stagger - total}ms"><g transform="scale(.4545)">${TDS.fileSheet.paper}${TDS.fileSheet.icon(type, ' data-state="default"')}</g><g data-active transform="scale(.4545)">${TDS.fileSheet.icon(type, ' data-state="active"')}</g></g></g>`;
    return `<svg class="tds-upload-loop" viewBox="0 0 120 38.2" aria-hidden="true"><defs>${['source-back', 'source-front', 'server-back', 'server-front'].map(grad).join('')}</defs>`
      + `<path transform="translate(0 14.55)" d="${back}" fill="url(#${id}-source-back)"/><path transform="translate(90.91 14.55)" d="${back}" fill="url(#${id}-server-back)"/>`
      + ['Image', 'Video', 'Audio', 'Document', 'Code'].map(sheet).join('')
      + folder(0, 'source-front') + folder(90.91, 'server-front')
      + `<svg class="tds-upload-loop-logo" x="100.91" y="25" width="9.09" height="9.09" viewBox="0 0 32 32">${window.TDS_ICONS.TabiiIcon}</svg></svg>`;
  },
});
