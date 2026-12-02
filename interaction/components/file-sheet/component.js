// File Sheet. Çizim tek bir SVG: kâğıt ve katlı köşe Figma'daki yollarla aynı.
// İkonlar SVG içine gömülür; build'in bulabilmesi için adları burada TDS.icon biçiminde yazar:
// TDS.icon('Image', 16, 'Fill') TDS.icon('VideoCamera', 16, 'Fill') TDS.icon('MusicNote', 16, 'Fill') TDS.icon('Archive', 16, 'Fill')
// TDS.icon('Code', 16, 'Fill') TDS.icon('Article', 16, 'Fill') TDS.icon('DotsThree', 16, 'Fill')
TDS.fileSheet = {
  icon(type, attrs = '') {
    const name = TDS.spec('file-sheet', 'Icon', 'type', type).icon;
    return `<svg class="tds-file-sheet-icon"${attrs} x="8" y="16" width="16" height="16" viewBox="0 0 256 256">${window.TDS_PHOSPHOR.Fill[name]}</svg>`;
  },
  paper: '<path class="tds-file-sheet-paper" d="M4 0H21L32 11V36C32 38.21 30.21 40 28 40H4C1.79 40 0 38.21 0 36V4C0 1.79 1.79 0 4 0Z"/><path class="tds-file-sheet-fold" d="M21 0V7C21 9.21 22.79 11 25 11H32"/>',
};
TDS.register('file-sheet', {
  defaults: { Type: 'Image', State: 'Default' },
  render(p) {
    return `<svg class="tds-file-sheet" data-state="${TDS.slug(p.State)}" width="32" height="40" viewBox="0 0 32 40" aria-hidden="true">${TDS.fileSheet.paper}${TDS.fileSheet.icon(p.Type)}</svg>`;
  },
});
