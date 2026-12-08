// Section Nav Item. Bir düğme: Step Icon (aynı Status, Show Step ile gizlenir), bölüm adı ve sayaç; Show Slot açıkken
// etiketin altında Content slot'u. Current, aria-current="step" alır. İç kullanım: content (slot HTML'i).
TDS.register('section-nav-item', {
  defaults: { Status: 'Empty', State: 'Live', Label: 'Section', Counter: '0/4', 'Show Step': true, 'Show Counter': true, 'Show Slot': false },
  render(p) {
    const st = p.State && p.State !== 'Live' ? TDS.slug(p.State) : '';
    const status = TDS.slug(p.Status);
    return `<button type="button" class="tds-section-nav-item" data-status="${status}"${st ? ` data-state="${st}"` : ''}${status === 'current' ? ' aria-current="step"' : ''}>`
      + (p['Show Step'] ? `<span class="tds-section-nav-step">${TDS.render('step-icon', { Status: p.Status })}</span>` : '')
      + `<span class="tds-section-nav-body"><span class="tds-section-nav-header">`
      + `<span class="tds-section-nav-label">${TDS.esc(p.Label)}</span>`
      + (p['Show Counter'] ? `<span class="tds-section-nav-counter">${TDS.esc(p.Counter)}</span>` : '')
      + `</span>`
      + (p['Show Slot'] ? `<span class="tds-section-nav-content">${p.content || ''}</span>` : '')
      + `</span></button>`;
  },
});
