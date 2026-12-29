// Asıl demonun parçaları: Components sekmesinde tek tek ayarlanan, sayfada tıklanarak seçilen yerler.
// props: [ayar, etiket, (parçadan farklıysa) seçici]. Ayar adının başı ne değiştiğini söyler: bg, text, border, line (alt çizgi), shadow, hover, radius (köşe), width (çizgi kalınlığı).
// Parça elle değiştirilmediyse hiçbir stil yazılmaz, temadaki rengi izler. shadow: başlangıç gölgesi. pick: false → tıklanarak seçilmez.
// edge: bizim komponentlerde çizgi border değil iç gölgedir; varsayılan çizgi token'ı burada yazar ('' = normalde çizgisi yok).
(function () {
  const field = ':is(.tds-input, .tds-select, .tds-textarea, .tds-tag-input)';
  const LINE = 'var(--border-default)';
  const ring = ':focus-visible, :focus-within, [aria-expanded="true"], [data-state="error"], [data-invalid], [data-over]'; // odak halkası ve hata çizgisi de box-shadow'dur, ezilmesin
  const BG = ['bg', 'Background'], TEXT = ['text', 'Text'], BORDER = ['border', 'Border'], SHADOW = ['shadow', 'Shadow'], HOVER = ['hover', 'Hover'], WIDTH = ['width', 'Border width'], RADIUS = ['radius', 'Radius'];
  const btn = (id, name, shadow = 'none') => ({ id: `button-${id}`, name, sel: `.tds-button[data-variant="${id}"]`, ring: ':focus-visible', shadow, style: true, pick: false, props: [BG, HOVER, TEXT, ...(id === 'secondary' ? [BORDER, WIDTH] : []), RADIUS, SHADOW], edge: id === 'secondary' ? LINE : '' });
  const badge = (tone, name, hint) => ({ id: `badge-${tone}`, name, hint, sel: `.tds-status[data-tone="${tone}"]`, edge: `var(--feedback-${tone}-border)`, props: [BG, TEXT, BORDER, WIDTH, RADIUS] });
  window.LAB_PARTS = { 'create-show': [
    ['Page', [
      { id: 'page-body', name: 'Page background', sel: 'body', props: [['bg', 'Background', 'body, .ds-shead']] }, // sayfanın üst şeridi de aynı zemindir
      { id: 'topbar', name: 'Top bar', sel: '.ds-topbar', props: [BG, BORDER, WIDTH] },
      { id: 'page-header', name: 'Page header', sel: '.ds-shead', props: [BG] },
      { id: 'sidebar', name: 'Sidebar', sel: '.sidebar', props: [BG, ['border', 'Lines', '.sidebar, .sb-header, .sb-footer']] },
      { id: 'sidebar-selected', name: 'Sidebar selected item', sel: '.sidebar .item.selected', props: [BG, TEXT, RADIUS] },
      { id: 'panel', name: 'Side panel', sel: '.ds-panel', shadow: 'none', props: [BG, BORDER, WIDTH, RADIUS, SHADOW] },
      { id: 'section', name: 'Section item', sel: '.tds-section-nav-item:not([data-status="current"])', edge: LINE, props: [BG, TEXT, BORDER, WIDTH, RADIUS] },
      { id: 'section-current', name: 'Section item selected', sel: '.tds-section-nav-item[data-status="current"]', edge: 'var(--border-selected)', props: [BG, TEXT, BORDER, WIDTH, RADIUS] },
      { id: 'banner', name: 'Info banner', sel: '.ds-banner[data-tone="info"]', props: [BG, TEXT, BORDER, WIDTH, RADIUS] },
      { id: 'progress', name: 'Progress bar', sel: '.ds-bar, .tds-progress-bar', props: [['bg-fill', 'Fill', ':is(.ds-bar, .tds-progress-bar) > span'], ['bg', 'Track'], RADIUS] },
    ]],
    ['Card', [
      { id: 'card', name: 'Card', sel: '.tds-card', shadow: 'none', props: [BG, BORDER, WIDTH, RADIUS, SHADOW] },
      { id: 'card-header', name: 'Card header', sel: '.tds-card-header', props: [BG, ['text', 'Title', '.tds-card-header-title'], ['text-sub', 'Subtitle', '.tds-card-header-subtitle'], ['line', 'Bottom line']] },
      { id: 'card-body', name: 'Card body', sel: '.tds-card-body', props: [BG] },
      { id: 'card-footer', name: 'Card footer', sel: '.tds-card-footer', props: [BG] },
    ]],
    ['Table', [
      { id: 'table-head', name: 'Header row', sel: '.tds-table-header-cell', props: [BG, TEXT, ['line', 'Bottom line']] },
      { id: 'table-row', name: 'Row', sel: '.ds-tr:not(.ds-region) > .tds-table-cell', props: [['bg', 'Background', '.ds-tr:not(.ds-region, :hover) > .tds-table-cell:not([aria-selected="true"])'], TEXT, ['line', 'Bottom line']] },
      { id: 'table-hover', name: 'Row on hover', sel: '.ds-tr:not(.ds-region):hover > .tds-table-cell', pick: false, props: [BG] },
      { id: 'table-selected', name: 'Row selected', sel: '.tds-table-cell[aria-selected="true"]', props: [BG] },
      { id: 'page', name: 'Page number', sel: '.tds-pagination-item:not([aria-current="page"])', props: [BG, TEXT] },
      { id: 'page-current', name: 'Page number selected', sel: '.tds-pagination-item[aria-current="page"]', props: [BG, TEXT] },
      { id: 'table-group', name: 'Group row', sel: '.ds-region', props: [BG, ['text', 'Text', '.ds-region-name']] },
    ]],
    ['Buttons', [btn('primary', 'Primary'), btn('secondary', 'Secondary'), btn('tertiary', 'Tertiary'), btn('ghost', 'Ghost'), btn('danger', 'Danger')]],
    ['Tabs', [
      { id: 'tab', name: 'Tab', sel: '.tds-tab-underline', props: [['text', 'Text', '.tds-tab-underline[aria-selected="false"]'], ['text-on', 'Selected text', '.tds-tab-underline[aria-selected="true"]'], ['bg-line', 'Selected line', '.tds-tabs[data-type="underline"] .tds-tabs-indicator']] },
      { id: 'segment', name: 'Segmented tab', sel: '.tds-tabs[data-type="segmented"]', shadow: 'none', edge: LINE, props: [BG, ['bg-on', 'Selected', '.tds-tabs[data-type="segmented"] .tds-tabs-indicator, .tds-tabs[data-type="segmented"]:not([data-motion="slide"]) .tds-tab-segment[aria-selected="true"]'], ['text', 'Text', '.tds-tab-segment[aria-selected="false"]'], ['text-on', 'Selected text', '.tds-tab-segment[aria-selected="true"]'], ['border', 'Selected border', '.tds-tabs[data-type="segmented"] .tds-tabs-indicator, .tds-tabs[data-type="segmented"]:not([data-motion="slide"]) .tds-tab-segment[aria-selected="true"]'], ['width', 'Selected border width', '.tds-tabs[data-type="segmented"] .tds-tabs-indicator, .tds-tabs[data-type="segmented"]:not([data-motion="slide"]) .tds-tab-segment[aria-selected="true"]'], RADIUS, ['radius-on', 'Selected radius', '.tds-tabs[data-type="segmented"] .tds-tabs-indicator, .tds-tabs[data-type="segmented"]:not([data-motion="slide"]) .tds-tab-segment[aria-selected="true"]'], ['shadow', 'Selected shadow', '.tds-tabs[data-type="segmented"] .tds-tabs-indicator, .tds-tabs[data-type="segmented"]:not([data-motion="slide"]) .tds-tab-segment[aria-selected="true"]']] },
    ]],
    ['Form', [
      { id: 'field', name: 'Input', sel: `${field}:not([data-state="read-only"])`, ring, shadow: 'none', edge: LINE, props: [BG, ['text', 'Text', '.tds-input-field, .tds-textarea-field, .tds-tag-input-field, .tds-select[data-filled] .tds-select-value'], BORDER, WIDTH, RADIUS, SHADOW] },
      { id: 'field-readonly', name: 'Input read-only', sel: `${field}[data-state="read-only"]`, edge: LINE, props: [BG, ['text', 'Text', '[data-state="read-only"] :is(.tds-input-field, .tds-textarea-field, .tds-tag-input-field, .tds-select-value)'], BORDER, WIDTH, RADIUS] },
      { id: 'label', name: 'Label', sel: '.tds-label', props: [['text', 'Text', '.tds-label-text']] },
      { id: 'checkbox', name: 'Checkbox', sel: '.tds-checkbox[aria-checked="false"]', edge: LINE, props: [BG, BORDER, WIDTH, RADIUS] },
      { id: 'checkbox-on', name: 'Checkbox checked', sel: '.tds-checkbox:not([aria-checked="false"])', edge: '', props: [BG, ['text', 'Mark'], BORDER, WIDTH, RADIUS] },
    ]],
    ['Badges', [
      badge('success', 'Success', 'Published, On tabii'), badge('neutral', 'Neutral', 'Draft, Not on tabii'), badge('warning', 'Warning', 'Unpublished'), badge('danger', 'Danger', 'Error'), badge('info', 'Info', 'Scheduled'),
      { id: 'tag', name: 'Tag', sel: '.tds-tag', edge: '', props: [BG, TEXT, BORDER, WIDTH, RADIUS] },
      { id: 'count', name: 'Count', sel: '.tds-badge-count', props: [BG, TEXT, RADIUS] },
    ]],
    ['Overlays', [
      { id: 'menu', name: 'Menu', sel: '.tds-menu', shadow: 'lg', edge: LINE, props: [BG, ['text', 'Text', '.tds-menu-item:not([data-destructive="true"])'], BORDER, WIDTH, RADIUS, SHADOW] },
      { id: 'menu-hover', name: 'Menu item on hover', sel: '.tds-menu-item:is(:hover, :focus-visible):not([aria-disabled="true"])', pick: false, props: [BG, TEXT] },
      { id: 'window', name: 'Window', sel: '.ds-modal-box, .ds-pub-box, .ds-pm-box .tds-card', shadow: 'xl', props: [BG, RADIUS, SHADOW] },
      { id: 'comments', name: 'Comments', sel: '.ds-comments', shadow: 'lg', props: [BG, BORDER, WIDTH, RADIUS, SHADOW] },
      { id: 'calendar', name: 'Calendar', sel: '.tds-calendar', shadow: 'lg', edge: '', props: [BG, TEXT, BORDER, WIDTH, RADIUS, SHADOW] },
      { id: 'toast', name: 'Toast', sel: '.ds-toast', shadow: 'lg', edge: '', props: [BG, TEXT, RADIUS, SHADOW] },
      { id: 'tooltip', name: 'Tooltip', sel: '.tds-tooltip-bubble', props: [['bg', 'Background', '.tds-tooltip-bubble, .tds-tooltip-arrow'], TEXT, RADIUS] },
    ]],
  ] };
})();
