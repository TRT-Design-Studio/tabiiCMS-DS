// Create Show demo: product manager'lara göstermek için çalışan bir prototip. Veri tabanı yok; her şey bellekte.
// Ekranlar: Figma Playground → Interactive bölümü (Create Show, Languages, Country Based, Episodes, Trailers, Publish Management).
// Akış kuralları: cms/moduller/show.md ve cms/kararlar/001-002. Upload ve Add (Episode/Trailer) bilerek çalışmaz.
(function () {
  const R = (n, p) => TDS.render(n, p);
  const E = TDS.esc;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const $ = (s, r = document) => r.querySelector(s);

  // ---------- Sabit veriler (dummy) ----------
  const LANGS = [['TR', 'Turkish'], ['EN', 'English'], ['AR', 'Arabic'], ['UR', 'Urdu'], ['ES', 'Spanish']];
  const LNAME = Object.fromEntries(LANGS);
  const REGIONS = ['Europe', 'Asia', 'Africa', 'Americas', 'Oceania'];
  const COUNTRIES = [
    ['TR', 'Türkiye', 'Europe', '+03:00'], ['DE', 'Germany', 'Europe', '+01:00'], ['AT', 'Austria', 'Europe', '+01:00'], ['NL', 'Netherlands', 'Europe', '+01:00'],
    ['BE', 'Belgium', 'Europe', '+01:00'], ['FR', 'France', 'Europe', '+01:00'], ['GB', 'United Kingdom', 'Europe', '+00:00'], ['AL', 'Albania', 'Europe', '+01:00'],
    ['BA', 'Bosnia and Herzegovina', 'Europe', '+01:00'], ['BG', 'Bulgaria', 'Europe', '+02:00'], ['HR', 'Croatia', 'Europe', '+01:00'], ['IT', 'Italy', 'Europe', '+01:00'],
    ['ES', 'Spain', 'Europe', '+01:00'], ['SE', 'Sweden', 'Europe', '+01:00'], ['CH', 'Switzerland', 'Europe', '+01:00'], ['MK', 'North Macedonia', 'Europe', '+01:00'], ['RU', 'Russia', 'Europe', '+03:00'],
    ['AZ', 'Azerbaijan', 'Asia', '+04:00'], ['KZ', 'Kazakhstan', 'Asia', '+05:00'], ['PK', 'Pakistan', 'Asia', '+05:00'], ['IN', 'India', 'Asia', '+05:30'], ['ID', 'Indonesia', 'Asia', '+07:00'],
    ['MY', 'Malaysia', 'Asia', '+08:00'], ['CN', 'China', 'Asia', '+08:00'], ['JP', 'Japan', 'Asia', '+09:00'], ['SA', 'Saudi Arabia', 'Asia', '+03:00'], ['AE', 'United Arab Emirates', 'Asia', '+04:00'],
    ['QA', 'Qatar', 'Asia', '+03:00'], ['KW', 'Kuwait', 'Asia', '+03:00'], ['JO', 'Jordan', 'Asia', '+03:00'], ['LB', 'Lebanon', 'Asia', '+03:00'],
    ['EG', 'Egypt', 'Africa', '+02:00'], ['MA', 'Morocco', 'Africa', '+01:00'], ['DZ', 'Algeria', 'Africa', '+01:00'], ['TN', 'Tunisia', 'Africa', '+01:00'],
    ['KE', 'Kenya', 'Africa', '+03:00'], ['NG', 'Nigeria', 'Africa', '+01:00'], ['ZA', 'South Africa', 'Africa', '+02:00'], ['SO', 'Somalia', 'Africa', '+03:00'],
    ['US', 'United States', 'Americas', '-05:00'], ['CA', 'Canada', 'Americas', '-05:00'], ['BR', 'Brazil', 'Americas', '-03:00'], ['MX', 'Mexico', 'Americas', '-06:00'],
    ['CO', 'Colombia', 'Americas', '-05:00'], ['AR', 'Argentina', 'Americas', '-03:00'], ['AU', 'Australia', 'Oceania', '+10:00'], ['NZ', 'New Zealand', 'Oceania', '+12:00'],
  ].map(([code, name, region, tz]) => ({ code, name, region, tz }));
  const CBYC = Object.fromEntries(COUNTRIES.map((c) => [c.code, c]));
  const years = Array.from({ length: 27 }, (_, i) => String(2026 - i)).join(', ');
  const OPT = {
    license: 'Standard VOD - TR package, Standard VOD - Global, Premium SVOD - MENA, AVOD - Free',
    priority: '1, 2, 3, 4, 5, 6, 7, 8, 9, 10', year: years,
    category: 'Series, Movie, Documentary, Kids, Live Event',
    badges: 'None, New, New episode, Exclusive, Top 10',
    age: 'General audience, 7+, 13+, 16+, 18+', subs: 'AVOD, SVOD, AVOD + SVOD',
    channel: 'TRT 1, TRT 2, TRT Belgesel, TRT Çocuk, tabii Original',
  };
  // Master bölümleri. Figma'da Primary Information çizili; diğer bölümlerin alanları staging'deki Series alanlarından gruplandı (öneri).
  const SECTIONS = [
    { id: 'primary', title: 'Primary Information', fields: [
      { k: 'title', label: 'Title', type: 'input', req: true, max: 80, help: 'Internal name. Viewers see the Display Title.' },
      { k: 'license', label: 'License', type: 'select', opts: OPT.license },
      { k: 'displayTitle', label: 'Display Title', type: 'input', help: 'Shown to viewers. If empty, Title is used.' },
      { k: 'originalTitle', label: 'Original Title', type: 'input' },
      { k: 'priority', label: 'Priority Score', type: 'select', opts: OPT.priority },
      { k: 'spot', label: 'Spot', type: 'input' },
      { k: 'announcement', label: 'Announcement', type: 'input' },
      { k: 'madeYear', label: 'Made Year', type: 'select', opts: OPT.year },
      { k: 'longDesc', label: 'Long Description', type: 'textarea', full: true },
    ] },
    { id: 'classification', title: 'Classification', fields: [
      { k: 'category', label: 'Category', type: 'select', opts: OPT.category },
      { k: 'badges', label: 'Badges', type: 'select', opts: OPT.badges },
      { k: 'genres', label: 'Genre', type: 'tags', full: true, ph: 'Add a genre and press Enter' },
      { k: 'tags', label: 'Tags', type: 'tags', full: true, ph: 'Add a tag and press Enter' },
    ] },
    { id: 'access', title: 'Access & Rules', fields: [
      { k: 'age', label: 'Age Restriction', type: 'select', opts: OPT.age },
      { k: 'subs', label: 'Subscription Categories', type: 'select', opts: OPT.subs },
      { k: 'kids', label: 'Eligible for kids profile', type: 'check', full: true },
    ] },
    { id: 'credits', title: 'Credits', fields: [
      { k: 'cast', label: 'Cast', type: 'tags', full: true, ph: 'Add a name and press Enter' },
      { k: 'directors', label: 'Directors', type: 'tags', ph: 'Add a name' },
      { k: 'writers', label: 'Writers', type: 'tags', ph: 'Add a name' },
      { k: 'channel', label: 'Channel', type: 'select', opts: OPT.channel },
      { k: 'mainTrailer', label: 'Main Trailer', type: 'select', opts: 'trailers' },
      { k: 'similar', label: 'Similar', type: 'tags', ph: 'Add a show' },
      { k: 'parental', label: 'Parental Guidance', type: 'tags', ph: 'Violence, Fear…' },
    ] },
    { id: 'seo', title: 'SEO', fields: [
      { k: 'seoTitle', label: 'SEO Title', type: 'input', max: 60, help: 'Shown in search results.' },
      { k: 'seoDesc', label: 'SEO Description', type: 'textarea' },
    ] },
  ];
  const MFIELDS = SECTIONS.flatMap((s) => s.fields);
  const LFIELDS = [
    { k: 'displayTitle', label: 'Display Title', type: 'input', req: true, max: 80 },
    { k: 'spot', label: 'Spot', type: 'input' },
    { k: 'longDesc', label: 'Long Description', type: 'textarea' },
    { k: 'tags', label: 'Tags', type: 'tags', ph: 'Add a tag and press Enter' },
    { k: 'announcement', label: 'Announcement', type: 'input' },
    { k: 'seoTitle', label: 'SEO Title', type: 'input', max: 60 },
    { k: 'seoDesc', label: 'SEO Description', type: 'input' },
  ];
  const CFIELDS = {
    Master: [{ k: 'displayTitle', label: 'Display Title' }, { k: 'announcement', label: 'Announcement' }, { k: 'spot', label: 'Spot' }, { k: 'badges', label: 'Badges', type: 'select', opts: OPT.badges }, { k: 'longDesc', label: 'Long Description', type: 'textarea' }],
    Lang: [{ k: 'displayTitle', label: 'Display Title' }, { k: 'spot', label: 'Spot' }, { k: 'announcement', label: 'Announcement' }, { k: 'longDesc', label: 'Long Description', type: 'textarea' }],
  };

  // ---------- Zaman yardımcıları ----------
  const pad = (n) => String(n).padStart(2, '0');
  const toLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const dayShift = (days, h = 0, m = 0) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return toLocal(d); };
  const nowLocal = () => toLocal(new Date());
  const fmt = (v) => { if (!v) return ''; const [d, t] = v.split('T'); const [y, mo, da] = d.split('-'); return `${da}.${mo}.${y} ${t}`; };
  const ago = (ts) => { const s = Math.round((Date.now() - ts) / 1000); if (s < 45) return 'just now'; const m = Math.round(s / 60); if (m < 60) return `${m} minute${m > 1 ? 's' : ''} ago`; const h = Math.round(m / 60); if (h < 24) return `${h} hour${h > 1 ? 's' : ''} ago`; const d = Math.round(h / 24); return `${d} day${d > 1 ? 's' : ''} ago`; };

  // ---------- Veri ----------
  const emptyLang = () => ({ status: 'Draft', f: {} });
  const blank = () => ({
    saved: false, pg: '', created: 0, cms: 'Draft', tabii: 'Not on tabii',
    m: { genres: [], tags: [], cast: [], directors: [], writers: [], similar: [], parental: [], kids: false },
    langs: Object.fromEntries(LANGS.map(([c]) => [c, emptyLang()])),
    cb: {}, // { TR: { Master: { displayTitle: '…' }, EN: {…} } }
    pm: Object.fromEntries(COUNTRIES.map((c) => [c.code, null])),
    episodes: [], trailers: [], comments: [],
  });
  const STAT = ['Published', 'Published', 'Published', 'Published', 'Published', 'Published', 'Unpublished', 'Error', 'Draft', 'Draft'];
  const sample = () => {
    const d = blank();
    Object.assign(d, { saved: true, pg: 'PG0000011604', created: Date.now() - 2 * 864e5, cms: 'Published', tabii: 'On tabii' });
    Object.assign(d.m, {
      title: 'Kış Masalı', license: 'Standard VOD - TR package', displayTitle: 'Kış Masalı', originalTitle: 'Kış Masalı', priority: '8',
      spot: "Karadeniz'de bir kış, üç hayatı değiştirir.", announcement: 'Yeni bölüm her cuma', madeYear: '2024',
      longDesc: 'Karadeniz kıyısındaki bir köyde kara saplanan üç yabancı, bir kış boyunca eski sırlarla yüzleşir.',
      category: 'Series', badges: 'New episode', genres: ['Drama', 'Family'], tags: ['Karadeniz', 'Kış'], age: '13+', subs: 'AVOD + SVOD', kids: false,
      cast: ['Ayşe Yılmaz', 'Mehmet Kaya', 'Deniz Arslan'], directors: ['Selin Demir'], writers: ['Can Öztürk'], channel: 'TRT 1', mainTrailer: 'Kış Masalı · Main Trailer',
      similar: [], parental: [], seoTitle: 'Kış Masalı | tabii', seoDesc: "Karadeniz'de geçen bir kış hikâyesi.",
    });
    d.langs.TR = { status: 'Published', f: { displayTitle: 'Kış Masalı', spot: "Karadeniz'de bir kış, üç hayatı değiştirir.", longDesc: d.m.longDesc, tags: ['Dram'], announcement: 'Yeni bölüm her cuma', seoTitle: 'Kış Masalı | tabii', seoDesc: "Karadeniz'de geçen bir kış hikâyesi." } };
    d.langs.EN = { status: 'Draft', f: { displayTitle: "Winter's Tale", spot: 'A winter on the Black Sea coast changes three lives.', longDesc: 'Three strangers are snowed in at a village on the Black Sea coast. Over one winter, old secrets come to light.', tags: ['Drama', 'Family'], announcement: 'New episodes every Friday' } };
    d.langs.AR = { status: 'Published', f: { displayTitle: 'حكاية شتاء', spot: 'شتاء على ساحل البحر الأسود يغير ثلاث حيوات.', longDesc: 'ثلاثة غرباء عالقون في قرية على ساحل البحر الأسود.', tags: ['دراما'], announcement: 'حلقات جديدة كل جمعة', seoTitle: 'حكاية شتاء | tabii', seoDesc: 'قصة شتاء على البحر الأسود.' } };
    d.langs.ES = { status: 'Draft', f: { displayTitle: 'Cuento de invierno', spot: 'Un invierno en el mar Negro cambia tres vidas.' } };
    d.cb = { TR: { Master: { displayTitle: 'Kış Masalı: Karadeniz', announcement: 'Yeni bölüm cuma 20:00’de', badges: 'Top 10' } }, DE: { Master: { badges: 'Exclusive' } } };
    const live = { s: dayShift(-60, 10), e: '', noEnd: true, a: dayShift(-60, 10), soon: false };
    COUNTRIES.forEach((c) => { d.pm[c.code] = clone(live); });
    d.pm.TR = { s: dayShift(-80, 10), e: '', noEnd: true, a: dayShift(-80, 20), soon: false };
    d.pm.DE = { s: dayShift(18, 0), e: dayShift(200, 0), noEnd: false, a: dayShift(18, 20), soon: true };
    d.pm.AL = { s: dayShift(4, 0), e: '', noEnd: true, a: dayShift(4, 0), soon: false };
    d.pm.EG = { s: dayShift(-300, 0), e: dayShift(-20, 0), noEnd: false, a: dayShift(-300, 0), soon: false };
    d.pm.RU = null; d.pm.CN = null; d.pm.KE = null;
    d.episodes = Array.from({ length: 24 }, (_, i) => {
      const s = i < 12 ? 1 : 2; const e = (i % 12) + 1;
      return { id: `ep${i}`, season: s, ep: e, name: `Kış Masalı · ${i + 1}. Bölüm`, cid: `PGQW3750${String(1001 + i).slice(-4)}`, cms: s === 2 && e > 9 ? 'Draft' : STAT[i % STAT.length], tabii: STAT[i % STAT.length] === 'Published' && !(s === 2 && e > 9), langs: 4 + (i % 2), countries: 44 };
    });
    const types = ['Main Trailer', 'Trailer', 'Teaser', 'Clip-Up'];
    d.trailers = Array.from({ length: 12 }, (_, i) => ({ id: `tr${i}`, season: i < 6 ? 1 : 2, type: types[i % 4], name: i === 0 ? 'Kış Masalı · Main Trailer' : `Kış Masalı · ${types[i % 4]} ${Math.floor(i / 4) + 1}`, cid: `PGTR3750${String(2001 + i).slice(-4)}`, cms: STAT[(i + 3) % STAT.length], tabii: STAT[(i + 3) % STAT.length] === 'Published', langs: 3, countries: 44 }));
    d.comments = [{ who: 'Ayşe Çavdar', when: Date.now() - 3 * 36e5, text: 'English texts are ready for review.' }];
    return d;
  };

  // ---------- Durum ----------
  let D = blank();
  let SNAP = clone(D);
  const ui = {
    tab: 'master', section: 'primary', titleError: false, dirty: false, savedAt: 0, warnedDraft: false, asideTab: 'general', demoOpen: false,
    lang: 'EN',
    cbSel: new Set(['TR']), cbMode: 'Master', cbFilter: 'all', cbSearch: '', cbOpen: { Europe: true },
    tables: { episodes: { q: '', season: 'All seasons', page: 1, per: 10, sel: new Set() }, trailers: { q: '', season: 'All seasons', page: 1, per: 10, sel: new Set() } },
    pmSel: new Set(COUNTRIES.map((c) => c.code)), pmOpen: { Europe: true }, pmFilter: 'all', pmSearch: '', pmDirty: new Set(), pmForm: {}, pmErr: '', pmConfirm: false,
  };

  // ---------- Yardımcılar ----------
  const filled = (v) => Array.isArray(v) ? v.length > 0 : typeof v === 'boolean' ? v : v != null && String(v).trim() !== '';
  const secCount = (s) => ({ done: s.fields.filter((f) => filled(D.m[f.k])).length, total: s.fields.length });
  const allCount = () => SECTIONS.reduce((a, s) => { const c = secCount(s); return { done: a.done + c.done, total: a.total + c.total }; }, { done: 0, total: 0 });
  const langCount = (c) => LFIELDS.filter((f) => filled(D.langs[c].f[f.k])).length;
  const showTitle = () => (D.m.title || '').trim();
  const status = (Label, Tone, extra = {}) => R('status', { Label, Tone, Size: 'Small', ...extra });
  const CMS_TONE = { Published: 'Success', Draft: 'Neutral', Unpublished: 'Warning', Error: 'Danger' };
  const btn = (Label, Variant = 'Secondary', Size = 'Small', attrs = '', extra = {}) => R('button', { Label, Variant, Size, attrs, ...extra });
  // Build bu sayfadaki ikonları metinden toplar (lib/icons.mjs); değişkenle verilenler burada açıkça yazılır.
  const ICONS_USED = [{ Icon: 'SidebarSimple' }, { Icon: 'MagnifyingGlass' }, { Icon: 'Bell' }, { Icon: 'Plus' }, { Icon: 'UploadSimple' }, { Icon: 'Copy' }, { Icon: 'CaretDown' }, { Icon: 'CaretRight' }];
  void ICONS_USED;
  const iconBtn = (Icon, label, attrs = '', Variant = 'Ghost', Size = 'Small') => R('icon-button', { Icon, label, Variant, Size }).replace('<button', `<button ${attrs}`);
  const toast = (text, tone = 'info') => {
    let box = $('.ds-toasts'); if (!box) { box = document.createElement('div'); box.className = 'ds-toasts'; document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'ds-toast'; t.dataset.tone = tone; t.setAttribute('role', 'status'); t.textContent = text; box.appendChild(t);
    setTimeout(() => t.remove(), 3600);
  };
  const confirmBox = (title, text, okLabel, onOk, danger) => {
    const m = document.createElement('div'); m.className = 'ds-modal';
    m.innerHTML = `<div class="ds-modal-box" role="dialog" aria-modal="true" aria-label="${E(title)}"><h2>${E(title)}</h2><p>${E(text)}</p><div class="ds-modal-actions">${btn('Cancel', 'Secondary', 'Medium', 'data-x="no"')}${btn(okLabel, danger ? 'Danger' : 'Primary', 'Medium', 'data-x="ok"')}</div></div>`;
    document.body.appendChild(m);
    m.querySelector('[data-x="ok"]').focus();
    const close = () => { m.remove(); document.removeEventListener('keydown', esc); };
    const esc = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc);
    m.addEventListener('click', (e) => { const x = e.target.closest('[data-x]'); if (e.target === m || (x && x.dataset.x === 'no')) close(); else if (x) { close(); onOk(); } });
  };
  const cardHead = (title, subtitle, trailing, attrs = '') => `<div class="tds-card-header" data-trailing="${trailing ? 'slot-h' : 'none'}" ${attrs}><div class="tds-card-header-text"><span class="tds-card-header-title">${E(title)}</span>${subtitle != null ? `<span class="tds-card-header-subtitle">${E(subtitle)}</span>` : ''}</div>${trailing ? `<div class="tds-card-header-slot">${trailing}</div>` : ''}</div>`;
  const cardHeadV = (title, subtitle, slot) => `<div class="tds-card-header" data-trailing="slot-v"><div class="tds-card-header-text"><span class="tds-card-header-title">${E(title)}</span>${subtitle != null ? `<span class="tds-card-header-subtitle">${E(subtitle)}</span>` : ''}</div><div class="tds-card-header-slot">${slot}</div></div>`;
  const card = (head, body, { flush = false, attrs = '', foot = '' } = {}) => `<section class="tds-card" data-style="default"${flush ? ' data-flush' : ''} ${attrs}>${head}${body != null ? `<div class="tds-card-body">${body}</div>` : ''}${foot}</section>`;

  // Alanlar. path: "m:title", "l:EN:spot", "c:displayTitle". Değer bellekteki veriden gelir.
  let fid = 0;
  const fieldHtml = (f, path, value, { placeholder = '', message = '', tone = 'Helper', error = false, disabled = false, options } = {}) => {
    const id = `f${++fid}`;
    const st = error ? 'Error' : disabled ? 'Disabled' : 'Live';
    const label = f.type === 'check' ? '' : R('label', { Label: f.label, Required: !!f.req, Help: !!f.help, HelpText: f.help || '', htmlFor: id, fill: true });
    let ctl = '';
    if (f.type === 'select') {
      const opts = options || f.opts;
      ctl = R('select', { State: st, Options: opts, chosen: value || '', Value: placeholder || 'Select an option', id, width: '100%', label: f.label }).replace('<button type="button" class="tds-select"', `<button type="button" data-f="${path}" class="tds-select"`);
    } else if (f.type === 'textarea') {
      ctl = R('textarea', { State: st, Value: placeholder || 'Write text here …', id, width: '100%' }).replace('<textarea class="tds-textarea-field"', `<textarea data-f="${path}" rows="3" class="tds-textarea-field"`).replace('></textarea>', `>${E(value || '')}</textarea>`);
      if (st !== 'Live') ctl = ctl.replace(/placeholder="[^"]*"/, `placeholder="${E(placeholder)}"`);
    } else if (f.type === 'tags') {
      ctl = `<div data-f="${path}">${R('tag-input', { Tags: (value || []).join(', '), Placeholder: placeholder || f.ph || 'Add tags…', State: disabled ? 'Disabled' : 'Live' })}</div>`;
    } else if (f.type === 'check') {
      ctl = `<div class="ds-check" data-check="${path}">${R('checkbox', { Checked: value ? 'True' : 'False', label: f.label, static: true })}<span>${E(f.label)}</span></div>`;
    } else {
      ctl = R('input', { State: st, value: value || '', placeholder: placeholder || (f.label === 'Title' ? 'Kış Masalı' : 'Placeholder text'), id, width: '100%', Counter: !!f.max, 'Counter Text': `0/${f.max || 80}`, attrs: `data-f="${path}"` });
    }
    const msg = message ? R('field-message', { Tone: error ? 'Error' : tone, Text: message, fill: true }) : '';
    return `<div class="ds-field${f.full ? ' ds-full' : ''}">${label}${ctl}${msg}</div>`;
  };

  // ---------- Sidebar (interaction/reference/sidebar ile aynı: Expanded 248 ↔ Rail 68, sürükleyerek veya düğmeyle) ----------
  const SB = [
    { items: [{ label: 'Overview', Icon: 'SquaresFour' }] },
    { title: 'FAVORİLER', items: [{ label: 'Asset HQ', Icon: 'FolderOpen' }, { label: 'Publish Management', Icon: 'MonitorPlay' }] },
    { title: 'İÇERİK YÖNETİMİ', items: [{ label: 'Content', Icon: 'Stack', sub: ['Shows', 'Movies', 'Episodes', 'Persons'] }, { label: 'Live & Fast', Icon: 'Broadcast' }, { label: 'Categories & Genres', Icon: 'Tag' }] },
    { title: 'KÜRASYON & VİTRİN', items: [{ label: 'Rows', Icon: 'Rows' }, { label: 'Queues', Icon: 'FlowArrow' }, { label: 'Menu Items', Icon: 'ListBullets' }, { label: 'Menus', Icon: 'List' }] },
    { title: 'YÖNETİM', items: [{ label: 'Users & Roles', Icon: 'UsersThree' }, { label: 'Audit Log', Icon: 'ClipboardText' }, { label: 'RBAC', Icon: 'ShieldCheck' }, { label: 'Settings', Icon: 'Gear' }, { label: 'Help', Icon: 'Question' }] },
  ];
  const LOGO = '<svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M22 0H6C2.686 0 0 2.686 0 6V22C0 25.314 2.686 28 6 28H22C25.314 28 28 25.314 28 22V6C28 2.686 25.314 0 22 0Z" fill="#171717"/><path d="M22.451 14.024L24 10.099L19.634 8.397L17.897 4L14 5.56L10.056 4L8.366 8.35L4 10.099L5.549 14.024L4 17.948L8.366 19.65L10.056 24L13.953 22.44L17.85 24L19.54 19.65L23.906 17.948L22.451 14.024ZM14.845 16.955L14 19.083L13.155 16.955L9.728 18.326L11.089 14.875L8.977 14.024L11.089 13.173L9.728 9.721L13.155 11.092L14 8.965L14.845 11.092L18.272 9.721L16.911 13.173L19.024 14.024L16.911 14.875L18.272 18.326L14.845 16.955Z" fill="#FAFAFA"/></svg><span class="ds-wordmark"><svg class="ds-sb-label" width="46" height="28" viewBox="36 0 46 28" fill="none" aria-label="tabii"><path d="M72.993 6.059V9.406H76.454V6.059H72.993ZM72.993 10.427V22.569H76.454V10.427H72.993Z" fill="#171717"/><path d="M78.27 6.059V9.406H81.73V6.059H78.27ZM78.27 10.427V22.569H81.73V10.427H78.27Z" fill="#171717"/><path d="M42.809 13.376V10.199H39.461V6H36V19.333C36 21.092 37.418 22.511 39.177 22.511H42.752V19.333H39.404V13.376H42.809Z" fill="#171717"/><path d="M53.305 10.197V11.559C52.283 10.651 50.978 10.141 49.56 10.141C46.269 10.141 43.659 12.978 43.659 16.495C43.659 20.013 46.326 22.85 49.56 22.85C50.978 22.85 52.283 22.339 53.305 21.431V22.623H56.766V10.197H53.305ZM53.305 19.389H47.29V13.375H53.305V19.389Z" fill="#171717"/><path d="M65.56 10.144C64.142 10.144 62.837 10.654 61.816 11.562V6.059H58.355V22.569H61.816V21.378C62.837 22.286 64.142 22.796 65.56 22.796C68.851 22.796 71.461 19.959 71.461 16.442C71.461 12.981 68.794 10.144 65.56 10.144ZM67.83 19.392H61.816V13.378H67.83V19.392Z" fill="#171717"/></svg></span>';
  const sidebarHtml = () => `<aside class="sidebar ds-sb" id="ds-sb" aria-label="Main navigation" style="width:248px">`
    + `<div class="sb-header"><div class="logo">${LOGO}</div></div><nav class="sb-nav">`
    + SB.map((g) => `<div class="sb-group">${g.title ? `<div class="group-label"><p class="ds-sb-label">${g.title}</p></div>` : ''}`
      + g.items.map((it) => {
        const icon = it.Icon === 'Stack' ? TDS.icon('Stack', 20, 'Fill') : TDS.icon(it.Icon, 20);
        const b = `<button type="button" class="item${it.sub ? ' selected' : ''}" data-sbitem="${it.label}" data-title="${it.label}" aria-label="${it.label}"${it.sub ? ' aria-expanded="true"' : ''}>${icon}<span class="text ds-sb-label">${it.label}</span>${it.sub ? `<span class="caret ds-sb-label">${TDS.icon('CaretUp', 16)}</span>` : ''}</button>`;
        return b + (it.sub ? `<div class="sub" data-sbsub><div><div class="sub-wrap"><div class="ds-sub-list">${it.sub.map((x) => `<button type="button" class="ds-sub-item${x === 'Shows' ? ' selected' : ''}" data-sbitem="${x}"${x === 'Shows' ? ' aria-current="page"' : ''}>${x}</button>`).join('')}</div></div></div></div>` : '');
      }).join('') + '</div>').join('')
    + `</nav><div class="sb-footer"><button type="button" class="ds-user" data-sbitem="Account" data-title="Ayşe Çavdar"><span class="ds-avatar">AC</span><span class="ds-user-text ds-sb-label"><span class="ds-user-name">Ayşe Çavdar</span><span class="ds-user-mail">ayse.cavdar@trt.net.tr</span></span><span class="ds-sb-label ds-user-caret">${TDS.icon('CaretUpDown', 16)}</span></button></div>`
    + `<div class="ds-handle" role="separator" aria-orientation="vertical" aria-label="Resize sidebar" tabindex="0" data-tds-tooltip="Drag to resize sidebar" data-tds-placement="Right"><span></span></div></aside>`;
  // Hareket: referanstaki gibi genişlik her karede değişir; 160 px altı Rail.
  const SB_RAIL = 68, SB_SNAP = 160, SB_FULL = 248, SB_DUR = 400;
  const bez = (x1, y1, x2, y2) => { const f = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3; return (x) => { let lo = 0, hi = 1, t = x; for (let i = 0; i < 20; i++) { t = (lo + hi) / 2; if (f(x1, x2, t) < x) lo = t; else hi = t; } return f(y1, y2, t); }; };
  const sbEase = bez(0.32, 0.72, 0, 1);
  const sb = { w: SB_FULL, anim: null };
  const sbTarget = () => (sb.anim ? sb.anim.to : sb.w);
  const sbPaint = () => {
    const el = $('#ds-sb'); if (!el) return;
    el.style.width = `${sb.w}px`;
    const rail = sbTarget() < SB_SNAP;
    el.classList.toggle('rail', rail);
    el.querySelectorAll('[data-title]').forEach((n) => (rail ? (n.title = n.dataset.title) : n.removeAttribute('title')));
  };
  const sbGlide = (to) => {
    if (sb.anim) { cancelAnimationFrame(sb.anim.raf); sb.anim = null; }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { sb.w = to; sbPaint(); return; }
    const from = sb.w, t0 = performance.now(), a = (sb.anim = { to });
    const step = (t) => { if (sb.anim !== a) return; const p = Math.min(1, (t - t0) / SB_DUR); sb.w = from + (to - from) * sbEase(p); sbPaint(); if (p < 1) a.raf = requestAnimationFrame(step); else { sb.anim = null; sb.w = to; sbPaint(); } };
    sbPaint(); a.raf = requestAnimationFrame(step);
  };
  const sbToggle = () => sbGlide(sbTarget() < SB_SNAP ? SB_FULL : SB_RAIL);
  const topbar = () => `<header class="ds-topbar">${iconBtn('SidebarSimple', 'Toggle sidebar (⌘B)', 'data-act="sbtoggle"')}`
    + `<nav class="ds-crumbs" aria-label="Breadcrumb"><a data-act="nav">Show Dashboard</a>${TDS.icon('CaretRight', 12)}<span class="cur">${E(D.saved ? showTitle() || 'Create Show' : 'Create Show')}</span></nav>`
    + `<span class="sp"></span>${iconBtn('MagnifyingGlass', 'Search', 'data-act="nav"')}${iconBtn('Bell', 'Notifications', 'data-act="nav"')}</header>`;
  const phDesc = () => {
    const c = allCount();
    const saved = !D.saved ? 'not saved yet' : ui.dirty ? 'unsaved changes' : `last saved ${ago(ui.savedAt || D.created)}`;
    return `<span class="ds-ph-desc" data-r="ph">${E(showTitle() || 'Untitled show')} • ${c.done}/${c.total} fields complete • ${saved}</span>`;
  };
  const pageHeader = () => `<div class="ds-ph"><div class="ds-ph-text">${D.saved ? '<span class="ds-ph-eyebrow">Shows</span>' : ''}<h1 class="ds-ph-title">${E(D.saved ? showTitle() || 'Create Show' : 'Create Show')}</h1>${phDesc()}</div>`
    + `<div class="ds-ph-actions">${btn('Save', 'Primary', 'Medium', 'data-act="save"')}${btn('Cancel', 'Secondary', 'Medium', 'data-act="cancel"')}</div></div>`;
  const TABS = [['master', 'Master'], ['languages', 'Languages'], ['country', 'Country Based'], ['episodes', 'Episodes'], ['trailers', 'Trailers'], ['publish', 'Publish Management']];
  const tabsHtml = () => {
    const sel = TABS.findIndex(([k]) => k === ui.tab) + 1;
    const locked = D.saved ? '' : '2, 3, 4, 5, 6';
    return `<div data-tabs="main">${R('tabs', { Type: 'Segmented', Motion: 'Slide', Labels: TABS.map((t) => t[1]).join(', '), Selected: sel, Locked: locked, label: 'Show sections' })}</div>`;
  };

  // Sağ panel
  const aside = () => {
    const tabs = `<div class="ds-aside-tabs" data-tabs="aside">${R('tabs', { Type: 'Underline', Motion: 'Slide', 'Tab Width': 'Fill', Width: '216', Gap: 'Spacing/0', 'Row Padding': 'Spacing/0', Labels: 'General, Comments', Selected: ui.asideTab === 'general' ? 1 : 2, label: 'Details' })}</div>`;
    if (ui.asideTab === 'comments') {
      const list = D.comments.length ? D.comments.map((c) => `<div class="ds-comment"><small>${E(c.who)} · ${ago(c.when)}</small>${E(c.text)}</div>`).join('') : '<p class="ds-hint">No comments yet.</p>';
      return `<aside class="ds-aside"><div class="ds-aside-in" data-r="aside">${tabs}<div class="ds-aside-sec">${list}</div><div class="ds-aside-sec"><div class="ds-field">${R('textarea', { Value: 'Write a comment…', width: '100%' }).replace('<textarea', '<textarea data-comment rows="3"')}</div>${btn('Post comment', 'Secondary', 'Small', 'data-act="comment"')}</div></div></aside>`;
    }
    const cms = D.saved ? status(D.cms, CMS_TONE[D.cms], { 'Show dot': false, 'Show icon': true, Leading: 'Stack' }) : status('Not saved', 'Neutral');
    const tabii = status(D.tabii, D.tabii === 'On tabii' ? 'Success' : 'Neutral', { 'Show dot': false, 'Show icon': true, Leading: 'TabiiIcon' });
    const pub = D.cms === 'Published' ? btn('Unpublish', 'Secondary', 'Small', 'data-act="unpublish"') : btn('Publish', 'Secondary', 'Small', 'data-act="publish"');
    const info = [['Content Type', 'Show'], ['PG Code', D.pg || '—'], ['Created', D.saved ? ago(D.created) : '—'], ['', D.saved ? 'Created by Ayşe Çavdar' : ''], ['Modified', D.saved ? ago(ui.savedAt || D.created) : '—']];
    return `<aside class="ds-aside"><div class="ds-aside-in" data-r="aside">${tabs}`
      + `<div class="ds-aside-sec"><span class="ds-aside-label">Status</span><div class="ds-kv"><span>CMS</span><span>${cms}</span></div><div class="ds-kv"><span>TABII</span><span>${tabii}</span></div>${pub}<span class="ds-hint">${D.saved ? 'tabii status is set by the tabii team.' : 'Save the show to publish it.'}${D.saved ? ` Last saved ${ago(ui.savedAt || D.created)}.` : ''}</span></div>`
      + `<div class="ds-aside-sec"><span class="ds-aside-label">Preview</span>${btn('Open Preview', 'Secondary', 'Small', 'data-act="preview"', { 'Icon Left': true, iconLeft: 'ArrowSquareOut' })}<span class="ds-hint">No preview is set up for the content type of this entry.</span></div>`
      + `<div class="ds-aside-sec"><span class="ds-aside-label">Info</span><dl class="ds-info">${info.map(([k, v]) => `${k ? `<dt>${k}</dt>` : ''}<dd>${E(v)}</dd>`).join('')}</dl></div>`
      + `</div></aside>`;
  };

  // ---------- Master ----------
  const navHtml = () => {
    const c = allCount();
    const items = SECTIONS.map((s) => {
      const n = secCount(s);
      const st = s.id === 'primary' && ui.titleError ? 'Error' : n.done === n.total ? 'Complete' : s.id === ui.section ? 'Current' : 'Empty';
      return R('section-nav-item', { Label: s.title, Counter: `${n.done}/${n.total}`, Status: st }).replace('<button', `<button data-sec="${s.id}"`);
    }).join('');
    const pct = Math.round((c.done / c.total) * 100);
    return `<div class="ds-panel" data-r="nav">${items}<div class="ds-progress"><span class="ds-progress-label">Overall progress</span><span class="ds-progress-value">${c.done}/${c.total} fields complete</span><div class="ds-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div></div></div>`;
  };
  const secHead = (s) => {
    const n = secCount(s);
    const badge = n.done === n.total ? status('Complete', 'Success') : status('Incomplete', n.done ? 'Warning' : 'Danger');
    return cardHead(s.title, `${n.done}/${n.total} complete`, badge, `data-r="head-${s.id}"`);
  };
  const trailerOpts = () => (D.trailers.length ? D.trailers.map((t) => t.name).join(', ') : 'No trailers yet');
  const uploadCard = (title, items) => card(cardHead(title, 'Uploads are not part of this demo', status('Not in demo', 'Neutral')),
    `<div class="ds-uploads">${items.map(([l, req]) => `<div class="ds-field"><span class="ds-row-top" style="font:var(--text-sm-medium)">${E(l)}${req ? ' <span style="color:var(--feedback-danger-text)">*</span>' : ''}</span><div class="ds-upload"><b>Click to insert or upload</b>SVG, PNG or JPEG (max. 800x400)<div class="ds-upload-actions" data-tds-tooltip="The upload component isn't finished yet">${iconBtn('Plus', 'Insert from media', 'data-act="upload"', 'Secondary', 'XSmall')}${iconBtn('UploadSimple', 'Upload', 'data-act="upload"', 'Secondary', 'XSmall')}</div></div></div>`).join('')}</div>`);
  const master = () => {
    const cards = SECTIONS.map((s) => {
      const body = `<div class="ds-grid2">${s.fields.map((f) => {
        const err = f.k === 'title' && ui.titleError;
        const msg = err ? 'Enter a title to save the show.' : f.k === 'displayTitle' && !filled(D.m.displayTitle) && showTitle() ? `Empty: viewers see "${showTitle()}".` : '';
        return fieldHtml(f, `m:${f.k}`, D.m[f.k], { error: err, message: msg, options: f.opts === 'trailers' ? trailerOpts() : undefined });
      }).join('')}</div>`;
      const c = card(secHead(s), body, { attrs: `id="sec-${s.id}"` });
      return s.id === 'primary' ? c + uploadCard('Media & Visual Assets', [['Main Image with Logo', 1], ['Cover Image'], ['Mobil Cover Image']]) : c;
    }).join('');
    return `<div class="ds-form">${navHtml()}<div class="ds-stack">${cards}</div></div>`;
  };

  // ---------- Languages ----------
  const LANG_TONE = { Published: 'Success', Unpublished: 'Danger', Draft: 'Neutral' };
  TDS.defineMenu('ds-lang-status', (t) => ({ label: 'Language status', Width: 180, Items: ['Published', 'Unpublished', 'Draft'].map((l) => ({ Label: l, value: l, Check: l === D.langs[t.dataset.langStatus].status })) }));
  const langList = () => `<div class="ds-panel" data-r="langs"><div class="ds-panel-head"><span>Languages</span><span>${LANGS.length}</span></div>`
    + LANGS.map(([c, n]) => {
      const st = D.langs[c].status;
      const s = R('status', { Label: st, Tone: LANG_TONE[st], Size: 'Small', Interactive: 'True', 'Show dot': false }).replace('data-tds-menu="status"', `data-tds-menu="ds-lang-status" data-lang-status="${c}"`);
      return `<div class="ds-row-btn" role="button" tabindex="0" data-lang="${c}" aria-current="${ui.lang === c}"><span class="ds-row-top">${n} <span class="code">${c}</span><span class="cnt">${langCount(c)}/${LFIELDS.length}</span></span><span>${s}</span></div>`;
    }).join('')
    + (() => { const p = LANGS.filter(([c]) => D.langs[c].status === 'Published').length; const pct = Math.round((p / LANGS.length) * 100); return `<div class="ds-progress"><span class="ds-progress-label">Published</span><span class="ds-progress-value">${p}/${LANGS.length} languages</span><div class="ds-bar"><span style="width:${pct}%"></span></div></div>`; })()
    + '</div>';
  const languages = () => {
    const c = ui.lang; const L = D.langs[c];
    const n = langCount(c);
    const head = cardHead(`${LNAME[c]} · Primary Information`, `${n}/${LFIELDS.length} complete · changes save the language as Draft`, status(n === LFIELDS.length ? 'Complete' : 'Incomplete', n === LFIELDS.length ? 'Success' : 'Warning'), 'data-r="lang-head"');
    const body = `<div class="ds-col">${LFIELDS.map((f) => {
      const base = D.m[f.k];
      const ph = Array.isArray(base) ? (base.length ? base.join(', ') : '') : base || (f.k === 'displayTitle' ? showTitle() : '');
      let msg = '';
      if (f.k === 'displayTitle') msg = `Master: ${D.m.displayTitle || showTitle() || '—'}`;
      else if (f.k === 'longDesc') msg = c === 'TR' ? 'Empty fields show the Master value.' : `Master text is in Turkish. Write the ${LNAME[c]} version; do not translate word for word.`;
      else if (!filled(L.f[f.k]) && filled(base)) msg = 'Grey text is the Master value. Type to set a value for this language.';
      return fieldHtml(f, `l:${c}:${f.k}`, L.f[f.k], { placeholder: f.type === 'tags' ? ph : ph || undefined, message: msg });
    }).join('')}</div>`;
    return `<div class="ds-form">${langList()}<div class="ds-stack">${card(head, body)}${uploadCard('Media & Visual Assets', [['Main Image with Logo', 1], ['Cover Image'], ['Mobil Cover Image']])}</div></div>`;
  };

  // ---------- Country Based ----------
  const cbEdited = (code) => { const o = D.cb[code]; return !!o && Object.values(o).some((m) => Object.values(m).some(filled)); };
  const cbModeKey = () => (ui.cbMode === 'Master' ? 'Master' : ui.cbMode);
  const cbBase = (k) => (ui.cbMode === 'Master' ? D.m[k] : (D.langs[ui.cbMode].f[k] || D.m[k]));
  const cbVal = (code, k) => (((D.cb[code] || {})[cbModeKey()] || {})[k]);
  const ck = (checked, attrs, label) => R('checkbox', { Checked: checked, label, static: true }).replace('<button', `<button ${attrs}`);
  const cbList = () => {
    const q = ui.cbSearch.trim().toLowerCase();
    const edited = COUNTRIES.filter((c) => cbEdited(c.code));
    const match = (c) => (!q || c.name.toLowerCase().includes(q)) && (ui.cbFilter === 'all' || cbEdited(c.code));
    const item = (c) => `<div class="ds-tree-item"${ui.cbSel.has(c.code) ? ' data-on' : ''}>${ck(ui.cbSel.has(c.code) ? 'True' : 'False', `data-cbsel="${c.code}"`, `Select ${c.name}`)}${TDS.flag(c.code, 16)}<span>${E(c.name)}</span>${cbEdited(c.code) ? '<span class="meta">Edited</span>' : ''}</div>`;
    let h = '';
    if (!q && ui.cbFilter === 'all' && edited.length) h += `<div class="ds-tree-group"><span class="ds-caret">${TDS.icon('CaretDown', 14)}</span>Edited<span class="meta">${edited.length}</span></div>` + edited.map(item).join('');
    for (const r of REGIONS) {
      const all = COUNTRIES.filter((c) => c.region === r); const rows = all.filter(match);
      if ((q || ui.cbFilter !== 'all') && !rows.length) continue;
      const open = ui.cbOpen[r] || q || ui.cbFilter !== 'all';
      const n = all.filter((c) => ui.cbSel.has(c.code)).length;
      h += `<div class="ds-tree-group"><button type="button" class="ds-caret" data-cbopen="${r}" aria-label="${open ? 'Collapse' : 'Expand'} ${r}" aria-expanded="${!!open}">${TDS.icon(open ? 'CaretDown' : 'CaretRight', 14)}</button>${ck(n === all.length ? 'True' : n ? 'Indeterminate' : 'False', `data-cbreg="${r}"`, `Select ${r}`)}<span>${r}</span><span class="meta">${n}/${all.length}</span></div>`;
      if (open) h += rows.map(item).join('');
    }
    return `<div data-r="cblist">${h || '<p class="ds-hint">No countries match.</p>'}</div>`;
  };
  const cbPanel = () => {
    const ed = COUNTRIES.filter((c) => cbEdited(c.code)).length;
    return `<div class="ds-panel">${R('input', { Size: 'Small', 'Leading Icon': true, 'Leading Icon Swap': 'MagnifyingGlass', placeholder: 'Search country', value: ui.cbSearch, width: '100%', label: 'Search country', attrs: 'data-cbsearch' })}`
      + `<div data-tabs="cbfilter" class="ds-fill-tabs">${R('tabs', { Type: 'Segmented', Motion: 'Slide', Labels: `All · ${COUNTRIES.length}, Edited · ${ed}`, Selected: ui.cbFilter === 'all' ? 1 : 2, label: 'Filter countries' })}</div><div class="ds-panel-scroll">${cbList()}</div></div>`;
  };
  const country = () => {
    const sel = COUNTRIES.filter((c) => ui.cbSel.has(c.code));
    if (!sel.length) return `<div class="ds-form">${cbPanel()}<div class="ds-stack"><div class="ds-head-card"><div class="ds-empty"><b>Select countries</b>Pick one or more countries on the left to change their texts. Changes apply to all selected countries.</div></div></div></div>`;
    const title = sel.length === 1 ? sel[0].name : `${sel.length} countries`;
    const flags = `<span class="ds-flags">${sel.slice(0, 3).map((c) => TDS.flag(c.code, 20)).join('')}</span>`;
    const tags = sel.slice(0, 8).map((c) => R('tag', { Type: 'Removable', Label: c.name }).replace(/onclick="[^"]*"/, `data-cbdesel="${c.code}"`)).join('') + (sel.length > 8 ? R('tag', { Label: `+${sel.length - 8}` }) : '');
    const modes = ['Master (Turkish)', ...LANGS.map(([, n]) => n)];
    const modeLabel = ui.cbMode === 'Master' ? 'Master (Turkish)' : LNAME[ui.cbMode];
    const editing = `<div class="ds-field" style="max-width:320px">${R('label', { Label: 'Editing', fill: true })}${R('select', { Options: modes.join(', '), chosen: modeLabel, width: '100%', label: 'Editing' }).replace('<button type="button" class="tds-select"', '<button type="button" data-cbmode class="tds-select"')}${R('field-message', { Text: ui.cbMode === 'Master' ? 'Master fields for the selected countries.' : `${LNAME[ui.cbMode]} fields for the selected countries. Empty fields use the show's ${LNAME[ui.cbMode]} value.`, fill: true })}</div>`;
    const head = `<div class="ds-head-card"><div class="ds-head-top">${flags}<span class="ds-head-title">${E(title)}</span><span style="flex:1"></span>${btn('Reset changes', 'Secondary', 'Small', 'data-act="cbreset"')}</div><div class="ds-tags">${tags}</div><p class="ds-desc">Changes apply to all selected countries. A field that differs between them shows Mixed; typing in it sets the same value for all. Save to keep changes.</p>${editing}</div>`;
    const fields = ui.cbMode === 'Master' ? CFIELDS.Master : CFIELDS.Lang;
    const othersUse = ui.cbMode === 'Master' ? 'Master' : `the show's ${LNAME[ui.cbMode]} value`;
    let mixedN = 0;
    const body = `<div class="ds-col">${fields.map((f) => {
      const vals = sel.map((c) => cbVal(c.code, f.k));
      const uniq = [...new Set(vals.map((v) => (filled(v) ? v : '')))];
      const base = cbBase(f.k) || '';
      if (uniq.length === 1) return fieldHtml(f, `c:${f.k}`, uniq[0], { placeholder: base || 'Placeholder text', options: f.opts });
      mixedN++;
      const changed = sel.filter((c) => filled(cbVal(c.code, f.k))).map((c) => c.name);
      const msg = `Changed in ${changed.slice(0, 2).join(' and ')}${changed.length > 2 ? ` +${changed.length - 2}` : ''}. ${changed.length === sel.length ? 'Values differ.' : `Others use ${othersUse}.`}`;
      return fieldHtml(f, `c:${f.k}`, '', { placeholder: 'Mixed', message: msg, tone: 'Warning', options: f.opts });
    }).join('')}</div>`;
    const textCard = card(cardHead(ui.cbMode === 'Master' ? 'Text' : `Text · ${LNAME[ui.cbMode]}`, mixedN ? `${mixedN} field${mixedN > 1 ? 's' : ''} differ between the selected countries` : 'Grey text is the value countries use without a change', mixedN ? status(`${mixedN} mixed`, 'Warning') : null), body);
    return `<div class="ds-form">${cbPanel()}<div class="ds-stack">${head}${textCard}${uploadCard('Media & Visual Assets', [['Main Image with Logo'], ['Cover Image'], ['Mobil Cover Image']])}</div></div>`;
  };

  // ---------- Episodes / Trailers ----------
  TDS.defineMenu('ds-season', (t) => ({ label: 'Season', Width: 180, Items: ['All seasons', 'Season 1', 'Season 2'].map((l) => ({ Label: l, value: l, Check: l === ui.tables[t.dataset.table].season })) }));
  TDS.defineMenu('ds-row', (t) => {
    const it = D[t.dataset.table].find((x) => x.id === t.dataset.row);
    return { label: 'Row actions', Width: 200, Items: [{ Label: 'Edit', Icon: 'PencilSimple', value: 'edit' }, it && it.cms === 'Published' ? { Label: 'Unpublish', Icon: 'EyeSlash', value: 'unpublish' } : { Label: 'Publish', Icon: 'CheckCircle', value: 'publish' }, { separator: true }, { Label: 'Delete', Icon: 'Trash', Destructive: true, value: 'delete' }] };
  });
  TDS.defineMenu('ds-bulk', (t) => ({ label: 'Bulk actions', Width: 200, Items: [{ Label: 'Publish', Icon: 'CheckCircle', value: 'publish' }, { Label: 'Unpublish', Icon: 'EyeSlash', value: 'unpublish' }, { separator: true }, { Label: 'Delete', Icon: 'Trash', Destructive: true, value: 'delete' }] }));
  const tableView = (key) => {
    const T = ui.tables[key]; const isEp = key === 'episodes';
    const q = T.q.trim().toLowerCase();
    const all = D[key];
    const list = all.filter((x) => (T.season === 'All seasons' || `Season ${x.season}` === T.season) && (!q || x.name.toLowerCase().includes(q) || x.cid.toLowerCase().includes(q)));
    const pages = Math.max(1, Math.ceil(list.length / T.per)); if (T.page > pages) T.page = pages;
    const rows = list.slice((T.page - 1) * T.per, T.page * T.per);
    const selN = list.filter((x) => T.sel.has(x.id)).length;
    const title = isEp ? 'Episodes' : 'Trailers';
    const seasons = new Set(all.map((x) => x.season)).size;
    const subtitle = all.length ? `${all.length} ${isEp ? 'episodes' : 'trailers'} in ${seasons} season${seasons > 1 ? 's' : ''}` : `No ${isEp ? 'episodes' : 'trailers'} yet`;
    const filterOn = T.season !== 'All seasons';
    const toolbar = `${R('input', { Size: 'Small', 'Leading Icon': true, 'Leading Icon Swap': 'MagnifyingGlass', placeholder: 'Search title or content ID', value: T.q, width: '100%', label: 'Search', attrs: `data-tsearch="${key}"` })}`
      + btn(filterOn ? T.season : 'Filters', 'Secondary', 'Small', `data-table="${key}"`, { 'Icon Left': true, iconLeft: 'Funnel', menu: 'ds-season', 'Show Count': filterOn, Count: '1' })
      + (selN ? btn(`Bulk actions · ${selN}`, 'Secondary', 'Small', `data-table="${key}"`, { 'Icon Right': true, iconRight: 'CaretDown', menu: 'ds-bulk', align: 'end' }) : '')
      + btn('Bulk Import', 'Secondary', 'Small', 'data-act="bulkimport"', { 'Icon Left': true, iconLeft: 'Stack' })
      + btn(isEp ? 'Add episode' : 'Add trailer', 'Primary', 'Small', 'data-act="add"', { 'Icon Left': true, iconLeft: 'Plus' });
    const allSel = rows.length && rows.every((x) => T.sel.has(x.id));
    const someSel = rows.some((x) => T.sel.has(x.id));
    const head = `<div class="ds-tr" role="row">` + [
      R('table-header-cell', { Type: 'Checkbox', checked: allSel ? 'True' : someSel ? 'Indeterminate' : 'False' }).replace('<div class="tds-table-header-cell"', `<div data-tall="${key}" class="tds-table-header-cell"`),
      ...[isEp ? 'EPISODE' : 'TRAILER', 'CONTENT ID', 'PUBLISH INFO', 'CMS', 'TABII', 'ACTIONS'].map((Label) => R('table-header-cell', { Label, Sortable: false })),
    ].join('') + '</div>';
    const body = rows.map((x) => {
      const on = T.sel.has(x.id);
      const over = isEp ? `S${pad(x.season)} · E${pad(x.ep)}` : `S${pad(x.season)} · ${x.type}`;
      return `<div class="ds-tr" role="row">`
        + R('table-cell', { Type: 'Slot', selected: on, slot: ck(on ? 'True' : 'False', `data-trow="${key}:${x.id}"`, `Select ${x.name}`) })
        + R('table-cell', { Type: 'Two Line', Overline: over, Value: x.name, 'Show Image': true, image: `https://picsum.photos/seed/kis-${x.id}/170/96`, selected: on })
        + R('table-cell', { Type: 'Slot', selected: on, slot: `<span class="tds-table-cell-value">${x.cid}</span><span data-tds-tooltip="Copy">${iconBtn('Copy', `Copy ${x.cid}`, `data-copy="${x.cid}"`, 'Ghost', 'XSmall')}</span>` })
        + R('table-cell', { Type: 'Slot', selected: on, slot: `<span class="ds-pubinfo">${x.langs} languages<br>${x.countries} countries</span>` })
        + R('table-cell', { Type: 'Slot', selected: on, slot: status(x.cms, CMS_TONE[x.cms], { 'Show dot': false, 'Show icon': true, Leading: 'Stack' }) })
        + R('table-cell', { Type: 'Slot', selected: on, slot: status(x.tabii ? 'On tabii' : 'Not on tabii', x.tabii ? 'Success' : 'Neutral', { 'Show dot': false, 'Show icon': true, Leading: 'TabiiIcon' }) })
        + R('table-cell', { Type: 'Slot', selected: on, slot: btn('Actions', 'Secondary', 'XSmall', `data-table="${key}" data-row="${x.id}"`, { 'Icon Right': true, iconRight: 'CaretDown', menu: 'ds-row', align: 'end' }) })
        + '</div>';
    }).join('');
    const empty = `<div class="ds-empty"><b>${all.length ? 'No results' : `No ${title.toLowerCase()} yet`}</b>${all.length ? 'Try another search or filter.' : `Adding ${title.toLowerCase()} isn't part of this demo. Load the sample show from the Demo menu to see a full list.`}</div>`;
    const foot = list.length > T.per || list.length ? `<div class="tds-card-footer">${R('pagination', { 'Total Items': String(list.length), Page: T.page, 'Per Page': String(T.per), 'Show Go To': false })}</div>` : '';
    return `<div class="ds-ep" data-table-root="${key}">${card(cardHeadV(title, subtitle, toolbar), `<div class="ds-tablewrap"><div class="ds-table" role="grid" aria-label="${title}">${head}${body || ''}</div>${body ? '' : empty}</div>`, { flush: true, foot })}</div>`;
  };

  // ---------- Publish Management ----------
  const timing = (code) => {
    const w = D.pm[code]; const now = nowLocal();
    if (!w || !w.s) return ['No dates', 'Warning', 'nod'];
    if (w.s > now) return [`Starts ${fmt(w.s).slice(0, 5)}`, 'Info', 'later'];
    if (!w.noEnd && w.e && w.e < now) return ['Ended', 'Neutral', 'ended'];
    return ['Live', 'Success', 'live'];
  };
  const pmFillForm = () => {
    const S = COUNTRIES.filter((c) => ui.pmSel.has(c.code)).map((c) => D.pm[c.code] || {});
    const one = (k) => { const v = [...new Set(S.map((w) => w[k] || ''))]; return v.length === 1 ? v[0] : null; };
    const s = one('s'), e = one('e'), ne = one('noEnd'), soon = one('soon');
    ui.pmForm = { s: s || '', e: e || '', noEnd: ne === null ? false : !!ne, same: true, a: s || '', soon: !!soon, mixS: S.length > 1 && s === null, mixE: S.length > 1 && (e === null || ne === null) };
    ui.pmErr = ''; ui.pmConfirm = false;
  };
  const dateText = (v) => (v ? fmt(v).replace(' ', ' · ') : '');
  // Tarih alanı: tıklayınca tasarım sisteminin Calendar komponenti (Date & Time) açılır.
  const dtInput = (key, value, disabled, label, mixed) => R('input', { 'Leading Icon': true, 'Leading Icon Swap': 'CalendarBlank', value: dateText(value), placeholder: mixed ? 'Mixed' : 'Select date and time', width: '100%', label, State: disabled ? 'Disabled' : 'Live', attrs: `data-pmdate="${key}" readonly` });
  const pmCard = () => {
    const S = COUNTRIES.filter((c) => ui.pmSel.has(c.code)); const n = S.length; const F = ui.pmForm;
    const title = n === COUNTRIES.length ? 'Dates for all countries' : n ? `Dates for ${n} countr${n === 1 ? 'y' : 'ies'}` : 'Select countries to set dates';
    const sub = n === COUNTRIES.length ? 'Every country is selected. Unselect countries in the list to give the rest different dates.' : S.slice(0, 4).map((c) => c.name).join(', ') + (n > 4 ? ` +${n - 4}` : '');
    const check = (k, label) => `<div class="ds-check" data-pmcheck="${k}">${R('checkbox', { Checked: F[k] ? 'True' : 'False', label, static: true })}<span>${E(label)}</span></div>`;
    const mix = (on) => (on ? R('field-message', { Tone: 'Warning', Text: "Mixed · leave empty to keep each country's date", fill: true }) : '');
    const body = `<div class="ds-dates">`
      + `<div class="ds-field">${R('label', { Label: 'Available from', Required: true, fill: true })}${dtInput('s', F.s, false, 'Available from', F.mixS)}${mix(F.mixS && !F.s)}</div>`
      + `<div class="ds-field">${R('label', { Label: 'Available until', Required: true, fill: true })}${dtInput('e', F.e, F.noEnd, 'Available until', F.mixE)}${check('noEnd', 'No end date')}${mix(F.mixE && !F.e && !F.noEnd)}</div>`
      + `<div class="ds-field">${R('label', { Label: 'Premiere', fill: true })}${dtInput('a', F.same ? F.s : F.a, F.same, 'Premiere', F.same && F.mixS)}${check('same', 'Same as "Available from"')}</div>`
      + `</div><div style="margin-top:var(--spacing-3)">${check('soon', 'Show as "Coming soon" before it becomes available')}</div>`
      + `<div class="ds-err" role="alert">${E(ui.pmErr)}</div>`
      + (ui.pmConfirm ? `<div class="ds-banner" data-tone="danger"><span>This removes the dates of ${n === COUNTRIES.length ? 'all' : n} countries. The show won't be available there until new dates are set.</span><span class="sp"></span>${btn('Cancel', 'Secondary', 'Small', 'data-act="pmno"')}${btn('Remove dates', 'Danger', 'Small', 'data-act="pmyes"')}</div>` : '')
      + `<div class="ds-actions" style="margin-top:var(--spacing-3)"><span class="ds-hint">Times use each country's own time zone. Without dates, the show is not available in a country.</span><span class="sp"></span>${btn('Remove dates', 'Ghost', 'Small', 'data-act="pmclear"')}${btn('Apply', 'Secondary', 'Small', 'data-act="pmapply"')}</div>`;
    return card(cardHead(title, sub), body, { attrs: `data-r="pmcard"${n && n < COUNTRIES.length ? ' style="box-shadow:0 0 0 1px var(--border-selected)"' : ''}` });
  };
  const pmTable = () => {
    const q = ui.pmSearch.trim().toLowerCase();
    const cnt = (k) => COUNTRIES.filter((c) => timing(c.code)[2] === k).length;
    const match = (c) => (ui.pmFilter === 'all' || timing(c.code)[2] === ui.pmFilter) && (!q || c.name.toLowerCase().includes(q));
    const filtering = ui.pmFilter !== 'all' || q;
    const n = ui.pmSel.size;
    const head = `<div class="ds-tr" role="row">${R('table-header-cell', { Type: 'Checkbox', checked: n === COUNTRIES.length ? 'True' : n ? 'Indeterminate' : 'False' }).replace('<div class="tds-table-header-cell"', '<div data-pmall class="tds-table-header-cell"')}${['COUNTRY', 'AVAILABLE', 'TIMING'].map((Label) => R('table-header-cell', { Label, Sortable: false })).join('')}</div>`;
    let rows = '';
    for (const r of REGIONS) {
      const all = COUNTRIES.filter((c) => c.region === r); const list = all.filter(match);
      if (filtering && !list.length) continue;
      const open = ui.pmOpen[r] || filtering;
      const s = all.filter((c) => ui.pmSel.has(c.code)).length;
      const without = all.filter((c) => !D.pm[c.code]).length;
      rows += `<div class="ds-tr ds-region" role="row">${R('table-cell', { Type: 'Slot', slot: ck(s === all.length ? 'True' : s ? 'Indeterminate' : 'False', `data-pmreg="${r}"`, `Select ${r}`) })}<span class="ds-region-name" data-pmopen="${r}" role="button" tabindex="0" aria-expanded="${!!open}">${TDS.icon(open ? 'CaretDown' : 'CaretRight', 14)}${r}<span class="meta">· ${without ? `${all.length - without} with dates · ${without} without` : 'all with dates'}</span></span></div>`;
      if (!open) continue;
      rows += list.map((c) => {
        const w = D.pm[c.code]; const t = timing(c.code); const on = ui.pmSel.has(c.code);
        const avail = w ? `<span class="tds-table-cell-value">${fmt(w.s)} → ${w.noEnd ? 'no end' : fmt(w.e)}</span>` : '<span class="tds-table-cell-value ds-muted">Not available here</span>';
        return `<div class="ds-tr" role="row">`
          + R('table-cell', { Type: 'Slot', slot: ck(on ? 'True' : 'False', `data-pmsel="${c.code}"`, `Select ${c.name}`) })
          + R('table-cell', { Type: 'Slot', slot: `<span class="ds-cty">${ui.pmDirty.has(c.code) ? '<span class="ds-dirty" title="Unsaved change"></span>' : ''}${TDS.flag(c.code, 20)}<span class="ds-cty-name">${E(c.name)}<small>UTC ${c.tz}</small></span></span>` })
          + R('table-cell', { Type: 'Slot', slot: avail })
          + R('table-cell', { Type: 'Slot', slot: status(t[0], t[1]) })
          + '</div>';
      }).join('');
    }
    const chips = [['all', `All · ${COUNTRIES.length}`], ['live', `Live · ${cnt('live')}`], ['later', `Starts later · ${cnt('later')}`], ['ended', `Ended · ${cnt('ended')}`], ['nod', `No dates · ${cnt('nod')}`]];
    const toolbar = `<div class="ds-slot-col"><div class="ds-slot-row">${R('input', { Size: 'Small', 'Leading Icon': true, 'Leading Icon Swap': 'MagnifyingGlass', placeholder: 'Search country', value: ui.pmSearch, width: '100%', label: 'Search country', attrs: 'data-pmsearch' })}${btn(Object.values(ui.pmOpen).some(Boolean) ? 'Collapse all' : 'Expand all', 'Secondary', 'Small', 'data-act="pmtoggle"')}</div>`
      + `<div data-tabs="pmfilter">${R('tabs', { Type: 'Segmented', Motion: 'Slide', Labels: chips.map((c) => c[1]).join(', '), Selected: chips.findIndex((c) => c[0] === ui.pmFilter) + 1, label: 'Filter by timing' })}</div></div>`;
    const dd = ui.pmDirty.size;
    const foot = `<div class="ds-card-foot">${dd ? `<span class="ds-dirty"></span>${dd} countr${dd === 1 ? 'y has' : 'ies have'} unsaved changes · press Save to keep them` : `Live in ${cnt('live')} · starts later in ${cnt('later')} · no dates in ${cnt('nod')}`}</div>`;
    return `<div class="ds-pm">${card(cardHeadV('Countries', 'Select countries to set or remove their dates above.', toolbar), `<div class="ds-tablewrap"><div class="ds-table" role="grid" aria-label="Countries">${head}${rows || '<div class="ds-empty">No countries match.</div>'}</div></div>`, { flush: true, foot })}</div>`;
  };
  const publish = () => `<div class="ds-stack">${pmCard()}${pmTable()}</div>`;
  const redrawPmCard = () => { const el = $('[data-r="pmcard"]'); if (!el) return; const t = document.createElement('div'); t.innerHTML = pmCard(); el.replaceWith(t.firstElementChild); };
  function closeCal() { const p = $('.ds-cal-pop'); if (p) { p.remove(); document.querySelector('[data-pmdate][aria-expanded]')?.removeAttribute('aria-expanded'); } }
  function openCal(trigger) {
    closeCal();
    const key = trigger.dataset.pmdate; const F = ui.pmForm;
    const v = (key === 'a' ? F.a : F[key]) || F.s || nowLocal();
    const pop = document.createElement('div'); pop.className = 'ds-cal-pop'; pop.dataset.key = key;
    pop.innerHTML = R('calendar', { Type: 'Date & Time', Selection: 'Single', start: v.slice(0, 10), view: v.slice(0, 7), Time: `${v.slice(11, 13)} : ${v.slice(14, 16)}`, Zone: 'Local' });
    const box = trigger.closest('.tds-input');
    const pos = TDS.place(box, pop, (r) => ({ top: r.bottom + 4, left: r.left }));
    pop.style.top = `${pos.top}px`; pop.style.left = `${pos.left}px`;
    trigger.setAttribute('aria-expanded', 'true');
    pop.querySelector('.tds-day[tabindex="0"]')?.focus({ preventScroll: true });
  }
  function pickDate(pop) {
    const cal = pop.querySelector('.tds-calendar'); const p = TDS.read(cal);
    const tm = /(\d{1,2})\s*:\s*(\d{2})/.exec(cal.querySelector('.tds-calendar-time input')?.value || '') || [0, '00', '00'];
    const hh = String(Math.min(23, Number(tm[1]))).padStart(2, '0'); const mm = String(Math.min(59, Number(tm[2]))).padStart(2, '0');
    if (!p.start) { toast('Pick a day first.', 'error'); return; }
    const key = pop.dataset.key; const val = `${p.start}T${hh}:${mm}`;
    ui.pmForm[key] = val; if (key === 's') ui.pmForm.mixS = false; if (key === 'e') ui.pmForm.mixE = false;
    if (key === 's' && ui.pmForm.same) ui.pmForm.a = val;
    ui.pmErr = ''; closeCal(); redrawPmCard();
  }

  // ---------- Çizim ----------
  const VIEWS = { master, languages, country, episodes: () => tableView('episodes'), trailers: () => tableView('trailers'), publish };
  const demoBox = () => `<div class="ds-demo">${ui.demoOpen ? `<div class="ds-demo-panel" role="dialog" aria-label="Demo"><p>This is a demo. Nothing is stored; reloading the page starts over.</p>${btn('Load sample show', 'Secondary', 'Small', 'data-act="sample"')}${btn('Start a new show', 'Secondary', 'Small', 'data-act="new"')}${btn('Simulate tabii approval', 'Secondary', 'Small', 'data-act="tabii"')}</div>` : ''}${btn('Demo', 'Primary', 'Small', 'data-act="demo"', { 'Icon Left': true, iconLeft: 'Info' })}</div>`;
  // Sidebar bir kez çizilir; ekranın geri kalanı her değişiklikte yeniden çizilir.
  function render() {
    fid = 0;
    closeCal();
    // Slide göstergesi: sadece sekme değişince eski yerinden kayar; diğer çizimlerde yerinde durur.
    const prev = {};
    document.querySelectorAll('[data-tabs]').forEach((bx) => { const ind = bx.querySelector('.tds-tabs-indicator'); if (ind) prev[bx.dataset.tabs] = { t: ind.style.transform, w: ind.style.width }; });
    Object.assign(prev, ui.indFrom || {}); ui.indFrom = null;
    if (!$('#ds-main')) $('#app').innerHTML = `<div class="ds-app">${sidebarHtml()}<div class="ds-main" id="ds-main"></div></div><div id="ds-demo"></div>`;
    const y = window.scrollY;
    $('#ds-main').innerHTML = `${topbar()}<div class="ds-body"><main class="ds-content">${pageHeader()}${tabsHtml()}<div data-view>${VIEWS[ui.tab]()}</div></main>${aside()}</div>`;
    $('#ds-demo').innerHTML = demoBox();
    window.scrollTo(0, y);
    document.querySelectorAll('[data-tabs]').forEach((bx) => {
      const r = bx.querySelector('.tds-tabs'); const ind = r && r.querySelector(':scope > .tds-tabs-indicator'); const sel = r && r.querySelector('[aria-selected="true"]');
      if (!ind || !sel) return;
      r._placed = true;
      const p = prev[bx.dataset.tabs];
      ind.style.transition = 'none';
      ind.style.transform = p && p.t ? p.t : `translateX(${sel.offsetLeft}px)`; ind.style.width = p && p.w ? p.w : `${sel.offsetWidth}px`;
      void ind.offsetWidth; ind.style.transition = '';
      ind.style.transform = `translateX(${sel.offsetLeft}px)`; ind.style.width = `${sel.offsetWidth}px`;
    });
    fitPanels(); requestAnimationFrame(fitPanels);
  }
  // Sol panel ekranın altına kadar uzanır, içi kayar: yükseklik paneli üstü ile ekranın altı arasındaki boşluk.
  function fitPanels() {
    document.querySelectorAll('.ds-panel').forEach((p) => { const top = Math.max(76, p.getBoundingClientRect().top); p.style.height = `${Math.max(320, window.innerHeight - top - 24)}px`; });
  }
  window.addEventListener('scroll', () => requestAnimationFrame(fitPanels), { passive: true });
  window.addEventListener('resize', () => requestAnimationFrame(fitPanels));
  if (document.fonts) document.fonts.ready.then(fitPanels);
  // Yazarken bütün sayfa çizilmez (odak kaybolmasın); sadece sayaç, rozet ve özet bölgeleri yenilenir.
  function refresh() {
    const swap = (sel, html) => { const el = $(sel); if (!el) return; const t = document.createElement('div'); t.innerHTML = html; const n = t.firstElementChild; if (!n) return; if (el.style.height) n.style.height = el.style.height; el.replaceWith(n); };
    swap('[data-r="ph"]', phDesc());
    swap('[data-r="nav"]', navHtml());
    swap('[data-r="langs"]', langList());
    const a = $('.ds-aside'); if (a && !a.contains(document.activeElement)) { const t = document.createElement('div'); t.innerHTML = aside(); a.replaceWith(t.firstElementChild); }
    SECTIONS.forEach((s) => swap(`[data-r="head-${s.id}"]`, secHead(s)));
    if (ui.tab === 'languages') { const c = ui.lang; const n = langCount(c); swap('[data-r="lang-head"]', cardHead(`${LNAME[c]} · Primary Information`, `${n}/${LFIELDS.length} complete · changes save the language as Draft`, status(n === LFIELDS.length ? 'Complete' : 'Incomplete', n === LFIELDS.length ? 'Success' : 'Warning'), 'data-r="lang-head"')); }
    if (ui.tab === 'country') swap('[data-r="cblist"]', cbList());
    fitPanels();
  }

  // ---------- Değişiklik kuralları ----------
  const touch = () => {
    ui.dirty = true;
    if (D.saved && D.cms === 'Published') {
      D.cms = 'Draft';
      if (!ui.warnedDraft) { toast('Editing a published show moves it back to Draft. Publish again when you are done.'); ui.warnedDraft = true; }
    }
  };
  function setVal(path, value) {
    const [scope, a, b] = path.split(':');
    if (scope === 'm') { D.m[a] = value; if (a === 'title' && filled(value) && ui.titleError) { ui.titleError = false; touch(); render(); return; } }
    else if (scope === 'l') { D.langs[a].f[b] = value; D.langs[a].status = 'Draft'; }
    else if (scope === 'c') {
      const mode = cbModeKey();
      ui.cbSel.forEach((code) => { D.cb[code] = D.cb[code] || {}; D.cb[code][mode] = D.cb[code][mode] || {}; D.cb[code][mode][a] = value; });
    }
    touch(); refresh();
  }

  // ---------- Kaydet / iptal / yayın ----------
  function save(silent) {
    if (!showTitle()) { ui.titleError = true; ui.tab = 'master'; ui.section = 'primary'; render(); $('#sec-primary')?.scrollIntoView({ behavior: 'smooth' }); toast('Enter a title to save the show.', 'error'); return false; }
    const first = !D.saved;
    if (first) { D.saved = true; D.pg = `PG00000${Math.floor(10000 + Math.random() * 89999)}`; D.created = Date.now(); D.cms = 'Draft'; }
    ui.dirty = false; ui.savedAt = Date.now(); ui.pmDirty.clear(); ui.titleError = false;
    SNAP = clone(D);
    render();
    if (!silent) toast(first ? 'Show saved as Draft. Languages, Country Based, Episodes, Trailers and Publish Management are now open.' : 'Changes saved.');
    return true;
  }
  function cancel() {
    if (!D.saved) { confirmBox('Discard this show?', 'Nothing has been saved yet. Everything you entered will be removed.', 'Discard', () => { D = blank(); SNAP = clone(D); resetUi(); render(); }, true); return; }
    if (!ui.dirty && !ui.pmDirty.size) { toast('There are no unsaved changes.'); return; }
    confirmBox('Discard unsaved changes?', 'The show goes back to how it was when you last saved.', 'Discard changes', () => { D = clone(SNAP); ui.dirty = false; ui.pmDirty.clear(); ui.titleError = false; pmFillForm(); render(); toast('Unsaved changes discarded.'); }, true);
  }
  function resetUi() { ui.tab = 'master'; ui.section = 'primary'; ui.titleError = false; ui.dirty = false; ui.warnedDraft = false; ui.pmDirty.clear(); ui.pmSel = new Set(COUNTRIES.map((c) => c.code)); pmFillForm(); Object.values(ui.tables).forEach((t) => { t.sel.clear(); t.page = 1; t.q = ''; t.season = 'All seasons'; }); }

  // ---------- Olaylar ----------
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches('[data-f]')) { setVal(t.dataset.f, t.value); return; }
    if (t.matches('[data-cbsearch]')) { ui.cbSearch = t.value; refresh(); return; }
    if (t.matches('[data-tsearch]')) { const k = t.dataset.tsearch; ui.tables[k].q = t.value; ui.tables[k].page = 1; const v = $('[data-view]'); v.innerHTML = VIEWS[ui.tab](); const f = $(`[data-tsearch="${k}"]`); f.focus(); f.setSelectionRange(f.value.length, f.value.length); return; }
    if (t.matches('[data-pmsearch]')) { ui.pmSearch = t.value; const v = $('[data-view]'); v.innerHTML = VIEWS.publish(); const f = $('[data-pmsearch]'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); return; }
  });
  document.addEventListener('tds-change', (e) => {
    const s = e.target.closest('[data-f]'); if (s) { setVal(s.dataset.f, e.detail.value); return; }
    if (e.target.closest('[data-cbmode]')) { const v = e.detail.value; ui.cbMode = v.startsWith('Master') ? 'Master' : LANGS.find(([, n]) => n === v)[0]; render(); }
  });
  document.addEventListener('tds-menu-select', (e) => {
    const v = e.detail.value; const t = e.target;
    const ls = t.closest('[data-lang-status]');
    if (ls) { D.langs[ls.dataset.langStatus].status = v; ui.dirty = true; render(); toast(`${LNAME[ls.dataset.langStatus]} is now ${v}. Save to keep it.`); return; }
    if (t.dataset && t.dataset.tdsMenu === 'ds-season') { const k = t.dataset.table; ui.tables[k].season = v; ui.tables[k].page = 1; render(); return; }
    if (t.dataset && t.dataset.tdsMenu === 'ds-row') {
      const k = t.dataset.table; const it = D[k].find((x) => x.id === t.dataset.row);
      if (v === 'edit') toast(`Editing ${k === 'episodes' ? 'an episode' : 'a trailer'} isn't part of this demo.`);
      else if (v === 'publish' || v === 'unpublish') { it.cms = v === 'publish' ? 'Published' : 'Unpublished'; if (v === 'unpublish') it.tabii = false; ui.dirty = true; render(); toast(`${it.name} is now ${it.cms}.`); }
      else if (v === 'delete') confirmBox(`Delete ${it.name}?`, 'It is removed from this show. You can undo it with Cancel before saving.', 'Delete', () => { D[k] = D[k].filter((x) => x !== it); ui.tables[k].sel.delete(it.id); ui.dirty = true; render(); toast(`${it.name} deleted.`); }, true);
      return;
    }
    if (t.dataset && t.dataset.tdsMenu === 'ds-bulk') {
      const k = t.dataset.table; const T = ui.tables[k]; const items = D[k].filter((x) => T.sel.has(x.id));
      const run = () => { if (v === 'delete') D[k] = D[k].filter((x) => !T.sel.has(x.id)); else items.forEach((x) => { x.cms = v === 'publish' ? 'Published' : 'Unpublished'; if (v === 'unpublish') x.tabii = false; }); T.sel.clear(); ui.dirty = true; render(); toast(`${items.length} item${items.length > 1 ? 's' : ''} ${v === 'delete' ? 'deleted' : v === 'publish' ? 'published' : 'unpublished'}.`); };
      if (v === 'delete') confirmBox(`Delete ${items.length} item${items.length > 1 ? 's' : ''}?`, 'They are removed from this show. You can undo it with Cancel before saving.', 'Delete', run, true); else run();
      return;
    }
    const pg = t.closest('.tds-pagination'); if (pg && t.closest('[data-per-page]')) { const k = t.closest('[data-table-root]').dataset.tableRoot; ui.tables[k].per = Number(v); ui.tables[k].page = 1; render(); }
  });
  // Etiket alanları kendini yeniden çizer; değer biraz sonra okunur.
  const readTags = (wrap) => setTimeout(() => { const box = wrap.querySelector('.tds-tag-input'); if (!box) return; const tags = String(TDS.read(box).Tags || '').split(',').map((s) => s.trim()).filter(Boolean); setVal(wrap.dataset.f, tags); }, 0);
  document.addEventListener('keydown', (e) => {
    const w = e.target.closest && e.target.closest('div[data-f]');
    if (w && ['Enter', ',', 'Backspace'].includes(e.key)) readTags(w);
    const row = e.target.closest && e.target.closest('[data-lang], [data-pmopen]');
    if (row && (e.key === 'Enter' || e.key === ' ') && e.target === row) { e.preventDefault(); row.click(); }
  }, true); // capture: Tag Input kendini yeniden çizmeden önce sarmalayıcı bulunur

  // Tıklamalar: komponentler kendini yeniden çizmeden önce yakalanır (capture), ekran tek yerden çizilir.
  document.addEventListener('click', (e) => {
    const t = e.target;
    const calPop = $('.ds-cal-pop');
    if (calPop) {
      if (t.closest('[data-cal-done]') && calPop.contains(t)) { pickDate(calPop); return; }
      if (calPop.contains(t) || t.closest('.tds-popover')) return; // takvimin kendi tıklamaları (gün, ay, yıl)
      closeCal();
    }
    const dt = t.closest('.tds-input') && t.closest('.tds-input').querySelector('[data-pmdate]');
    if (dt) { if (!dt.disabled) openCal(dt); return; }
    const tagWrap = t.closest('div[data-f]'); if (tagWrap && t.closest('.tds-tag-remove')) readTags(tagWrap);
    const sbi = t.closest('[data-sbitem]');
    if (sbi) {
      const name = sbi.dataset.sbitem;
      if (name === 'Content') {
        if (sbTarget() < SB_SNAP) { sbToggle(); return; }
        const sub = $('[data-sbsub]'); const open = sub.classList.toggle('shut') === false;
        sbi.classList.toggle('closed', !open); sbi.setAttribute('aria-expanded', String(open)); return;
      }
      if (name !== 'Shows') toast('Only the Create Show screens are part of this demo.');
      return;
    }
    const tab = t.closest('.tds-tabs [role="tab"]');
    if (tab && !tab.disabled) {
      const box = tab.closest('[data-tabs]'); const i = Number(tab.dataset.index);
      const ind0 = box && box.querySelector('.tds-tabs-indicator'); if (ind0) ui.indFrom = { [box.dataset.tabs]: { t: ind0.style.transform, w: ind0.style.width } };
      if (box && box.dataset.tabs === 'main') { ui.tab = TABS[i - 1][0]; if (ui.tab === 'publish') pmFillForm(); setTimeout(render); return; }
      if (box && box.dataset.tabs === 'aside') { ui.asideTab = i === 1 ? 'general' : 'comments'; setTimeout(render); return; }
      if (box && box.dataset.tabs === 'cbfilter') { ui.cbFilter = i === 1 ? 'all' : 'edited'; setTimeout(render); return; }
      if (box && box.dataset.tabs === 'pmfilter') { ui.pmFilter = ['all', 'live', 'later', 'ended', 'nod'][i - 1]; setTimeout(render); return; }
    }
    if (tab && tab.disabled && tab.closest('[data-tabs="main"]')) { toast('Save the show first. The other tabs open after the first save.'); return; }
    const chk = t.closest('[data-check]');
    if (chk) { const [, k] = chk.dataset.check.split(':'); D.m[k] = !D.m[k]; TDS.setChecked(chk.querySelector('.tds-checkbox'), D.m[k]); touch(); refresh(); return; }
    const sec = t.closest('[data-sec]'); if (sec) { ui.section = sec.dataset.sec; refresh(); $(`#sec-${ui.section}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const lang = t.closest('[data-lang]'); if (lang && !t.closest('[data-lang-status]')) { ui.lang = lang.dataset.lang; render(); return; }
    // Country Based
    const cbs = t.closest('[data-cbsel]'); if (cbs) { const c = cbs.dataset.cbsel; ui.cbSel.has(c) ? ui.cbSel.delete(c) : ui.cbSel.add(c); render(); return; }
    const cbr = t.closest('[data-cbreg]'); if (cbr) { const all = COUNTRIES.filter((c) => c.region === cbr.dataset.cbreg); const on = !all.every((c) => ui.cbSel.has(c.code)); all.forEach((c) => (on ? ui.cbSel.add(c.code) : ui.cbSel.delete(c.code))); render(); return; }
    const cbo = t.closest('[data-cbopen]'); if (cbo) { ui.cbOpen[cbo.dataset.cbopen] = !ui.cbOpen[cbo.dataset.cbopen]; refresh(); return; }
    const cbd = t.closest('[data-cbdesel]'); if (cbd) { ui.cbSel.delete(cbd.dataset.cbdesel); render(); return; }
    // Tablolar
    const trow = t.closest('[data-trow]'); if (trow) { const [k, id] = trow.dataset.trow.split(':'); const S = ui.tables[k].sel; S.has(id) ? S.delete(id) : S.add(id); render(); return; }
    const tall = t.closest('[data-tall]'); if (tall) { const k = tall.dataset.tall; const T = ui.tables[k]; const ids = [...$(`[data-table-root="${k}"]`).querySelectorAll('[data-trow]')].map((b) => b.dataset.trow.split(':')[1]); const on = !ids.every((id) => T.sel.has(id)); ids.forEach((id) => (on ? T.sel.add(id) : T.sel.delete(id))); render(); return; }
    const copy = t.closest('[data-copy]'); if (copy) { navigator.clipboard?.writeText(copy.dataset.copy).catch(() => {}); toast(`${copy.dataset.copy} copied.`); return; }
    const pgb = t.closest('.tds-pagination [data-page]'); if (pgb && !pgb.disabled) { const k = pgb.closest('[data-table-root]').dataset.tableRoot; ui.tables[k].page = Number(pgb.dataset.page); e.stopPropagation(); render(); return; }
    // Publish Management
    const ps = t.closest('[data-pmsel]'); if (ps) { const c = ps.dataset.pmsel; ui.pmSel.has(c) ? ui.pmSel.delete(c) : ui.pmSel.add(c); pmFillForm(); render(); return; }
    const pr = t.closest('[data-pmreg]'); if (pr) { const all = COUNTRIES.filter((c) => c.region === pr.dataset.pmreg); const on = !all.every((c) => ui.pmSel.has(c.code)); all.forEach((c) => (on ? ui.pmSel.add(c.code) : ui.pmSel.delete(c.code))); pmFillForm(); render(); return; }
    const pa = t.closest('[data-pmall]'); if (pa) { const on = ui.pmSel.size !== COUNTRIES.length; ui.pmSel = new Set(on ? COUNTRIES.map((c) => c.code) : []); pmFillForm(); render(); return; }
    const po = t.closest('[data-pmopen]'); if (po) { ui.pmOpen[po.dataset.pmopen] = !ui.pmOpen[po.dataset.pmopen]; render(); return; }
    const pc = t.closest('[data-pmcheck]'); if (pc) { const k = pc.dataset.pmcheck; ui.pmForm[k] = !ui.pmForm[k]; if (k === 'noEnd' && ui.pmForm.noEnd) ui.pmForm.e = ''; if (k === 'same' && ui.pmForm.same) ui.pmForm.a = ui.pmForm.s; if (k === 'soon') TDS.setChecked(pc.querySelector('.tds-checkbox'), ui.pmForm.soon); else redrawPmCard(); return; }
    const act = t.closest('[data-act]'); if (!act) return;
    const a = act.dataset.act;
    if (a === 'save') save();
    else if (a === 'cancel') cancel();
    else if (a === 'publish') {
      if (!D.saved) { toast('Save the show first.', 'error'); return; }
      if ((ui.dirty || ui.pmDirty.size) && !save(true)) return;
      D.cms = 'Published'; ui.warnedDraft = false; SNAP = clone(D); render(); toast('Published in CMS. The tabii team decides when it is on tabii.');
    } else if (a === 'unpublish') confirmBox('Unpublish this show?', 'Viewers stop seeing it in every country. Your settings are kept.', 'Unpublish', () => { D.cms = 'Unpublished'; D.tabii = 'Not on tabii'; SNAP = clone(D); render(); toast('Show unpublished.'); }, true);
    else if (a === 'preview') toast('Preview is not set up for this content type.');
    else if (a === 'upload') toast("Uploads aren't part of this demo yet; the upload component isn't finished.");
    else if (a === 'add') toast("Adding isn't part of this demo.");
    else if (a === 'bulkimport') toast("Bulk Import isn't part of this demo.");
    else if (a === 'nav') toast("Only the Create Show screens are part of this demo.");
    else if (a === 'sbtoggle') sbToggle();
    else if (a === 'comment') { const f = $('[data-comment]'); if (!f.value.trim()) { toast('Write a comment first.', 'error'); return; } D.comments.push({ who: 'Ayşe Çavdar', when: Date.now(), text: f.value.trim() }); render(); }
    else if (a === 'cbreset') { ui.cbSel.forEach((c) => { if (D.cb[c]) delete D.cb[c][cbModeKey()]; }); touch(); render(); toast('Changes of the selected countries reset.'); }
    else if (a === 'pmtoggle') { const v = !Object.values(ui.pmOpen).some(Boolean); REGIONS.forEach((r) => { ui.pmOpen[r] = v; }); render(); }
    else if (a === 'pmapply') {
      const F = ui.pmForm; const S = [...ui.pmSel];
      if (!S.length) { ui.pmErr = 'Select at least one country.'; render(); return; }
      if (!F.s && !F.mixS) { ui.pmErr = 'Enter when it becomes available.'; render(); return; }
      if (!F.noEnd && !F.e && !F.mixE) { ui.pmErr = 'Enter an end date, or tick No end date.'; render(); return; }
      if (F.s && F.e && !F.noEnd && F.e < F.s) { ui.pmErr = 'The end must be after the start.'; render(); return; }
      let n = 0;
      S.forEach((c) => {
        const w = D.pm[c] ? { ...D.pm[c] } : {};
        if (F.s) w.s = F.s;
        if (F.noEnd) { w.noEnd = true; w.e = ''; } else if (F.e) { w.e = F.e; w.noEnd = false; }
        w.a = F.same ? w.s : (F.a || w.s); w.soon = F.soon;
        if (w.s) { D.pm[c] = w; ui.pmDirty.add(c); n++; }
      });
      touch(); pmFillForm(); render(); toast(`Dates applied to ${n} countr${n === 1 ? 'y' : 'ies'}. Press Save to keep them.`);
    } else if (a === 'pmclear') {
      if (!ui.pmSel.size) { ui.pmErr = 'Select at least one country.'; render(); return; }
      if (ui.pmSel.size > 5) { ui.pmConfirm = true; render(); return; }
      ui.pmSel.forEach((c) => { D.pm[c] = null; ui.pmDirty.add(c); }); touch(); pmFillForm(); render();
    } else if (a === 'pmyes') { ui.pmSel.forEach((c) => { D.pm[c] = null; ui.pmDirty.add(c); }); touch(); pmFillForm(); render(); toast('Dates removed. Press Save to keep the change.'); }
    else if (a === 'pmno') { ui.pmConfirm = false; render(); }
    else if (a === 'demo') { ui.demoOpen = !ui.demoOpen; render(); }
    else if (a === 'sample') { D = sample(); SNAP = clone(D); resetUi(); ui.savedAt = Date.now() - 2 * 6e4; ui.demoOpen = false; render(); toast('Sample show loaded: Kış Masalı.'); }
    else if (a === 'new') { D = blank(); SNAP = clone(D); resetUi(); ui.demoOpen = false; render(); }
    else if (a === 'tabii') { if (D.cms !== 'Published') { toast('Publish the show first; tabii only reviews published content.', 'error'); return; } D.tabii = 'On tabii'; SNAP.tabii = 'On tabii'; ui.demoOpen = false; render(); toast('tabii team approved it: the show is on tabii.'); }
  }, true);

  // Sidebar: tutamacı sürükleyince (içe Rail, dışa Expanded), tutamaçta ← → / Enter, her yerde ⌘B / Ctrl+B.
  let drag = null;
  document.addEventListener('pointerdown', (e) => { const h = e.target.closest('.ds-handle'); if (!h) return; drag = { x: e.clientX }; try { h.setPointerCapture(e.pointerId); } catch (_) { /* sentetik pointer */ } document.body.classList.add('ds-dragging'); });
  document.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x, closed = sbTarget() < SB_SNAP;
    if (!closed && dx < -12) { sbGlide(SB_RAIL); drag.x = e.clientX; } else if (closed && dx > 12) { sbGlide(SB_FULL); drag.x = e.clientX; } else if ((closed && dx < 0) || (!closed && dx > 0)) drag.x = e.clientX;
  });
  const endDrag = () => { drag = null; document.body.classList.remove('ds-dragging'); };
  document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') { e.preventDefault(); sbToggle(); return; }
    if (e.key === 'Escape' && $('.ds-cal-pop') && !document.querySelector('.tds-popover')) { closeCal(); return; }
    if (e.target.closest && e.target.closest('.ds-handle')) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); sbGlide(SB_RAIL); } else if (e.key === 'ArrowRight') { e.preventDefault(); sbGlide(SB_FULL); } else if (e.key === 'Enter') sbToggle();
    }
  });

  pmFillForm();
  render();
  // "last saved … ago" yazısı dakikada bir yenilenir.
  setInterval(() => { if (!document.activeElement || !document.activeElement.closest('.ds-aside')) refresh(); }, 60000);
})();
