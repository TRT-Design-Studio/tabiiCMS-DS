// Upload Illustration. State değişirken DOM aynı kalır (set), böylece dosyalar yerinden yerine kayar.
TDS.register('upload-illustration', {
  defaults: { State: 'Default' },
  render(p) {
    const size = TDS.num(TDS.spec('upload-illustration', 'Sizes', 'part', 'Card').icon); // 20
    const sheets = TDS.slug(TDS.spec('upload-illustration', 'States', 'state', p.State).sheets);
    return `<span class="tds-upload-illustration" data-state="${TDS.slug(p.State)}" aria-hidden="true">`
      + TDS.render('file-sheet', { Type: 'Image', State: sheets }) + TDS.render('file-sheet', { Type: 'Video', State: sheets })
      + `<span class="tds-upload-illustration-card">${TDS.icon('CloudArrowUp', size, 'Regular', 'data-icon="CloudArrowUp"')}${TDS.icon('Prohibit', size, 'Regular', 'data-icon="Prohibit"')}</span></span>`;
  },
  set(el, State) {
    el.dataset.state = TDS.slug(State);
    const sheets = TDS.slug(TDS.spec('upload-illustration', 'States', 'state', State).sheets);
    el.querySelectorAll('.tds-file-sheet').forEach((s) => { s.dataset.state = sheets; });
  },
});
