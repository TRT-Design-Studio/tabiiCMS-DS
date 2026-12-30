// Create Show demo: product manager'lara göstermek için çalışan bir prototip. Veri tabanı yok; her şey bellekte.
// Ekranlar: Figma Playground → Interactive bölümü (Create Show: Master, Localization, Country Overrides, Episodes, Trailers, Schedule). Ekranlar Series'e göre çizildi; Movie ve Live Event aynı ekranların türe göre kısalan hali (TYPES).
// Akış kuralları: cms/moduller/show.md ve cms/kararlar/001-002. Bölüm ve fragman Show'un içinde oluşturulur; yükleme ve MAM taklittir.
(function () {
  const R = (n, p) => TDS.render(n, p);
  const E = TDS.esc;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let DR = null; // açık bölüm paneli; açıkken aramalar önce onun içine bakar (Show ile aynı parçalar iki yerde çizilir)
  const $ = (s, r) => (r ? r.querySelector(s) : (DR && DR.querySelector(s)) || document.querySelector(s));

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
  const years = Array.from({ length: 27 }, (_, i) => String(2026 - i)).join(', ');
  const OPT = {
    license: 'Standard VOD - TR package, Standard VOD - Global, Premium SVOD - MENA, AVOD - Free',
    priority: '1, 2, 3, 4, 5, 6, 7, 8, 9, 10', year: years,
    category: 'Series, Movie, Documentary, Kids, Live Event',
    badges: 'None, New, New episode, Exclusive, Top 10',
    age: 'General audience, 7+, 13+, 16+, 18+', subs: 'AVOD, SVOD, AVOD + SVOD',
    channel: 'TRT 1, TRT 2, TRT Belgesel, TRT Çocuk, tabii Original',
    // Figma'da değerleri yok; örnek veri.
    event: 'None, Ramadan, New Year, Summer Festival', person: 'Ayşe Yılmaz, Mehmet Kaya, Deniz Arslan, Selin Demir, Can Öztürk',
    audioType: 'Stereo, 5.1 Surround, Audio Description', yesNo: 'Yes, No', subType: 'Subtitle, Closed captions (SDH), Forced',
  };
  // Master bölümleri ve alan yerleşimi: Figma Playground → "Create Show · Master" referans ekranı. full: satırı tek başına kaplar.
  // Media & Visual Assets kendi bölümüdür (alanları görseller, MEDIA). Cast, Audio ve Subtitles satır satır eklenen listelerdir (type: 'rows').
  const SECTIONS = [
    { id: 'primary', title: 'Primary Information', fields: [
      { k: 'title', label: 'Title', type: 'input', req: true, ph: 'Enter a title', help: 'Internal name. Viewers see the Display Title.' },
      { k: 'displayTitle', label: 'Display Title', type: 'input', ph: 'Enter a display title', help: 'Shown to viewers. If empty, Title is used.' },
      { k: 'originalTitle', label: 'Original Title', type: 'input', ph: 'Enter the original title' },
      { k: 'license', label: 'License', type: 'select', opts: OPT.license },
      { k: 'spot', label: 'Spot', type: 'input', ph: 'Enter a spot' },
      { k: 'announcement', label: 'Announcement', type: 'input', ph: 'Enter an announcement' },
      { k: 'longDesc', label: 'Long Description', type: 'textarea', full: true, ph: 'Enter a long description' },
    ] },
    { id: 'media', title: 'Media & Visual Assets', media: true, fields: [] },
    { id: 'classification', title: 'Classification', fields: [
      { k: 'category', label: 'Category', type: 'select', opts: OPT.category },
      { k: 'genres', label: 'Genre', type: 'tags', ph: 'Add tags…' },
      { k: 'channel', label: 'Channel', type: 'select', opts: OPT.channel },
      { k: 'madeYear', label: 'Made Year', type: 'select', opts: OPT.year },
      { k: 'tags', label: 'Tags', type: 'tags', full: true, ph: 'Add tags…' },
    ] },
    { id: 'promotion', title: 'Promotion', fields: [
      { k: 'mainTrailer', label: 'Main Trailer', type: 'select', opts: 'trailers', full: true, msg: 'Chosen from the trailers in the Trailers tab.' },
      { k: 'badges', label: 'Badges', type: 'tags', full: true, ph: 'Add badges…', desc: 'Badge and Exclusive Badge are part of this list.' },
      { k: 'priority', label: 'Priority Score', type: 'select', opts: OPT.priority },
      { k: 'event', label: 'Special Event', type: 'select', opts: OPT.event },
    ] },
    { id: 'access', title: 'Access & Rules', fields: [
      { k: 'age', label: 'Age Restriction', type: 'select', opts: OPT.age },
      { k: 'parental', label: 'Parental Guidance', type: 'tags', ph: 'Violence, Fear…' },
      { k: 'subs', label: 'Subscription Categories', type: 'select', opts: OPT.subs },
      { k: 'offlineDays', label: 'Offline Watch Validity Period', type: 'input', ph: 'Enter a value' },
      { k: 'kids', label: 'Eligible for kids profile', type: 'check' },
      { k: 'offline', label: 'Can watch offline', type: 'check' },
    ] },
    { id: 'credits', title: 'Credits', fields: [
      { k: 'cast', label: 'Cast', type: 'rows', full: true, add: 'Add cast member', cols: [{ k: 'person', label: 'Cast', type: 'select', opts: OPT.person, ph: 'Select a person' }, { k: 'character', label: 'Character', type: 'input', ph: 'Character' }] },
      { k: 'directors', label: 'Directors', type: 'tags', ph: 'Add tags…' },
      { k: 'writers', label: 'Writers', type: 'tags', ph: 'Add tags…' },
    ] },
    { id: 'audio', title: 'Audio & Subtitles', fields: [
      { k: 'audio', label: 'Audio', type: 'rows', full: true, title: true, add: 'Add audio', cols: [{ k: 'lang', label: 'Language', req: true, type: 'select', opts: LANGS.map((l) => l[1]).join(', '), ph: 'Select language' }, { k: 'type', label: 'Type', req: true, type: 'select', opts: OPT.audioType, ph: 'Select type' }, { k: 'orig', label: 'Original', req: true, type: 'select', opts: OPT.yesNo, ph: 'Select' }] },
      { k: 'subtitles', label: 'Subtitles', type: 'rows', full: true, title: true, add: 'Add subtitle', cols: [{ k: 'lang', label: 'Language', req: true, type: 'select', opts: LANGS.map((l) => l[1]).join(', '), ph: 'Select language' }, { k: 'type', label: 'Type', req: true, type: 'select', opts: OPT.subType, ph: 'Select type' }] },
    ] },
    { id: 'seo', title: 'SEO & Discovery', fields: [
      { k: 'seoTitle', label: 'SEO Title', type: 'input', max: 60, full: true, ph: 'Enter an SEO title', help: 'Shown in search results.' },
      { k: 'seoDesc', label: 'SEO Description', type: 'textarea', full: true, ph: 'Enter an SEO description' },
      { k: 'similar', label: 'Similar', type: 'tags', full: true, ph: 'Add a show' },
    ] },
  ];
  const MFIELDS = SECTIONS.flatMap((s) => s.fields);
  // Show türleri. Kaynak: mevcut CMS (cms/moduller/show.md → "Sekmeler ve alanlar"). Bölümler Series'e göre yazılıdır; diğer türlerde
  // omit'teki alanlar yoktur, alanı kalmayan bölüm listeden düşer. videos: bölümlerin durduğu sekmenin adı (null: sekme yok).
  // full: alan çıkınca satırlar boş kalmasın diye o türde genişliği değişen alanlar (true: satırı tek başına kaplar). order: sırası değişen alanlar.
  const TYPES = {
    live: { label: 'Live Event', icon: 'Broadcast', videos: null, trailers: false, omit: ['license', 'madeYear', 'mainTrailer', 'event', 'age', 'subs', 'offlineDays', 'offline', 'cast', 'directors', 'writers', 'audio', 'subtitles', 'similar'],
      full: { title: true, tags: false, badges: false, parental: true, kids: true } },
    movie: { label: 'Movie', icon: 'FilmSlate', videos: 'Videos', trailers: true, omit: ['event'], full: { mainTrailer: false }, order: ['mainTrailer', 'priority', 'badges'] },
    series: { label: 'Series', icon: 'FilmStrip', videos: 'Episodes', trailers: true, omit: [] },
  };
  // Bölüm, video (Movie) ve fragman formları. Alanlar ve zorunluluklar mevcut CMS'in bölüm, fragman ve tek video formlarından.
  // Show alanı sorulmaz: form zaten Show'un içinde açılır. Dil alanları da oradan; ülke alanları dil formuna göre varsayıldı.
  const itemType = (label, { code, ctype, req, broadcast }) => ({ label, item: true, imgReq: !!ctype, sections: [
    { id: 'primary', title: `${label} Information`, fields: [
      ...(ctype ? [{ k: 'ctype', label: 'Content Type', type: 'select', opts: 'Trailer, Clip Up', req: true }, { k: 'drm', label: 'DRM option', type: 'select', opts: 'True, False' }] : []),
      ...(code ? [{ k: 'season', label: 'Season', type: 'input', digits: true, ph: 'Enter a season number' }, { k: 'ep', label: 'Episode', type: 'input', digits: true, req: !ctype, ph: 'Enter an episode number' }] : []),
      { k: 'title', label: 'Title', type: 'input', req: true, ph: 'Enter a title', help: 'Internal name. Viewers see the Display Title.' },
      { k: 'displayTitle', label: 'Display Title', type: 'input', req, ph: 'Enter a display title', help: 'Shown to viewers.' },
      { k: 'longDesc', label: 'Description', type: 'textarea', req, full: true, ph: 'Enter a description' },
      { k: 'tags', label: 'Tags', type: 'tags', full: true, ph: 'Add tags…' },
    ] },
    { id: 'media', title: 'Media & Visual Assets', media: true, fields: [] },
    { id: 'playback', title: 'Playback', fields: [
      ...(broadcast ? [{ k: 'broadcast', label: 'First Broadcasted Datetime', type: 'date' }] : []),
      { k: 'credits', label: 'Credits Start Time', type: 'input', time: true, full: !broadcast },
      { k: 'introStart', label: 'Skip Intro Start Time', type: 'input', time: true },
      { k: 'introEnd', label: 'Skip Intro End Time', type: 'input', time: true },
    ] },
    { id: 'seo', title: 'SEO & Discovery', fields: [
      { k: 'seoTitle', label: 'SEO Title', type: 'input', max: 60, full: true, ph: 'Enter an SEO title', help: 'Shown in search results.' },
      { k: 'seoDesc', label: 'SEO Description', type: 'textarea', full: true, ph: 'Enter an SEO description' },
    ] },
  ],
  lf: LFIELDS.filter((f) => ['displayTitle', 'longDesc', 'tags', 'seoTitle', 'seoDesc'].includes(f.k)).map((f) => (f.k === 'longDesc' ? { ...f, label: 'Description', ph: 'Enter a description' } : f)),
  cf: { Master: [{ k: 'title', label: 'Title' }, { k: 'displayTitle', label: 'Display Title' }, { k: 'longDesc', label: 'Description', type: 'textarea' }], Lang: [{ k: 'displayTitle', label: 'Display Title' }, { k: 'longDesc', label: 'Description', type: 'textarea' }] } });
  const type = () => TYPES[D.type] || ITEM_TYPES[D.type];
  const noun = () => (type().item ? type().label.toLowerCase() : 'show');
  const sections = () => {
    if (type().sections) return type().sections;
    const { omit, full = {}, order = [] } = type();
    const fit = (f) => ({ ...f, full: full[f.k] ?? f.full, desc: f.k === 'badges' && D.type === 'live' ? '' : f.desc }); // Live Event'te ayrı Badge ve Exclusive Badge yok
    return SECTIONS.map((s) => ({ ...s, fields: s.fields.filter((f) => !omit.includes(f.k)).map(fit).sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k)) })).filter((s) => s.media || s.fields.length);
  };
  const LFIELDS = [
    { k: 'displayTitle', label: 'Display Title', type: 'input', req: true, max: 80, ph: 'Enter a display title' },
    { k: 'spot', label: 'Spot', type: 'input', ph: 'Enter a spot' },
    { k: 'longDesc', label: 'Long Description', type: 'textarea', ph: 'Enter a long description' },
    { k: 'tags', label: 'Tags', type: 'tags', ph: 'Add a tag and press Enter' },
    { k: 'announcement', label: 'Announcement', type: 'input', ph: 'Enter an announcement' },
    { k: 'seoTitle', label: 'SEO Title', type: 'input', max: 60, ph: 'Enter an SEO title' },
    { k: 'seoDesc', label: 'SEO Description', type: 'input', ph: 'Enter an SEO description' },
  ];
  const CFIELDS = {
    Master: [{ k: 'title', label: 'Title' }, { k: 'displayTitle', label: 'Display Title' }, { k: 'announcement', label: 'Announcement' }, { k: 'spot', label: 'Spot' }, { k: 'badges', label: 'Badges', type: 'select', opts: OPT.badges }, { k: 'longDesc', label: 'Long Description', type: 'textarea' }],
    Lang: [{ k: 'displayTitle', label: 'Display Title' }, { k: 'spot', label: 'Spot' }, { k: 'announcement', label: 'Announcement' }, { k: 'longDesc', label: 'Long Description', type: 'textarea' }],
  };
  const ITEM_TYPES = {
    episode: itemType('Episode', { code: true, broadcast: true }),
    video: itemType('Video', { req: true, broadcast: true }),
    trailer: itemType('Trailer', { code: true, ctype: true, req: true }),
  };
  const lfields = () => type().lf || LFIELDS;
  const cfields = () => type().cf || CFIELDS;
  // Country Overrides'ın Localization sekmesi: Master dili (Türkçe) burada yok, sadece diğer diller.
  const CB_LANGS = LANGS.filter(([c]) => c !== 'TR');

  // ---------- Zaman yardımcıları ----------
  const pad = (n) => String(n).padStart(2, '0');
  const toLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const dayShift = (days, h = 0, m = 0) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return toLocal(d); };
  const nowLocal = () => toLocal(new Date());
  const fmt = (v) => { if (!v) return ''; const [d, t] = v.split('T'); const [y, mo, da] = d.split('-'); return `${da}.${mo}.${y} ${t}`; };
  const ago = (ts) => { const s = Math.round((Date.now() - ts) / 1000); if (s < 45) return 'just now'; const m = Math.round(s / 60); if (m < 60) return `${m} minute${m > 1 ? 's' : ''} ago`; const h = Math.round(m / 60); if (h < 24) return `${h} hour${h > 1 ? 's' : ''} ago`; const d = Math.round(h / 24); return `${d} day${d > 1 ? 's' : ''} ago`; };

  // ---------- Veri ----------
  const emptyLang = () => ({ status: 'Draft', f: {} });
  // Satır listeleri (Cast, Audio, Subtitles) bir boş satırla başlar.
  const newRow = (k) => Object.fromEntries(MFIELDS.find((f) => f.k === k).cols.map((c) => [c.k, '']));
  const blank = (type = 'series') => ({
    type, saved: false, pg: '', created: 0, cms: 'Draft', tabii: 'Not on tabii',
    m: { genres: [], tags: [], badges: [], cast: [newRow('cast')], audio: [newRow('audio')], subtitles: [newRow('subtitles')], directors: [], writers: [], similar: [], parental: [], event: 'None', kids: false, offline: false },
    langs: Object.fromEntries(LANGS.map(([c]) => [c, emptyLang()])),
    cb: {}, // { TR: { Master: { displayTitle: '…' }, EN: {…} } }
    media: {}, // görseller: { 'm:0': { url, name, w, h, hq } }
    cbStat: {}, // ülke başına Master ve dil durumu: { DE: { Master: 'Published', EN: 'Draft' } }; yoksa Draft
    pm: Object.fromEntries(COUNTRIES.map((c) => [c.code, null])),
    episodes: [], trailers: [], comments: [],
  });
  const STAT = ['Published', 'Published', 'Published', 'Published', 'Published', 'Published', 'Unpublished', 'Error', 'Draft', 'Draft'];
  // Örnek Show'un bölüm ve fragmanları. Yeni Show boş listeyle başlar.
  const BY = ['Ayşe Çavdar', 'Merve Ceylan'];
  const UPD = (i) => { const t = new Date(Date.now() - (i + 1) * 864e5); return t.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
  const demoLists = (d, title) => {
    if (d.type === 'live') return; // Live Event'te video ve fragman yok
    d.episodes = d.type === 'movie' ? [{ id: 'mv0', season: 1, type: 'Single Video', name: title, cid: 'PGMV37503001', cms: 'Published', tabii: true, langs: 4, countries: 44, queues: 1, lists: 2, upd: UPD(0), by: BY[0] }] : Array.from({ length: 14 }, (_, i) => {
      const s = i < 8 ? 1 : 2; const e = s === 1 ? i + 1 : i - 7; const draft = i >= 12;
      return { id: `ep${i}`, season: s, ep: e, name: `${title} · ${i + 1}. Bölüm`, cid: `PGQW3750${String(1001 + i).slice(-4)}`, cms: draft ? 'Draft' : STAT[i % STAT.length], tabii: !draft && STAT[i % STAT.length] === 'Published', langs: 4 + (i % 2), countries: 44, queues: 1 + (i % 3), lists: 2, upd: UPD(i), by: BY[i % 2] };
    });
    const types = ['Main Trailer', 'Trailer', 'Teaser', 'Clip Up'];
    d.trailers = Array.from({ length: 6 }, (_, i) => ({ id: `tr${i}`, season: i < 4 ? 1 : 2, type: i % 4 === 3 ? 'Clip Up' : 'Trailer', name: i === 0 ? `${title} · Main Trailer` : `${title} · ${types[i % 4]} ${Math.floor(i / 4) + 1}`, cid: `PGTR3750${String(2001 + i).slice(-4)}`, cms: STAT[(i + 3) % STAT.length], tabii: STAT[(i + 3) % STAT.length] === 'Published', langs: 3, countries: 44, queues: 1, lists: 1, upd: UPD(i + 2), by: BY[(i + 1) % 2] }));
  };
  // Örnek Show bir dizi; film ve canlı etkinlikte bölümden söz eden metinler o türe göre değişir.
  const RETELL = {
    movie: { category: 'Movie', badges: ['New'], tr: 'Şimdi tabii’de', langs: { EN: { announcement: 'Now on tabii' }, AR: { announcement: 'الآن على tabii' }, ES: {} } },
    live: { category: 'Live Event', badges: ['New'], tr: 'Cumartesi 20:00’de canlı', genres: ['Music'], tags: ['Canlı'], spot: 'Bu özel gece canlı yayında.', longDesc: 'Sahneden canlı yayınlanan özel bir gece. Yayın 20:00’de başlar.',
      langs: { EN: { announcement: 'Live on Saturday at 20:00', spot: 'A special night, live.', longDesc: 'A special night, live from the stage. The broadcast starts at 20:00.', tags: ['Live'] }, AR: { announcement: 'مباشر يوم السبت 20:00', spot: 'ليلة خاصة على الهواء مباشرة.', longDesc: 'ليلة خاصة تبث مباشرة من المسرح.', tags: ['مباشر'] }, ES: { spot: 'Una noche especial, en directo.' } } },
  };
  function retell(d, title) {
    const { tr, langs, ...m } = RETELL[d.type]; const seo = { seoTitle: `${title} | tabii`, seoDesc: m.spot || d.m.seoDesc };
    Object.assign(d.m, m, seo, { announcement: tr, originalTitle: title });
    Object.assign(d.langs.TR.f, seo, { announcement: tr, tags: d.m.tags, spot: d.m.spot, longDesc: d.m.longDesc });
    Object.entries(langs).forEach(([c, f]) => { const o = d.langs[c].f; Object.assign(o, f, { displayTitle: title }); delete o.seoTitle; delete o.seoDesc; });
    d.cb = { TR: { Master: { announcement: tr, badges: 'Top 10' } }, DE: { Master: { badges: 'Exclusive' } } };
    d.cbStat = { TR: { Master: 'Published' } };
  }
  const sample = (type = 'series', title = 'Kış Masalı') => {
    const d = blank(type);
    Object.assign(d, { saved: true, pg: 'PG0000011604', created: Date.now() - 2 * 864e5, cms: 'Published', tabii: 'On tabii' });
    Object.assign(d.m, {
      title: 'Kış Masalı', license: 'Standard VOD - TR package', displayTitle: 'Kış Masalı', originalTitle: 'Kış Masalı', priority: '8',
      spot: "Karadeniz'de bir kış, üç hayatı değiştirir.", announcement: 'Yeni bölüm her cuma', madeYear: '2024',
      longDesc: 'Karadeniz kıyısındaki bir köyde kara saplanan üç yabancı, bir kış boyunca eski sırlarla yüzleşir.',
      category: 'Series', badges: ['New episode'], event: 'None', genres: ['Drama', 'Family'], tags: ['Karadeniz', 'Kış'], age: '13+', subs: 'AVOD + SVOD', kids: false, offline: true, offlineDays: '30 days',
      cast: [{ person: 'Ayşe Yılmaz', character: 'Elif' }, { person: 'Mehmet Kaya', character: 'Kemal' }, { person: 'Deniz Arslan', character: 'Zeynep' }],
      audio: [{ lang: 'Turkish', type: 'Stereo', orig: 'Yes' }], subtitles: [{ lang: 'English', type: 'Subtitle' }, { lang: 'Arabic', type: 'Subtitle' }],
      directors: ['Selin Demir'], writers: ['Can Öztürk'], channel: 'TRT 1', mainTrailer: `${title} · Main Trailer`,
      similar: [], parental: [], seoTitle: 'Kış Masalı | tabii', seoDesc: "Karadeniz'de geçen bir kış hikâyesi.",
    });
    d.langs.TR = { status: 'Published', f: { displayTitle: 'Kış Masalı', spot: "Karadeniz'de bir kış, üç hayatı değiştirir.", longDesc: d.m.longDesc, tags: ['Dram'], announcement: 'Yeni bölüm her cuma', seoTitle: 'Kış Masalı | tabii', seoDesc: "Karadeniz'de geçen bir kış hikâyesi." } };
    d.langs.EN = { status: 'Draft', f: { displayTitle: "Winter's Tale", spot: 'A winter on the Black Sea coast changes three lives.', longDesc: 'Three strangers are snowed in at a village on the Black Sea coast. Over one winter, old secrets come to light.', tags: ['Drama', 'Family'], announcement: 'New episodes every Friday' } };
    d.langs.AR = { status: 'Published', f: { displayTitle: 'حكاية شتاء', spot: 'شتاء على ساحل البحر الأسود يغير ثلاث حيوات.', longDesc: 'ثلاثة غرباء عالقون في قرية على ساحل البحر الأسود.', tags: ['دراما'], announcement: 'حلقات جديدة كل جمعة', seoTitle: 'حكاية شتاء | tabii', seoDesc: 'قصة شتاء على البحر الأسود.' } };
    d.langs.ES = { status: 'Draft', f: { displayTitle: 'Cuento de invierno', spot: 'Un invierno en el mar Negro cambia tres vidas.' } };
    d.cb = { TR: { Master: { displayTitle: 'Kış Masalı: Karadeniz', announcement: 'Yeni bölüm cuma 20:00’de', badges: 'Top 10' }, EN: { displayTitle: "Winter's Tale: Black Sea" } }, DE: { Master: { badges: 'Exclusive' } } };
    const live = { s: dayShift(-60, 10), e: dayShift(305, 0), a: dayShift(-60, 10), soon: false };
    COUNTRIES.forEach((c) => { d.pm[c.code] = clone(live); });
    d.pm.TR = { s: dayShift(-80, 10), e: dayShift(285, 0), a: dayShift(-80, 20), soon: false };
    d.pm.DE = { s: dayShift(18, 0), e: dayShift(200, 0), a: dayShift(18, 20), soon: true };
    d.pm.AL = { s: dayShift(4, 0), e: dayShift(369, 0), a: dayShift(4, 0), soon: false };
    d.pm.EG = { s: dayShift(-300, 0), e: dayShift(-20, 0), a: dayShift(-300, 0), soon: false };
    d.pm.RU = null; d.pm.CN = null; d.pm.KE = null;
    d.media = { 'm:0': TDS.get('upload').sample('16:9'), 'm:1': TDS.get('upload').sample('3:1') };
    d.cbStat = { TR: { Master: 'Published', EN: 'Published' } };
    d.m.title = d.m.displayTitle = d.langs.TR.f.displayTitle = title;
    if (type !== 'series') retell(d, title);
    demoLists(d, title);
    // parent: yanıtlanan yorumun id'si (yanıtlar tek kademe)
    d.comments = [
      { id: 'c1', who: 'Merve Ceylan', when: Date.now() - 190 * 6e4, text: 'English texts are ready for review.' },
      { id: 'c2', parent: 'c1', who: 'Ayşe Çavdar', when: Date.now() - 95 * 6e4, text: 'Thanks, I am checking them now.' },
      { id: 'c3', who: 'Merve Ceylan', when: Date.now() - 80 * 6e4, text: 'I left the SEO fields empty for now.' },
      { id: 'c4', who: 'Mücahit Püren', when: Date.now() - 40 * 6e4, text: 'The Arabic title still needs a second look before we publish.' },
    ];
    return d;
  };

  // ---------- Durum ----------
  let D = blank();
  let SNAP = clone(D);
  const ui = {
    screen: 'dashboard', // açılış ekranı Show Dashboard; Create New veya bir Show'a tıklayınca 'show'
    // Sütun görünümü tablo başına (Columns menüsü): shows, episodes, trailers.
    colsBy: Object.fromEntries(['shows', 'episodes', 'trailers'].map((t) => [t, { view: 'default', order: ['cid', 'pub', 'cms', 'tabii', 'upd'], hidden: new Set() }])),
    tab: 'master', section: 'primary', titleError: false, dirty: false, savedAt: 0, commentsOpen: false, commentDraft: '', replyTo: null, demoOpen: false,
    lang: 'EN', // Localization'da Türkçe yok: Master dili Master'dan girilir
    cbSel: new Set(['TR']), cbTab: 'master', cbLang: 'EN', cbFilter: 'all', cbSearch: '', cbOpen: { Europe: true },
    tables: { episodes: { q: '', season: 'All seasons', page: 1, per: 10, sel: new Set() }, trailers: { q: '', season: 'All seasons', page: 1, per: 10, sel: new Set() }, shows: { q: '', page: 1, per: 10, sel: new Set() } },
    pmSel: new Set(), pmOpen: {}, pmFilter: 'all', pmSearch: '', pmSort: { k: '', dir: 'None' }, pmDirty: new Set(), pmForm: {}, pmModal: false,
  };
  // Bölüm / fragman sağdan açılan panelde durur ve Show'la aynı iskeleti kullanır (başlık, düğmeler, sekmeler, ekranlar).
  // Bunun için kendi verisi D, SNAP ve ui'nin yerine kısa süreliğine geçer: within(true, …) bölümde, within(false, …) Show'da çalışır.
  let IT = null; // açık bölüm: { key: 'episodes', id, fresh, D, SNAP, ui }
  let IN = false;
  const itemUi = () => ({ tab: 'master', section: 'primary', titleError: false, dirty: false, savedAt: 0, commentsOpen: false, commentDraft: '', replyTo: null, lang: 'EN', cbSel: new Set(), cbTab: 'master', cbLang: 'EN', cbFilter: 'all', cbSearch: '', cbOpen: {},
    pmSel: new Set(), pmOpen: {}, pmFilter: 'all', pmSearch: '', pmSort: { k: '', dir: 'None' }, pmDirty: new Set(), pmForm: {}, pmModal: false });
  const swapItem = () => {
    [D, IT.D] = [IT.D, D]; [SNAP, IT.SNAP] = [IT.SNAP, SNAP];
    Object.keys(IT.ui).forEach((k) => { [ui[k], IT.ui[k]] = [IT.ui[k], ui[k]]; }); IN = !IN;
  };
  const within = (item, fn) => { const it = IT; if (!it || IN === item) return fn(); swapItem(); try { return fn(); } finally { if (IT === it && IN === item) swapItem(); } };
  const bind = (fn) => { const w = IN; return (...a) => within(w, () => fn(...a)); }; // sonra çalışacak iş, istendiği yerde çalışsın
  const inPlace = (h) => (e) => within(true, () => h(e)); // panel açıkken arkadaki sayfa kapalıdır (inert): bütün olaylar bölümündür
  // Yayındaki veya yayından kaldırılmış içerik salt okunurdur; Edit ile Draft'a düşer.
  // Yayındaki (veya yayından kalkmış) Show'da sadece Master kilitlidir; diller, ülkeler, bölümler ve takvim Edit'e basmadan düzenlenir.
  const RO = () => D.saved && D.cms !== 'Draft' && ui.tab === 'master';

  // ---------- Yardımcılar ----------
  const filled = (v) => Array.isArray(v) ? v.some((x) => (x && typeof x === 'object' ? Object.values(x).every(filled) : true)) : typeof v === 'boolean' ? v : v != null && String(v).trim() !== '';
  const secCount = (s) => (s.media ? { done: mediaCount('m') + (D.m.video ? 1 : 0), total: mediaIdx('m').length + (type().item ? 1 : 0) } : { done: s.fields.filter((f) => filled(D.m[f.k])).length, total: s.fields.length });
  const allCount = () => sections().reduce((a, s) => { const c = secCount(s); return { done: a.done + c.done, total: a.total + c.total }; }, { done: 0, total: 0 });
  // Kaydederken aranan hatalar. Show'da tek zorunlu alan Title; bölüm ve fragmanda alanın kendi kuralı.
  const fieldErr = (f) => {
    const v = D.m[f.k];
    if (f.req && !filled(v)) return type().item ? `${f.label} is required.` : 'Enter a title to save the show.';
    if (f.time && v && !/^\d\d:[0-5]\d:[0-5]\d$/.test(v)) return 'Use the HH:mm:ss format.';
    if (f.k === 'introEnd' && v && D.m.introStart && v <= D.m.introStart) return 'Must be after the intro start.';
    if (f.k === 'ep' && f.req && within(false, () => D.episodes).some((x) => x.id !== IT.id && Number(x.ep) === Number(v) && Number(x.season) === Number(D.m.season || 0))) return `${itemCode(D.m)} already exists.`;
    return '';
  };
  const secErr = (s) => (s.media ? !!type().imgReq && !mediaCount('m') : s.fields.some(fieldErr));
  const itemCode = (x) => [x.season && `S${pad(x.season)}`, x.ep && `E${pad(x.ep)}`].filter(Boolean).join(' · ');
  const langCount = (c) => LFIELDS.filter((f) => filled(D.langs[c].f[f.k])).length;
  const showTitle = () => (D.m.title || '').trim();
  const status = (Label, Tone, extra = {}) => R('status', { Label, Tone, Size: 'Small', ...extra });
  const CMS_TONE = { Published: 'Success', Draft: 'Neutral', Unpublished: 'Warning', Error: 'Danger' };
  const btn = (Label, Variant = 'Secondary', Size = 'Small', attrs = '', extra = {}) => R('button', { Label, Variant, Size, attrs, ...extra });
  // Build bu sayfadaki ikonları metinden toplar (lib/icons.mjs); değişkenle verilenler burada açıkça yazılır.
  const ICONS_USED = [{ Icon: 'Sun' }, { Icon: 'Moon' }, { Icon: 'SidebarSimple' }, { Icon: 'MagnifyingGlass' }, { Icon: 'Bell' }, { Icon: 'Plus' }, { Icon: 'UploadSimple' }, { Icon: 'Copy' }, { Icon: 'CaretDown' }, { Icon: 'CaretRight' }, { Icon: 'LockSimple' }, { Icon: 'CaretUpDown' }, { Icon: 'ArrowUp' }, { Icon: 'ArrowDown' }, { Icon: 'CalendarBlank' }, { Icon: 'Rows' }, { Icon: 'ListBullets' }, { Icon: 'Globe' }, { Icon: 'Translate' }, { Icon: 'CheckCircle' }, { Icon: 'EyeSlash' }, { Icon: 'Trash' }, { Icon: 'FileText' }, { Icon: 'Translate' }, { Icon: 'Globe' }, { Icon: 'FilmStrip' }, { Icon: 'PlayCircle' }, { Icon: 'CalendarCheck' }, { Icon: 'Clock' }, { Icon: 'DotsThreeVertical' }, { Icon: 'CaretUp' }, { Icon: 'Broadcast' }, { Icon: 'PaperPlaneRight' }, { Icon: 'LockSimple' }, { Icon: 'ArrowRight' }, { Icon: 'X' }, { Icon: 'Image' }, { Icon: 'FilmSlate' }];
  void ICONS_USED;
  const iconBtn = (Icon, label, attrs = '', Variant = 'Ghost', Size = 'Small') => R('icon-button', { Icon, label, Variant, Size }).replace('<button', `<button ${attrs}`);
  const toast = (text, tone = 'info') => {
    let box = $('.ds-toasts'); if (!box) { box = document.createElement('div'); box.className = 'ds-toasts'; document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'ds-toast'; t.dataset.tone = tone; t.setAttribute('role', 'status'); t.textContent = text; box.appendChild(t);
    setTimeout(() => t.remove(), 3600);
  };
  const confirmBox = (title, text, okLabel, onOk, danger) => {
    onOk = bind(onOk);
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
  // Slot - V başlık, başlığın sağında düğmelerle (Episodes, Trailers, Schedule).
  const cardHeadA = (title, subtitle, actions, slot) => `<div class="tds-card-header" data-trailing="slot-v"><div class="ds-head-row"><div class="tds-card-header-text"><span class="tds-card-header-title">${E(title)}</span>${subtitle != null ? `<span class="tds-card-header-subtitle">${E(subtitle)}</span>` : ''}</div><div class="ds-actions">${actions}</div></div><div class="tds-card-header-slot">${slot}</div></div>`;
  const card = (head, body, { flush = false, attrs = '', foot = '' } = {}) => `<section class="tds-card" data-style="default"${flush ? ' data-flush' : ''} ${attrs}>${head}${body != null ? `<div class="tds-card-body">${body}</div>` : ''}${foot}</section>`;

  // Alanlar. path: "m:title", "l:EN:spot", "c:displayTitle". Değer bellekteki veriden gelir.
  let fid = 0;
  const fieldHtml = (f, path, value, { placeholder = '', message = '', tone = 'Helper', error = false, disabled = false, options } = {}) => {
    const id = `f${++fid}`;
    disabled = disabled || RO();
    const st = error ? 'Error' : disabled ? 'Read-only' : 'Live';
    const label = f.type === 'check' || (f.type === 'rows' && !f.title) ? '' : R('label', { Label: f.label, Required: !!f.req, Help: !!f.help, HelpText: f.help || '', 'Show Description': !!f.desc, Description: f.desc || '', htmlFor: f.type === 'rows' ? '' : id, fill: true });
    placeholder = disabled ? '—' : placeholder || f.ph || ''; // salt okunurda ipucu yazısı dolu sanılmasın
    if (!message && f.msg) message = f.msg;
    let ctl = '';
    if (f.type === 'select' && disabled) {
      ctl = R('input', { State: st, value: value || '', placeholder, id, width: '100%' }); // salt okunurda düğme değil metin: seçilip kopyalanabilir
    } else if (f.type === 'select') {
      const opts = options || f.opts;
      ctl = R('select', { State: st, Options: opts, chosen: value || '', Value: (disabled && value) || placeholder || 'Select an option', id, width: '100%', label: f.label }).replace('<button type="button" class="tds-select"', `<button type="button" data-f="${path}" class="tds-select"`);
    } else if (f.type === 'textarea') {
      ctl = R('textarea', { State: st, Value: st === 'Live' ? placeholder || 'Write text here …' : value || '', // Live dışında Value alanın içeriğidir
        id, width: '100%' }).replace('<textarea class="tds-textarea-field"', `<textarea data-f="${path}" rows="3" class="tds-textarea-field"`).replace('></textarea>', `>${E(value || '')}</textarea>`);
      if (st !== 'Live') ctl = ctl.replace(/placeholder="[^"]*"/, `placeholder="${E(placeholder)}"`);
    } else if (f.type === 'date') {
      ctl = dtInput(f.k, value, disabled, f.label);
    } else if (f.type === 'tags') {
      ctl = `<div data-f="${path}">${R('tag-input', { Tags: (value || []).join(', '), Placeholder: placeholder || f.ph || 'Add tags…', State: disabled ? 'Read-only' : 'Live' })}</div>`;
    } else if (f.type === 'rows') {
      ctl = rowsHtml(f, path, value || [], disabled);
    } else if (f.type === 'check') {
      ctl = `<div class="ds-check" data-check="${path}">${R('checkbox', { Checked: value ? 'True' : 'False', label: f.label, static: true })}<span>${E(f.label)}</span></div>`;
    } else {
      ctl = R('input', { State: st, value: value || '', placeholder: placeholder || (f.time ? 'HH:mm:ss' : 'Placeholder text'), id, width: '100%', Counter: !!f.max, 'Counter Text': `0/${f.max || 80}`, inputmode: f.digits || f.time ? 'numeric' : '', 'Trailing Icon': !!f.time && !disabled, attrs: `data-f="${path}"${f.digits ? ' data-digits' : ''}${f.time ? ' data-time' : ''}` });
    }
    const msg = message ? R('field-message', { Tone: error ? 'Error' : tone, Text: message, fill: true }) : '';
    return `<div class="ds-field${f.full ? ' ds-full' : ''}">${label}${ctl}${msg}</div>`;
  };

  // Satır listesi (Cast, Audio, Subtitles): başlık satırı, her satırda tutamaç + alanlar + sil, altta ekle düğmesi.
  // Tutamaçtan sürükleyerek veya tutamaçtayken ↑ / ↓ ile sıralanır. Yol: "r:cast:0:person".
  function rowsHtml(f, path, rows, disabled) {
    const k = path.split(':')[1];
    const head = `<div class="ds-rows-line ds-rows-head"><span class="ds-rows-gap"></span>${f.cols.map((c) => `<span class="ds-rows-cell">${R('label', { Label: c.label, Required: !!c.req, fill: true })}</span>`).join('')}<span class="ds-rows-gap"></span></div>`;
    const lines = rows.map((r, i) => `<div class="ds-rows-line" data-rrow="${k}:${i}">`
      + iconBtn('DotsSixVertical', `Move row ${i + 1}`, `data-rgrip="${k}:${i}"${disabled ? ' disabled' : ''}`)
      + f.cols.map((c) => {
        const p = `r:${k}:${i}:${c.k}`; const st = disabled ? 'Read-only' : 'Live'; const ph = disabled ? '—' : c.ph;
        return `<span class="ds-rows-cell">${c.type === 'select' && !disabled
          ? R('select', { State: st, Options: c.opts, chosen: r[c.k] || '', Value: (disabled && r[c.k]) || ph, width: '100%', label: c.label }).replace('<button type="button" class="tds-select"', `<button type="button" data-f="${p}" class="tds-select"`)
          : R('input', { State: st, value: r[c.k] || '', placeholder: ph, width: '100%', label: c.label, attrs: `data-f="${p}"` })}</span>`;
      }).join('')
      + iconBtn('Trash', `Remove row ${i + 1}`, `data-rdel="${k}:${i}"${disabled ? ' disabled' : ''}`) + '</div>').join('');
    return `<div class="ds-rows">${head}${lines}<div>${btn(f.add, 'Secondary', 'Small', `data-radd="${k}"`, { 'Icon Left': true, iconLeft: 'Plus', State: disabled ? 'Disabled' : 'Live' })}</div></div>`;
  }

  // ---------- Sidebar (interaction/reference/sidebar ile aynı: Expanded 248 ↔ Rail 68, sürükleyerek veya düğmeyle) ----------
  const SB = [
    { items: [{ label: 'Overview', Icon: 'SquaresFour' }] },
    { title: 'FAVORİLER', items: [{ label: 'Asset HQ', Icon: 'FolderOpen' }, { label: 'Publish Management', Icon: 'MonitorPlay' }] },
    { title: 'İÇERİK YÖNETİMİ', items: [{ label: 'Content', Icon: 'Stack', sub: ['Shows', 'Movies', 'Episodes', 'Persons'] }, { label: 'Live & Fast', Icon: 'Broadcast' }, { label: 'Categories & Genres', Icon: 'Tag' }] },
    { title: 'KÜRASYON & VİTRİN', items: [{ label: 'Rows', Icon: 'Rows' }, { label: 'Queues', Icon: 'FlowArrow' }, { label: 'Menu Items', Icon: 'ListBullets' }, { label: 'Menus', Icon: 'List' }] },
    { title: 'YÖNETİM', items: [{ label: 'Users & Roles', Icon: 'UsersThree' }, { label: 'Audit Log', Icon: 'ClipboardText' }, { label: 'RBAC', Icon: 'ShieldCheck' }, { label: 'Settings', Icon: 'Gear' }, { label: 'Help', Icon: 'Question' }] },
  ];
  const LOGO = '<svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M22 0H6C2.686 0 0 2.686 0 6V22C0 25.314 2.686 28 6 28H22C25.314 28 28 25.314 28 22V6C28 2.686 25.314 0 22 0Z" fill="#171717"/><path d="M22.451 14.024L24 10.099L19.634 8.397L17.897 4L14 5.56L10.056 4L8.366 8.35L4 10.099L5.549 14.024L4 17.948L8.366 19.65L10.056 24L13.953 22.44L17.85 24L19.54 19.65L23.906 17.948L22.451 14.024ZM14.845 16.955L14 19.083L13.155 16.955L9.728 18.326L11.089 14.875L8.977 14.024L11.089 13.173L9.728 9.721L13.155 11.092L14 8.965L14.845 11.092L18.272 9.721L16.911 13.173L19.024 14.024L16.911 14.875L18.272 18.326L14.845 16.955Z" fill="#FAFAFA"/></svg><span class="ds-wordmark"><svg class="ds-sb-label" width="46" height="28" viewBox="36 0 46 28" fill="none" aria-label="tabii"><path d="M72.993 6.059V9.406H76.454V6.059H72.993ZM72.993 10.427V22.569H76.454V10.427H72.993Z" fill="#171717"/><path d="M78.27 6.059V9.406H81.73V6.059H78.27ZM78.27 10.427V22.569H81.73V10.427H78.27Z" fill="#171717"/><path d="M42.809 13.376V10.199H39.461V6H36V19.333C36 21.092 37.418 22.511 39.177 22.511H42.752V19.333H39.404V13.376H42.809Z" fill="#171717"/><path d="M53.305 10.197V11.559C52.283 10.651 50.978 10.141 49.56 10.141C46.269 10.141 43.659 12.978 43.659 16.495C43.659 20.013 46.326 22.85 49.56 22.85C50.978 22.85 52.283 22.339 53.305 21.431V22.623H56.766V10.197H53.305ZM53.305 19.389H47.29V13.375H53.305V19.389Z" fill="#171717"/><path d="M65.56 10.144C64.142 10.144 62.837 10.654 61.816 11.562V6.059H58.355V22.569H61.816V21.378C62.837 22.286 64.142 22.796 65.56 22.796C68.851 22.796 71.461 19.959 71.461 16.442C71.461 12.981 68.794 10.144 65.56 10.144ZM67.83 19.392H61.816V13.378H67.83V19.392Z" fill="#171717"/></svg></span>';
  const sidebarHtml = () => `<aside class="sidebar ds-sb" id="ds-sb" aria-label="Main navigation" style="width:${sb.w}px">`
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
  const sb = { w: SB_RAIL, anim: null }; // demo açılınca Sidebar kapalı (Rail); düğme, ⌘B veya tutamaçla açılır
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
  // Light / Dark: renkler [data-theme] ile token'lardan gelir. Seçim hatırlanır (hafıza kapalıysa Light açılır).
  const root = document.documentElement;
  try { if (localStorage.getItem('ds-theme') === 'dark') root.dataset.theme = 'dark'; } catch { /* hafıza kapalı */ }
  const themeBtn = () => (root.dataset.theme === 'dark' ? iconBtn('Sun', 'Light mode', 'data-act="theme"') : iconBtn('Moon', 'Dark mode', 'data-act="theme"'));
  const themeToggle = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('ds-theme', root.dataset.theme); } catch { /* hafıza kapalı */ }
  };
  // Tema Theme Lab'den de değişebilir; düğme her durumda sayfanın o anki halini gösterir.
  new MutationObserver(() => {
    const b = $('[data-act="theme"]'); if (!b) return;
    const had = b === document.activeElement; b.outerHTML = themeBtn(); if (had) $('[data-act="theme"]').focus();
  }).observe(root, { attributeFilter: ['data-theme'] });
  const topbar = () => `<header class="ds-topbar">${iconBtn('SidebarSimple', 'Toggle sidebar (⌘B)', 'data-act="sbtoggle"')}`
    + (ui.screen === 'show' ? `<nav class="ds-crumbs" aria-label="Breadcrumb"><a data-act="dash">Show Dashboard</a>${TDS.icon('CaretRight', 12)}<span class="cur">${E(pageTitle())}</span></nav>` : '')
    + `<span class="sp"></span>${demoBox()}${iconBtn('MagnifyingGlass', 'Search', 'data-act="nav"')}${iconBtn('Bell', 'Notifications', 'data-act="nav"')}${themeBtn()}</header>`;
  // Kaydedilmiş Show'da başlık Show'un kayıtlı adıdır; yeni Show'da ilk kayda kadar türüyle "Create Series", "Create Movie" veya "Create Live Event".
  const pageTitle = () => (D.saved ? (SNAP.m.title || '').trim() : `Create ${type().label}`);
  // Adın altında o anki durum (CMS ve tabii). Ana görsel yüklüyse solda, bu iki satırın yüksekliğinde ve 16:9.
  const phId = () => {
    const img = D.media['m:0']; const on = D.tabii === 'On tabii';
    return `<div class="ds-ph-id" data-r="ph">${img ? `<span class="ds-ph-img">${R('image', { Ratio: '16:9', src: img.url, alt: '' })}</span>` : ''}<div class="ds-ph-text"><h1 class="ds-ph-title" title="${E(pageTitle())}">${E(pageTitle())}</h1>`
      + `<div class="ds-ph-status">${status(D.cms, CMS_TONE[D.cms], { 'Show dot': false, 'Show icon': true, Leading: 'Stack' })}${status(D.tabii, on ? 'Success' : 'Neutral', { 'Show dot': false, 'Show icon': true, Leading: 'TabiiIcon' })}${IN ? `<span class="ds-ph-of">${E([within(false, showTitle), D.saved && itemCode(SNAP.m)].filter(Boolean).join(' · '))}</span>` : ''}</div></div></div>`;
  };
  const saveBtn = () => btn('Save', 'Primary', 'Medium', 'data-act="save"', { State: hasChanges() ? 'Live' : 'Disabled' });
  // Comments: balon ikonu ve yorum sayısı; yorum yoksa sadece ikon.
  const commentsBtn = () => {
    const n = D.comments.length; const a = `data-act="comments" aria-haspopup="dialog" aria-expanded="${ui.commentsOpen}"`;
    return `<span class="ds-comments-btn" data-r="comments" data-tds-tooltip="Comments">${n ? btn(String(n), 'Ghost', 'Medium', `${a} aria-label="Comments, ${n}"`, { 'Icon Left': true, iconLeft: 'ChatCircle' }) : iconBtn('ChatCircle', 'Comments', a, 'Ghost', 'Medium')}</span>`;
  };
  // Düğmeler: Comments, Manage publication, Save (birincil) ve en sağda üç nokta. Yayındaki Show'da sadece Master'dayken Save'in yerinde Edit durur.
  const phActions = () => `<div class="ds-ph-actions">${commentsBtn()}`
    + btn('Manage publication', 'Secondary', 'Medium', 'data-act="pubopen"', { State: D.saved ? 'Live' : 'Disabled' })
    + (RO() ? btn('Edit', 'Primary', 'Medium', 'data-act="edit"') : saveBtn())
    + `${iconBtn('DotsThreeVertical', 'More actions', 'data-tds-menu="ds-more" data-tds-align="end" aria-haspopup="menu" aria-expanded="false"', 'Ghost', 'Medium')}${IN ? iconBtn('X', 'Close', 'data-act="itemclose"', 'Ghost', 'Medium') : ''}</div>`;
  // Yorumlar: sekmelerin 24 px altından başlayan, sağ altta duran panel. Sayfanın çiziminden bağımsızdır (body'de); açıkken forma
  // devam edilebilir. Düzen Instagram, X, Notion ve Todoist'teki gibi: herkes aynı hizada, avatar solda üstte, yanında ad ve zaman, altında
  // metin. Yanıtlar yorumun altında tek kademe içeride durur. Eskiden yeniye sıralanır, yazma alanı altta.
  const ME = 'Ayşe Çavdar';
  const AV = ['Blue', 'Purple', 'Teal', 'Pink']; // spec: renk kişiden hesaplanır, ekranda seçilmez
  const avatar = (who) => R('avatar', { Size: 'Small', Color: AV[[...who].reduce((n, ch) => n + ch.codePointAt(0), 0) % 4], Initials: who.split(' ').map((w) => w[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join(''), label: who });
  const clock = (ts) => { const t = new Date(ts); const hm = `${pad(t.getHours())}:${pad(t.getMinutes())}`; return t.toDateString() === new Date().toDateString() ? hm : `${t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}, ${hm}`; };
  const since = (ts) => { const m = Math.floor((Date.now() - ts) / 6e4); return m < 1 ? 'now' : m < 60 ? `${m}m` : m < 1440 ? `${Math.floor(m / 60)}h` : `${Math.floor(m / 1440)}d`; };
  const commentHtml = (c) => `<div class="ds-cmt"${c.parent ? ' data-reply' : ''}>${avatar(c.who)}<div class="ds-cmt-body"><div class="ds-cmt-top"><b>${E(c.who)}</b><time title="${clock(c.when)}">${since(c.when)}</time></div>`
    + `<p>${E(c.text)}</p><button type="button" class="ds-cmt-reply" data-reply-to="${c.id}" aria-label="Reply to ${E(c.who)}">Reply</button></div></div>`;
  const commentsList = () => (D.comments.length
    ? D.comments.filter((c) => !c.parent).map((c) => commentHtml(c) + D.comments.filter((r) => r.parent === c.id).map(commentHtml).join('')).join('')
    : '<div class="ds-empty"><b>No comments yet</b></div>');
  // Yanıt modu: yazma alanının üstünde kime yanıt verildiği yazar. Yanıta verilen yanıt da aynı yorumun altına gider.
  function setReply(id) {
    const c = id && D.comments.find((x) => x.id === id); ui.replyTo = c ? c.parent || c.id : null;
    const bar = $('.ds-comments-to'); if (!bar) return;
    bar.hidden = !c; bar.innerHTML = c ? `<span>Replying to <b>${E(c.who)}</b></span>${iconBtn('X', 'Cancel reply', 'data-act="replycancel"', 'Ghost', 'XSmall')}` : '';
    $('[data-comment]').placeholder = c ? 'Add a reply…' : 'Add a comment…'; $('[data-comment]').focus({ preventScroll: true });
  }
  function openComments() {
    document.querySelectorAll('.ds-comments').forEach((n) => n.remove());
    ui.commentsOpen = true; $('[data-act="comments"]').setAttribute('aria-expanded', 'true');
    const el = document.createElement('div'); el.className = 'ds-comments'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Comments');
    el.innerHTML = `<div class="ds-comments-head"><h2>Comments</h2>${iconBtn('X', 'Close', 'data-act="commentsclose"')}</div><div class="ds-comments-list" role="log">${commentsList()}</div>`
      + `<div class="ds-comments-to" hidden></div><div class="ds-comments-foot">${avatar(ME)}${R('textarea', { Value: 'Add a comment…', width: '100%' }).replace('<textarea', '<textarea data-comment rows="1" aria-label="Comment"')}${iconBtn('PaperPlaneRight', 'Send', 'data-act="comment"', 'Primary', 'Medium')}</div>`;
    (DR || document.body).appendChild(el);
    ui.replyTo = null; const l = el.querySelector('.ds-comments-list'); l.scrollTop = l.scrollHeight;
    const f = el.querySelector('[data-comment]'); f.value = ui.commentDraft;
    void el.offsetWidth; el.dataset.open = ''; f.focus({ preventScroll: true });
  }
  function closeComments(focus) {
    ui.commentsOpen = false; const b = $('[data-act="comments"]'); if (b) { b.setAttribute('aria-expanded', 'false'); if (focus) b.focus(); }
    const el = $('.ds-comments'); if (el) { el.inert = true; delete el.dataset.open; setTimeout(() => el.remove(), 300); }
  }
  const pageHeader = () => `<div class="ds-ph">${phId()}${phActions()}</div>`;
  const roBanner = () => (RO() ? `<div class="ds-banner" data-tone="info">${TDS.icon('LockSimple', 16)}<span>This ${noun()} is ${D.cms.toLowerCase()}, so Master is read-only. To change it, press Edit; the ${noun()} moves back to Draft.</span></div>` : '');
  // Üç nokta: Open Preview ve Delete. Manage publication Publishing penceresini açar (aşağıda).
  TDS.defineMenu('ds-more', () => ({ label: 'More actions', Width: 200, Items: [{ Label: 'Open Preview', Icon: 'ArrowSquareOut', value: 'preview' }, { separator: true }, { Label: 'Delete', Icon: 'Trash', Destructive: true, value: 'delete' }] }));
  // Sekme adları ve ikonlar şimdilik (adlar sonra yeniden konuşulacak).
  const tabs = () => [['master', 'Master', 'FileText'], ['languages', 'Localization', 'Translate'], ['country', 'Country Overrides', 'Globe'], ...(type().videos ? [['episodes', type().videos, 'FilmStrip']] : []), ...(type().trailers ? [['trailers', 'Trailers', 'PlayCircle']] : []), ['publish', 'Schedule', 'CalendarCheck']];
  const tabsHtml = () => {
    const TABS = tabs(); const sel = TABS.findIndex(([k]) => k === ui.tab) + 1;
    const locked = D.saved ? '' : TABS.slice(1).map((_, i) => i + 2).join(', ');
    return `<div class="ds-tabs-row" data-tabs="${IN ? 'item' : 'main'}">${R('tabs', { Type: 'Underline', Motion: 'Slide', Gap: 'Spacing/6', 'Row Padding': 'Spacing/0', Labels: TABS.map((t) => t[1]).join(', '), icons: TABS.map((t) => t[2]).join(', '), Selected: sel, Locked: locked, label: `${IN ? type().label : 'Show'} sections` })}</div>`;
  };

  // ---------- Master ----------
  const navHtml = () => {
    const c = allCount();
    const items = sections().map((s) => {
      const n = secCount(s);
      const st = ui.titleError && secErr(s) ? 'Error' : n.done === n.total ? 'Complete' : s.id === ui.section ? 'Current' : 'Empty';
      return R('section-nav-item', { Label: s.title, 'Show Counter': false, Status: st }).replace('<button', `<button data-sec="${s.id}"`);
    }).join('');
    const pct = Math.round((c.done / c.total) * 100);
    return `<div class="ds-panel" data-r="nav"><div class="ds-panel-body">${items}</div><div class="ds-panel-foot ds-progress"><span class="ds-progress-label">Overall progress</span><span class="ds-progress-value">${c.done}/${c.total} fields complete</span><div class="ds-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div></div></div>`;
  };
  const secHead = (s) => {
    return cardHead(s.title, null, null, `data-r="head-${s.id}"`);
  };
  const trailerOpts = () => (D.trailers.length ? D.trailers.map((t) => t.name).join(', ') : 'No trailers yet');
  // Vertical Image with Logo ve Show Logo'nun oranı Figma'da 16:9 yazıyor (yer tutucu olabilir).
  const MEDIA = [['Main Image with Logo', 1, '16:9'], ['Cover Image', 0, '3:1'], ['Vertical Image with Logo', 0, '16:9'], ['Mobile Cover Image', 0, '4:3'], ['Show Logo', 0, '16:9']];
  // Görseller D.media'da durur. Anahtar: "m:0" (Master), "l:EN:0" (dil), "c:Master:TR:0" (ülke). Ülkelerde birden çok ülke seçiliyse
  // aynı görsel hepsine yazılır; farklıysa alan boş görünür.
  const mediaKeys = (scope, i) => (scope === 'm' ? [`m:${i}`] : scope === 'l' ? [`l:${ui.lang}:${i}`] : cbTargets().map((c) => `c:${cbModeKey()}:${c}:${i}`));
  const mediaImg = (keys) => { const v = keys.map((k) => D.media[k] || null); return v.every((x) => x && v[0] && x.url === v[0].url) ? v[0] : null; };
  const mediaIdx = (scope) => (type().item ? [0] : scope === 'l' ? [0, 1] : MEDIA.map((_, i) => i));
  const mediaCount = (scope) => mediaIdx(scope).filter((i) => mediaImg(mediaKeys(scope, i))).length;
  const mediaHead = (scope) => {
    const n = mediaCount(scope);
    return scope === 'c' ? cardHead('Media & Visual Assets', 'Empty images show the Master images.', status(n ? `${n} changed` : 'No changes', n ? 'Info' : 'Neutral'), 'data-r="media-head" data-scope="c"')
      : cardHead('Media & Visual Assets', null, null, `data-r="media-head" data-scope="${scope}"`);
  };
  const uploadCard = (scope, attrs = '') => card(mediaHead(scope),
    `<div class="ds-uploads">${type().item && scope === 'm' ? mamField() : ''}${mediaIdx(scope).map((i) => `<div class="ds-field">${R('label', { Label: type().item ? 'Main Image' : MEDIA[i][0], Required: (type().item ? !!type().imgReq : !!MEDIA[i][1]) && scope !== 'c', fill: true })}<div data-upslot="${scope}:${i}"></div>${type().item && scope === 'm' && ui.titleError && secErr({ media: true }) ? R('field-message', { Tone: 'Error', Text: 'Main Image is required.', fill: true }) : ''}</div>`).join('')}</div>`, { attrs });
  // Ekran her değişiklikte baştan çizilir; Upload alanları ise saklanıp geri takılır, yoksa süren yükleme kesilir.
  const UPS = new Map();
  function mountUploads() {
    const U = TDS.get('upload');
    if (UPS.owner !== D) { UPS.clear(); UPS.owner = D; } // Cancel, örnek veya yeni Show: eski alanlar bırakılır
    document.querySelectorAll('[data-upslot]').forEach((slot) => {
      const [scope, i] = slot.dataset.upslot.split(':'); const keys = mediaKeys(scope, i); const id = keys.join(); const img = mediaImg(keys);
      const old = UPS.get(id);
      if (!RO() && old && (U.state(old).base === 'uploading' || (U.state(old).img || {}).url === (img || {}).url)) { slot.replaceWith(old); U.resync(old); return; }
      const t = document.createElement('div'); t.innerHTML = R('upload', { State: RO() && !img ? 'Disabled' : 'Live', Ratio: MEDIA[i][2] }); const el = t.firstElementChild;
      el.dataset.keep = ''; el.setAttribute('aria-label', MEDIA[i][0]);
      slot.replaceWith(el);
      if (img) U.show(el, { ...img });
      if (RO()) { el.removeAttribute('data-live'); return; }
      UPS.set(id, el);
      const data = D; // yükleme sürerken başka bir Show açılırsa sonuç ona yazılmaz
      el.addEventListener('tds-upload-change', bind((e) => {
        if (data !== D) return;
        keys.forEach((k) => { if (e.detail.img) D.media[k] = { ...e.detail.img }; else delete D.media[k]; });
        touch(); if (ui.titleError) render(); else refresh();
      }));
    });
  }
  // Master: soldan seçilen bölümün kartı tek başına görünür.
  const master = () => {
    const list = sections(); const s = list.find((x) => x.id === ui.section) || list[0];
    const c = s.media ? uploadCard('m', 'id="sec-media"') : card(secHead(s), `<div class="ds-grid2">${s.fields.map((f) => {
      const err = ui.titleError ? fieldErr(f) : '';
      const msg = err || (f.k === 'displayTitle' && !f.req && !filled(D.m.displayTitle) && filled(SNAP.m.title) ? `Empty: viewers see "${SNAP.m.title.trim()}".` : '');
      return fieldHtml(f, `m:${f.k}`, D.m[f.k], { error: !!err, message: msg, options: f.opts === 'trailers' ? trailerOpts() : undefined });
    }).join('')}</div>`, { attrs: `id="sec-${s.id}"` });
    return `<div class="ds-form">${navHtml()}<div class="ds-stack">${c}</div></div>`;
  };

  // ---------- Localization ----------
  // Dil durumu sadece gösterilir; yayın Manage publication'dan yapılır. Unpublished sarı (Warning).
  const LANG_TONE = { Published: 'Success', Unpublished: 'Warning', Draft: 'Neutral' };
  const langStatus = (st) => R('status', { Label: st, Tone: LANG_TONE[st], Size: 'Small', 'Show dot': true });
  const langList = () => `<div class="ds-panel" data-r="langs"><div class="ds-panel-body"><div class="ds-panel-title">Languages</div>`
    + CB_LANGS.map(([c, n]) => {
      const st = D.langs[c].status;
      const s = langStatus(st);
      return `<div class="ds-row-btn" role="button" tabindex="0" data-lang="${c}" aria-current="${ui.lang === c}"><span class="ds-row-top">${n}${s}</span></div>`;
    }).join('')
    + '</div></div>';
  const langHead = () => cardHead('Primary Information', null, null, 'data-r="lang-head"');
  const languages = () => {
    const c = ui.lang; const L = D.langs[c];
    const head = langHead();
    const body = `<div class="ds-col">${lfields().map((f) => {
      // Boş alan boş görünsün: Master değeri alanın içinde değil, altında yazar.
      const b0 = D.m[f.k]; const base = Array.isArray(b0) ? b0.join(', ') : b0 || (f.k === 'displayTitle' ? showTitle() : '');
      const msg = !filled(L.f[f.k]) && base ? `Master: ${base.length > 90 ? `${base.slice(0, 90).trimEnd()}…` : base}` : '';
      return fieldHtml(f, `l:${c}:${f.k}`, L.f[f.k], { message: msg });
    }).join('')}</div>`;
    // Üstte seçili dilin adı: hangi dili doldurduğun belli olsun.
    return `<div class="ds-form">${langList()}<div class="ds-stack"><h2 class="ds-sec-title">${E(LNAME[c])}</h2>${card(head, body)}${uploadCard('l')}</div></div>`;
  };

  // ---------- Country Overrides ----------
  // Çoklu seçim: seçilen bütün ülkeler birlikte düzenlenir.
  const cbTargets = () => [...ui.cbSel];
  // Override'ı olan ülke: son kayda göre. Yazarken değişmez, ülke Save'den sonra Overrides'a düşer.
  const cbEdited = (code) => { const o = SNAP.cb[code]; return Object.keys(SNAP.media).some((k) => k.startsWith('c:') && k.split(':')[2] === code) || !!o && Object.values(o).some((m) => Object.values(m).some(filled)); };
  const cbModeKey = () => (ui.cbTab === 'master' ? 'Master' : ui.cbLang);
  const cbBase = (k) => { const b = ui.cbTab === 'master' ? D.m[k] : (D.langs[ui.cbLang].f[k] || D.m[k]); return Array.isArray(b) ? b.join(', ') : b; };
  // Listeler geçerli değerle açılır: Master'daki değer, Master boşsa None. Aynı değeri seçmek override'ı kaldırır.
  const cbDefault = (k) => String(cbBase(k) || '').replace(/, /g, ' · ') || 'None';
  const cbOpts = (f) => { const o = f.opts.split(', '); return (o.includes(cbDefault(f.k)) ? o : [cbDefault(f.k), ...o]).join(', '); };
  const cbVal = (code, k) => (((D.cb[code] || {})[cbModeKey()] || {})[k]);
  const cbStat = (code) => ((D.cbStat[code] || {})[ui.cbLang] || 'Draft');
  const cbStatNow = () => { const v = [...new Set(cbTargets().map(cbStat))]; return v.length === 1 ? v[0] : 'Mixed'; };
  // All bütün ülkeleri, Overrides sadece düzenlenip kaydedilenleri gösterir. Kıta içinde düzenlenenler üstte, sonra A–Z.
  const cbMatch = (c) => { const q = ui.cbSearch.trim().toLowerCase(); return (!q || c.name.toLowerCase().includes(q)) && (ui.cbFilter === 'all' || cbEdited(c.code)); };
  const cbOrder = (a, b) => cbEdited(b.code) - cbEdited(a.code) || a.name.localeCompare(b.name, 'en');
  // Override'ı olan ülkenin sağındaki ikon. Tek anlamı var: ülke Master'dan farklı. Yayın durumu burada söylenmez.
  const cbMark = (code) => (cbEdited(code) ? `<span class="meta ds-live" role="img" aria-label="Override" data-tds-tooltip="Override">${TDS.icon('Broadcast', 16)}</span>` : '');
  const cbFiltering = () => !!ui.cbSearch.trim() || ui.cbFilter !== 'all';
  const ck = (checked, attrs, label) => R('checkbox', { Checked: checked, label, static: true }).replace('<button', `<button ${attrs}`);
  const tri = (n, all) => (all && n === all ? 'True' : n ? 'Indeterminate' : 'False');
  // Reset changes: seçili ülkelerin kaydedilmemiş değişikliklerini geri alır; daha önce kaydedilmiş override durur. Geri alınacak bir şey yoksa pasif.
  const cbUnsaved = (code) => { const k = cbModeKey(); return diff(k === 'Master' ? cfields().Master : cfields().Lang, (D.cb[code] || {})[k], (SNAP.cb[code] || {})[k], `c:${k}:${code}:`).length > 0; };
  const cbResetBtn = () => btn('Reset changes', 'Secondary', 'Small', 'data-act="cbreset" data-r="cbreset"', { State: cbTargets().some(cbUnsaved) ? 'Live' : 'Disabled' });
  function cbRestore() {
    const k = cbModeKey();
    cbTargets().forEach((c) => {
      ['cb', 'cbStat'].forEach((o) => { const old = (SNAP[o][c] || {})[k]; if (old !== undefined) { D[o][c] = D[o][c] || {}; D[o][c][k] = clone(old); } else if (D[o][c]) delete D[o][c][k]; });
      MEDIA.forEach((_, i) => { const m = `c:${k}:${c}:${i}`; if (SNAP.media[m]) D.media[m] = clone(SNAP.media[m]); else delete D.media[m]; });
    });
    ui.dirty = Object.values(changes()).some((v) => v.length); // başka değişiklik kalmadıysa Save pasifleşir
  }
  const cbReset = () => { cbRestore(); render(); toast('Unsaved changes reset.'); };
  const cbList = () => {
    const filtering = cbFiltering();
    let h = '';
    const item = (c) => `<div class="ds-tree-item"${ui.cbSel.has(c.code) ? ' data-on' : ''}>${ck(ui.cbSel.has(c.code) ? 'True' : 'False', `data-cbsel="${c.code}"`, `Select ${c.name}`)}${TDS.flag(c.code, 16)}<span>${E(c.name)}</span>${cbMark(c.code)}</div>`;
    // En üstte: görünen bütün ülkeleri (All'da hepsini, Overrides'ta override'ı olanları) seçen onay kutusu.
    const vis = COUNTRIES.filter(cbMatch);
    if (vis.length) {
      const n = vis.filter((c) => ui.cbSel.has(c.code)).length;
      h += `<div class="ds-tree-group">${ck(tri(n, vis.length), 'data-cball', 'Select all')}<span>${ui.cbSearch.trim() ? 'All results' : ui.cbFilter === 'edited' ? 'All overrides' : 'All countries'}</span><span class="meta">${n}/${vis.length}</span></div>`;
    }
    for (const r of REGIONS) {
      const rows = COUNTRIES.filter((c) => c.region === r && cbMatch(c)).sort(cbOrder);
      if (!rows.length) continue;
      const open = ui.cbOpen[r] || filtering;
      const n = rows.filter((c) => ui.cbSel.has(c.code)).length;
      h += `<div class="ds-tree-group"><button type="button" class="ds-caret" data-cbopen="${r}" aria-label="${open ? 'Collapse' : 'Expand'} ${r}" aria-expanded="${!!open}">${TDS.icon(open ? 'CaretDown' : 'CaretRight', 14)}</button>${ck(tri(n, rows.length), `data-cbreg="${r}"`, `Select ${r}`)}<span>${r}</span><span class="meta">${n}/${rows.length}</span></div>`;
      if (open) h += rows.map(item).join('');
    }
    return `<div data-r="cblist">${h || `<p class="ds-hint">${ui.cbSearch.trim() ? 'No countries match.' : 'No overrides yet.'}</p>`}</div>`;
  };
  // Overrides sayısı Save'den sonra değişir.
  const cbFilterTabs = () => { const n = overrideCount(); return `<div data-tabs="cbfilter" data-r="cbfilter" class="ds-fill-tabs">${R('tabs', { Type: 'Segmented', Motion: 'Slide', Labels: `All · ${COUNTRIES.length}, Overrides · ${n}`, Selected: ui.cbFilter === 'all' ? 1 : 2, label: 'Filter countries' })}</div>`; };
  const cbPanel = () => {
    return `<div class="ds-panel"><div class="ds-panel-body">${R('input', { Size: 'Small', 'Leading Icon': true, 'Leading Icon Swap': 'MagnifyingGlass', placeholder: 'Search country', value: ui.cbSearch, width: '100%', label: 'Search country', attrs: 'data-cbsearch' })}`
      + `${cbFilterTabs()}<div class="ds-panel-scroll">${cbList()}</div></div></div>`;
  };
  const country = () => {
    const sel = COUNTRIES.filter((c) => ui.cbSel.has(c.code));
    if (!sel.length) return `<div class="ds-form">${cbPanel()}<div class="ds-stack"><div class="ds-head-card"><div class="ds-empty"><b>Select countries</b>Pick one or more countries on the left to change their texts. Changes apply to all selected countries.</div></div></div></div>`;
    const isM = ui.cbTab === 'master';
    const title = sel.length === 1 ? sel[0].name : `${sel.length} countries`;
    const flags = `<span class="ds-flags">${sel.slice(0, 3).map((c) => TDS.flag(c.code, 20)).join('')}</span>`;
    const tags = `<div class="ds-tags">${sel.slice(0, 8).map((c) => R('tag', { Type: 'Removable', Label: c.name }).replace(/onclick="[^"]*"/, `data-cbdesel="${c.code}"`)).join('') + (sel.length > 8 ? R('tag', { Label: `+${sel.length - 8}` }) : '')}</div>`;
    const desc = 'Changes apply to all selected countries. Master holds fields shared by every language. A field that differs between countries shows Mixed; typing in it sets the same value for all.';
    const modeTabs = `<div data-tabs="cbtab">${R('tabs', { Type: 'Segmented', Motion: 'Slide', Labels: `Master, Localization (${CB_LANGS.length})`, Selected: isM ? 1 : 2, label: 'Master or localization' })}</div>`;
    // Localization sekmesi: dil seçimi ve o dilin bu ülke(ler)deki durumu. Durum menüden değişir; alan düzenlenince Draft olur.
    let langRow = '';
    if (!isM) {
      const st = cbStatNow();
      const stHtml = st === 'Mixed' ? status('Mixed', 'Warning') : langStatus(st);
      langRow = `<div class="ds-cb-lang"><div class="ds-field" style="width:240px">${R('label', { Label: 'Language', fill: true })}${R('select', { Options: CB_LANGS.map(([, n]) => n).join(', '), chosen: LNAME[ui.cbLang], width: '100%', label: 'Language' }).replace('<button type="button" class="tds-select"', '<button type="button" data-cblang class="tds-select"')}</div>`
        + `<div class="ds-field">${R('label', { Label: 'Status', fill: true })}<div class="ds-cb-stat">${stHtml}</div></div></div>`;
    }
    const head = `<div class="ds-head-card"><div class="ds-head-top">${flags}<span class="ds-head-title">${E(title)}</span><span style="flex:1"></span>${cbResetBtn()}</div>${tags}<p class="ds-desc">${E(desc)}</p><div class="ds-cb-modes">${modeTabs}${langRow}</div></div>`;
    const fields = isM ? cfields().Master : cfields().Lang;
    const othersUse = isM ? 'Master' : `the ${noun()}'s ${LNAME[ui.cbLang]} value`;
    let mixedN = 0;
    const body = fields.map((f) => {
      const vals = sel.map((c) => cbVal(c.code, f.k));
      const uniq = [...new Set(vals.map((v) => (filled(v) ? v : '')))];
      const base = cbBase(f.k) || '';
      if (f.type === 'select' && uniq.length === 1) return fieldHtml(f, `c:${f.k}`, uniq[0] || cbDefault(f.k), { options: cbOpts(f) });
      if (uniq.length === 1) return fieldHtml(f, `c:${f.k}`, uniq[0], { placeholder: base || [...lfields(), ...MFIELDS].find((x) => x.k === f.k).ph, options: f.opts });
      mixedN++;
      const changed = sel.filter((c) => filled(cbVal(c.code, f.k))).map((c) => c.name);
      const msg = `Changed in ${changed.slice(0, 2).join(' and ')}${changed.length > 2 ? ` +${changed.length - 2}` : ''}. ${changed.length === sel.length ? 'Values differ.' : `Others use ${othersUse}.`}`;
      return fieldHtml(f, `c:${f.k}`, '', { placeholder: 'Mixed', message: msg, tone: 'Warning', options: f.type === 'select' ? cbOpts(f) : undefined });
    }).join('');
    const textCard = card(cardHead(isM ? 'Text' : `Text · ${LNAME[ui.cbLang]}`, mixedN ? `${mixedN} field${mixedN > 1 ? 's' : ''} differ between the selected countries` : 'Grey text is the value countries use without a change', mixedN ? status(`${mixedN} mixed`, 'Warning') : null), `<div class="ds-col">${body}</div>`);
    return `<div class="ds-form">${cbPanel()}<div class="ds-stack">${head}${textCard}${uploadCard('c')}</div></div>`;
  };

  // ---------- Episodes / Trailers ----------
  TDS.defineMenu('ds-season', (t) => ({ label: 'Season', Width: 180, Items: ['All seasons', ...[...new Set(D[t.dataset.table].map((x) => x.season).filter(Boolean))].sort((a, b) => a - b).map((n) => `Season ${n}`)].map((l) => ({ Label: l, value: l, Check: l === ui.tables[t.dataset.table].season })) }));
  // Sıra: en sık kullanılan üstte; Publish sadece Show'un kendisi, hemen altındaki Manage publication dil ve ülkelerle birlikte;
  // geri alınamayan Delete ayraçla en altta. Manage publication sadece Show listesinde (bölüm ve fragmanda dil / ülke durumu yok).
  TDS.defineMenu('ds-row', (t) => {
    const it = rowsOf(t.dataset.table)[t.dataset.table].find((x) => x.id === t.dataset.row);
    return { label: 'Row actions', Width: 200, Items: [{ Label: 'Edit', Icon: 'PencilSimple', value: 'edit' }, it && it.cms === 'Published' ? { Label: 'Unpublish', Icon: 'EyeSlash', value: 'unpublish' } : { Label: 'Publish', Icon: 'CheckCircle', value: 'publish' },
      ...(t.dataset.table === 'shows' ? [{ Label: 'Manage publication', Icon: 'SlidersHorizontal', value: 'managepub' }] : []), { separator: true }, { Label: 'Delete', Icon: 'Trash', Destructive: true, value: 'delete' }] };
  });
  TDS.defineMenu('ds-bulk', (t) => ({ label: 'Bulk actions', Width: 200, Items: [{ Label: 'Publish', Icon: 'CheckCircle', value: 'publish' }, { Label: 'Unpublish', Icon: 'EyeSlash', value: 'unpublish' }, { separator: true }, { Label: 'Delete', Icon: 'Trash', Destructive: true, value: 'delete' }] }));
  // Published In ikonları interaction/pages/table (Figma'daki Table code layer'ı) ile aynı.
  const PUBIN = [{ Icon: 'Rows', tip: 'Queues' }, { Icon: 'ListBullets', tip: 'Lists' }, { Icon: 'Globe', tip: 'Countries' }, { Icon: 'Translate', tip: 'Languages' }];
  // Satırların adı: Series'te episode, Movie'de video. Sezon sadece Series'te var.
  const itemName = (key) => (key === 'trailers' ? 'trailer' : D.type === 'movie' ? 'video' : 'episode');
  const tableView = (key) => {
    const T = ui.tables[key]; const isEp = key === 'episodes';
    const q = T.q.trim().toLowerCase();
    const all = D[key];
    const list = all.filter((x) => (T.season === 'All seasons' || `Season ${x.season}` === T.season) && (!q || x.name.toLowerCase().includes(q) || x.cid.toLowerCase().includes(q)));
    const pages = Math.max(1, Math.ceil(list.length / T.per)); if (T.page > pages) T.page = pages;
    const rows = list.slice((T.page - 1) * T.per, T.page * T.per);
    const selN = list.filter((x) => T.sel.has(x.id)).length;
    const title = isEp ? type().videos : 'Trailers'; const one = itemName(key); const hasSeasons = D.type === 'series';
    const seasons = new Set(all.map((x) => x.season).filter(Boolean)).size;
    const subtitle = all.length ? `${all.length} ${one}${all.length > 1 ? 's' : ''}${hasSeasons && seasons ? ` in ${seasons} season${seasons > 1 ? 's' : ''}` : ''}` : `No ${one}s yet`;
    const filterOn = T.season !== 'All seasons';
    const toolbar = `${R('input', { Size: 'Small', 'Leading Icon': true, 'Leading Icon Swap': 'MagnifyingGlass', placeholder: 'Search title or PG code', value: T.q, width: '100%', label: 'Search', attrs: `data-tsearch="${key}"` })}`
      + (hasSeasons ? btn(filterOn ? T.season : 'Filters', 'Secondary', 'Small', `data-table="${key}"`, { 'Icon Left': true, iconLeft: 'Funnel', menu: 'ds-season', 'Show Count': filterOn, Count: '1' }) : '')
      + colsBtn(key)
      + (selN && !RO() ? btn(`Bulk actions · ${selN}`, 'Secondary', 'Small', `data-table="${key}"`, { 'Icon Right': true, iconRight: 'CaretDown', menu: 'ds-bulk', align: 'end' }) : '');
    // Oluşturma düğmeleri kart başlığıyla aynı satırda, aramanın üstünde.
    const lock = { State: RO() ? 'Disabled' : 'Live' };
    const actions = btn('Bulk Import', 'Secondary', 'Small', 'data-act="bulkimport"', { 'Icon Left': true, iconLeft: 'Stack', ...lock })
      + btn(`Create new ${one}`, 'Primary', 'Small', 'data-act="add"', { 'Icon Left': true, iconLeft: 'Plus', ...lock });
    const { head, body } = gridRows(key, rows);
    const empty = `<div class="ds-empty"><b>${all.length ? 'No results' : `No ${title.toLowerCase()} yet`}</b>${all.length ? 'Try another search or filter.' : ''}</div>`;
    const foot = list.length > T.per || list.length ? `<div class="tds-card-footer">${R('pagination', { 'Total Items': String(list.length), Page: T.page, 'Per Page': String(T.per), 'Show Go To': false })}</div>` : '';
    return `<div class="ds-ep ds-lib" data-table-root="${key}">${card(cardHeadA(title, subtitle, actions, toolbar), `<div class="ds-tablewrap"><div class="ds-lib-scroll">${gridTable(key, title, head, body)}${body ? '' : empty}${foot}</div></div>`, { flush: true })}</div>`;
  };

  // ---------- Bölüm / fragman: sağdan açılan panelde oluşturma ve düzenleme ----------
  // Panel Sidebar'ın dar hali kadar boşluk bırakır, arkada sayfa karartılır. İçinde Show'un iskeleti: phId, phActions, tabsHtml ve VIEWS.
  function drawDrawer() {
    $('#app').inert = !!IT;
    if (!IT) { if (DR) { const el = DR; DR = null; el.inert = true; delete el.dataset.open; setTimeout(() => el.remove(), 300); } return; }
    const first = !DR;
    if (first) {
      DR = document.createElement('div'); DR.className = 'ds-drawer';
      DR.innerHTML = '<div class="ds-drawer-box" role="dialog" aria-modal="true" tabindex="-1"></div>';
      document.body.appendChild(DR);
      DR.firstElementChild.addEventListener('scroll', () => { requestAnimationFrame(fitPanels); if (document.querySelector('.tds-popover')) TDS.closeMenu(); }, { passive: true });
    }
    const box = DR.firstElementChild; const y = box.scrollTop;
    within(true, () => {
      box.setAttribute('aria-label', pageTitle());
      box.innerHTML = `<div class="ds-content ds-show"${RO() ? ' data-ro' : ''}><div class="ds-shead">${pageHeader()}${tabsHtml()}</div><div class="ds-sbody">${roBanner()}<div data-view>${VIEWS[ui.tab]()}</div></div></div>`;
      mountUploads();
    });
    box.scrollTop = y;
    if (first) { void DR.offsetWidth; DR.dataset.open = ''; }
  }
  function openItem(key, id) {
    const x = D[key].find((r) => r.id === id);
    const d = blank(key === 'trailers' ? 'trailer' : D.type === 'movie' ? 'video' : 'episode');
    d.m = { tags: [] }; d.own = {};
    if (x) {
      Object.assign(d, { saved: true, cms: x.cms, tabii: x.tabii ? 'On tabii' : 'Not on tabii' }, clone(x.d || { // örnek satır ilk kez açılıyor
        m: { title: x.name, displayTitle: x.name, season: d.type === 'video' ? '' : String(x.season), ep: String(x.ep || ''), ctype: x.type, drm: 'False', longDesc: D.m.longDesc || '', tags: [], video: d.type === 'video' ? mamVideo(D, 1, 0) : mamVideo(D, x.season, x.ep, x.type) },
        media: { 'm:0': { url: itemImg(x), name: `${x.cid}.jpg`, w: 1920, h: 1080 } },
      }));
    } else if (d.type === 'episode') { // sıradaki bölüm: son sezonun son bölümünden sonra
      const s = Math.max(1, ...D.episodes.map((r) => Number(r.season) || 1));
      d.m.season = String(s); d.m.ep = String(Math.max(0, ...D.episodes.filter((r) => (Number(r.season) || 1) === s).map((r) => Number(r.ep) || 0)) + 1);
    }
    // Tarihler Show'dan gelir; bölümde değiştirilen ülkenin tarihi kendisinindir (own).
    COUNTRIES.forEach(({ code }) => { d.pm[code] = clone(code in d.own ? d.own[code] : D.pm[code]); });
    if (ui.commentsOpen) closeComments();
    d.comments = d.comments || [];
    IT = { key, id, D: d, SNAP: clone(d), ui: itemUi() };
    render(); (x ? $('.ds-drawer-box') : $('[data-f="m:title"]')).focus({ preventScroll: true });
  }
  // Açık bölümün tablodaki satırı. Bölüm kendi başına kaydedilir: Show'un kaydedilmiş hali (SNAP) de birlikte değişir.
  const itemRow = (fn) => within(false, () => [D, SNAP].forEach((S) => { const x = S[IT.key].find((r) => r.id === IT.id); if (x) fn(x, S); }));
  // Kaydedilmiş hali tabloya yazar.
  function itemSync(extra = {}) {
    const { m, langs, cb, cbStat, media, own, comments } = SNAP;
    const row = { ...extra, cms: SNAP.cms, tabii: SNAP.tabii === 'On tabii', season: Number(m.season) || '', ep: Number(m.ep) || '', type: m.ctype || (D.type === 'video' ? 'Single Video' : undefined), name: m.title.trim(), img: (media['m:0'] || {}).url || '', d: { m, langs, cb, cbStat, media, own, comments } };
    itemRow((x, S) => {
      if (S.m.mainTrailer && S.m.mainTrailer === x.name) S.m.mainTrailer = row.name;
      Object.assign(x, clone(row));
      if (IT.key === 'episodes') S.episodes.sort((a, b) => a.season - b.season || a.ep - b.ep);
    });
  }
  function itemSave(silent) {
    const bad = sections().find(secErr);
    if (bad) { ui.titleError = true; ui.tab = 'master'; ui.section = bad.id; render(); $('.ds-drawer [aria-invalid="true"]')?.focus(); toast('Check the marked fields.', 'error'); return false; }
    const first = !D.saved;
    if (first) {
      D.saved = true; IT.id = IT.fresh = `new${Date.now()}`;
      const nu = { id: IT.id, cid: `PG${{ episode: 'QW', trailer: 'TR', video: 'MV' }[D.type]}3750${Math.floor(3000 + Math.random() * 6999)}`, langs: 0, countries: 0, queues: 0, lists: 0 };
      within(false, () => [D, SNAP].forEach((S) => S[IT.key].push(clone(nu))));
    }
    ui.pmDirty.forEach((c) => { D.own[c] = D.pm[c]; });
    ui.dirty = false; ui.titleError = false; ui.pmDirty.clear(); ui.cbSel.clear();
    SNAP = clone(D); itemSync({ upd: UPD(-1), by: ME });
    render(); if (!silent) toast(first ? `${type().label} saved as Draft. The other tabs are now open.` : 'Changes saved.');
    return true;
  }
  // Paneli kapatır. Kaydedilmemiş değişiklik varsa önce sorulur; yeni oluşturulan satırın olduğu sayfa açılır.
  const closeItem = () => within(false, () => {
    const { key, id, fresh } = IT; IT = null;
    if (fresh && D[key].some((x) => x.id === fresh)) { const T = ui.tables[key]; T.q = ''; T.season = 'All seasons'; T.page = Math.ceil((D[key].findIndex((x) => x.id === fresh) + 1) / T.per); }
    render(); ($(`[data-act="edititem"][data-row="${id}"]`) || $('[data-act="add"]'))?.focus({ preventScroll: true });
  });
  function leaveItem() {
    if (!hasChanges()) { closeItem(); return; }
    if (D.saved) confirmBox('Leave without saving?', `Your unsaved changes to this ${noun()} are discarded.`, 'Leave', closeItem, true);
    else confirmBox(`Discard this ${noun()}?`, 'Nothing has been saved yet. Everything you entered will be removed.', 'Discard', closeItem, true);
  }

  // Video dosyası MAM'den seçilir (mevcut CMS: Insert From MAM). Dosyalar örnektir.
  const MAM = { q: '' };
  const mamCaps = (t) => t.toLocaleUpperCase('tr').replace(/[ÇĞİÖŞÜ]/g, (c) => ({ Ç: 'C', Ğ: 'G', İ: 'I', Ö: 'O', Ş: 'S', Ü: 'U' })[c]);
  const mamVideo = (show, s, e, kind) => ({ id: `${s}-${e || 0}-${kind || ''}`, title: `${mamCaps((show.m.title || '').trim())}${e ? ` S${pad(s)}E${pad(e)}` : kind ? ` ${mamCaps(kind)}` : ''}`, s: s || '', e: e || '', v: 1 });
  const mamRows = () => {
    const show = within(false, () => D); const s = Number(D.m.season) || 1; const e = Number(D.m.ep) || 1;
    const own = D.type === 'episode' ? [0, 1, 2, 3].map((n) => mamVideo(show, s, e + n)) : D.type === 'trailer' ? ['Trailer', 'Clip Up'].map((k) => mamVideo(show, 1, 0, k)) : [mamVideo(show, 1, 0)];
    return [...own, ...['Deniz Feneri', 'Kuzey Işıkları', 'Uzak Yol'].flatMap((t, i) => [1, 2].map((n) => ({ ...mamVideo({ m: { title: t } }, 1, n), id: `o${i}-${n}` })))];
  };
  const mamThumb = (v) => `<span class="ds-mam-img">${R('image', { Ratio: '16:9', src: `https://picsum.photos/seed/mam-${encodeURIComponent(v.title)}/480/270` })}</span>`;
  const mamField = () => {
    const v = D.m.video; const code = v && itemCode({ season: v.s, ep: v.e });
    const body = v ? `<div class="ds-mam" data-full>${mamThumb(v)}<div class="ds-mam-row"><span class="ds-qs-text"><b title="${E(v.title)}">${E(v.title)}</b><span>${code ? `${code} · ` : ''}Version ${v.v}</span></span>${RO() ? '' : btn('Replace', 'Secondary', 'Small', 'data-act="mamopen"') + iconBtn('Trash', 'Remove video', 'data-act="mamclear"')}</div></div>`
      : `<div class="ds-mam">${TDS.icon('FilmStrip', 24)}${btn('Insert from MAM', 'Secondary', 'Small', 'data-act="mamopen"', { State: RO() ? 'Disabled' : 'Live' })}</div>`;
    return `<div class="ds-field">${R('label', { Label: 'Video', fill: true })}${body}</div>`;
  };
  const mamList = () => {
    const q = mamCaps(MAM.q.trim()); const rows = mamRows().filter((x) => x.title.includes(q)); const cur = (D.m.video || {}).title;
    if (!rows.length) return '<div class="ds-empty"><b>No results</b>Try another search.</div>';
    const heads = ['TITLE', 'SEASON', 'EPISODE', 'VERSION', '']; const cell = (Value) => R('table-cell', { Type: 'Slot', slot: `<span class="tds-table-cell-value">${E(String(Value))}</span>` });
    return `<div class="ds-table" role="grid" aria-label="MAM videos"><div class="ds-tr" role="row">${heads.map((Label) => R('table-header-cell', { Label, Sortable: false, Divider: false })).join('')}</div>`
      + rows.map((x) => `<div class="ds-tr" role="row">${cell(x.title)}${cell(x.s || '—')}${cell(x.e || '—')}${cell(x.v)}${R('table-cell', { Type: 'Slot', slot: btn(x.title === cur ? 'Selected' : 'Select', 'Secondary', 'XSmall', `data-act="mampick" data-id="${E(x.id)}" aria-label="Select ${E(x.title)}"`, { State: x.title === cur ? 'Disabled' : 'Live' }) })}</div>`).join('') + '</div>';
  };
  function mamOpen() {
    MAM.q = ''; const t = document.createElement('div');
    t.innerHTML = `<div class="ds-modal" data-mammodal><div class="ds-pub-box ds-mam-box" role="dialog" aria-modal="true" aria-labelledby="ds-mam-title"><div class="ds-pub-head"><h2 id="ds-mam-title">Insert from MAM</h2>${iconBtn('X', 'Close', 'data-act="mamclose"')}</div>`
      + `<div class="ds-pub-top">${R('input', { Size: 'Small', 'Leading Icon': true, 'Leading Icon Swap': 'MagnifyingGlass', placeholder: 'Search title', value: '', width: '100%', label: 'Search title', attrs: 'data-mamq' })}</div><div class="ds-pub-body ds-lib" data-mamlist>${mamList()}</div></div></div>`;
    document.body.appendChild(t.firstElementChild); $('[data-mamq]').focus();
  }
  const mamClose = () => { $('[data-mammodal]')?.remove(); $('[data-act="mamopen"]')?.focus(); };

  // ---------- Schedule ----------
  // İlk giriş (hiçbir ülkede tarih yok): sadece bütün ülkelere tarih verilen kart. Apply'dan sonra sadece Countries tablosu;
  // tablodan seçilen ülkelere Apply bir pencerede tarih sorar, Remove dates tarihlerini siler.
  const pmSetup = () => !COUNTRIES.some((c) => D.pm[c.code]);
  // Tarih verilmiş her ülke Scheduled (tarih geçmişte ya da ilerde olsa da). Tarihi olmayan ülke Unscheduled.
  const timing = (code) => {
    const w = D.pm[code];
    if (!w || !w.s) return ['Unscheduled', 'Neutral', 'unsch'];
    return ['Scheduled', 'Info', 'sch'];
  };
  const pmFillForm = () => {
    const S = COUNTRIES.filter((c) => ui.pmSel.has(c.code)).map((c) => D.pm[c.code] || {});
    const one = (k) => { const v = [...new Set(S.map((w) => w[k] || ''))]; return v.length === 1 ? v[0] : null; };
    const s = one('s'), e = one('e');
    ui.pmForm = { s: s || '', e: e || '', same: true, a: s || '', mixS: S.length > 1 && s === null, mixE: S.length > 1 && e === null };
  };
  const dateText = (v) => (v ? fmt(v).replace(' ', ' · ') : '');
  // Tarih alanı: tıklayınca tasarım sisteminin Calendar komponenti (Date & Time) açılır.
  const dtInput = (key, value, disabled, label, mixed) => R('input', { 'Leading Icon': true, 'Leading Icon Swap': 'CalendarBlank', value: dateText(value), placeholder: mixed ? 'Mixed' : 'Select date and time', width: '100%', label, State: disabled || RO() ? 'Disabled' : 'Live', attrs: `data-pmdate="${key}" readonly` });
  const pmCard = () => {
    const S = COUNTRIES.filter((c) => ui.pmSel.has(c.code)); const n = S.length; const F = ui.pmForm;
    const title = n === COUNTRIES.length ? 'Dates for all countries' : `Dates for ${n} countr${n === 1 ? 'y' : 'ies'}`;
    const sub = n === COUNTRIES.length ? 'Every country gets these dates. You can change single countries in the list afterwards.' : S.slice(0, 4).map((c) => c.name).join(', ') + (n > 4 ? ` +${n - 4}` : '');
    const check = (k, label) => `<div class="ds-check" data-pmcheck="${k}">${R('checkbox', { Checked: F[k] ? 'True' : 'False', label, static: true })}<span>${E(label)}</span></div>`;
    const mix = (on) => (on ? R('field-message', { Tone: 'Warning', Text: "Mixed · leave empty to keep each country's date", fill: true }) : '');
    const can = !RO() && (F.s || F.mixS) && (F.e || F.mixE); // bitiş tarihi zorunlu
    const body = `<div class="ds-dates">`
      + `<div class="ds-field">${R('label', { Label: 'Available from', Required: true, fill: true })}${dtInput('s', F.s, false, 'Available from', F.mixS)}${mix(F.mixS && !F.s)}</div>`
      + `<div class="ds-field">${R('label', { Label: 'Available until', Required: true, fill: true })}${dtInput('e', F.e, false, 'Available until', F.mixE)}${mix(F.mixE && !F.e)}</div>`
      + `<div class="ds-field">${R('label', { Label: 'Premiere', fill: true })}${dtInput('a', F.same ? F.s : F.a, F.same, 'Premiere', F.same && F.mixS)}${check('same', 'Same as "Available from"')}</div>`
      + `</div><div class="ds-actions" style="margin-top:var(--spacing-4)"><span class="sp"></span>${btn('Cancel', 'Secondary', 'Small', 'data-act="pmcancel"')}${btn('Apply', 'Primary', 'Small', 'data-act="pmapply"', { State: can ? 'Live' : 'Disabled' })}</div>`;
    return card(cardHead(title, sub), body, { attrs: 'data-r="pmcard"' });
  };
  const STATUS_ORDER = { sch: 0, unsch: 1 };
  const pmSorted = (list) => {
    const { k, dir } = ui.pmSort; if (!k || dir === 'None') return list;
    const start = (c) => (D.pm[c.code] && D.pm[c.code].s) || '9999'; // tarihsizler sona
    const cmp = { country: (a, b) => a.name.localeCompare(b.name, 'en'), avail: (a, b) => start(a).localeCompare(start(b)),
      status: (a, b) => STATUS_ORDER[timing(a.code)[2]] - STATUS_ORDER[timing(b.code)[2]] || start(a).localeCompare(start(b)) }[k];
    return [...list].sort((a, b) => (dir === 'Ascending' ? cmp(a, b) : cmp(b, a)));
  };
  const pmTable = () => {
    const q = ui.pmSearch.trim().toLowerCase();
    const cnt = (k) => COUNTRIES.filter((c) => timing(c.code)[2] === k).length;
    const match = (c) => (ui.pmFilter === 'all' || timing(c.code)[2] === ui.pmFilter) && (!q || c.name.toLowerCase().includes(q));
    const filtering = ui.pmFilter !== 'all' || q;
    const n = ui.pmSel.size;
    // Sütunlar sıralanabilir (None → Ascending → Descending); sıralama her kıtanın içinde yapılır.
    const sortCell = (k, Label) => R('table-header-cell', { Label, Sortable: true, Sort: ui.pmSort.k === k ? ui.pmSort.dir : 'None' }).replace('<button', `<button data-pmsort="${k}"`);
    const head = `<div class="ds-tr" role="row">${R('table-header-cell', { Type: 'Checkbox', checked: tri(n, COUNTRIES.length) }).replace('<div class="tds-table-header-cell"', '<div data-pmall class="tds-table-header-cell"')}${sortCell('country', 'COUNTRY')}${sortCell('avail', 'AVAILABLE')}${sortCell('status', 'STATUS')}</div>`;
    let rows = '';
    for (const r of REGIONS) {
      const all = COUNTRIES.filter((c) => c.region === r); const list = pmSorted(all.filter(match));
      if (filtering && !list.length) continue;
      const open = ui.pmOpen[r] || filtering;
      const s = all.filter((c) => ui.pmSel.has(c.code)).length;
      const without = all.filter((c) => !D.pm[c.code]).length;
      rows += `<div class="ds-tr ds-region" role="row">${R('table-cell', { Type: 'Slot', slot: ck(tri(s, all.length), `data-pmreg="${r}"`, `Select ${r}`) })}<span class="ds-region-name" data-pmopen="${r}" role="button" tabindex="0" aria-expanded="${!!open}">${TDS.icon(open ? 'CaretDown' : 'CaretRight', 14)}${r}<span class="meta">· ${without ? `${all.length - without} with dates · ${without} without` : 'all with dates'}</span></span></div>`;
      if (!open) continue;
      rows += list.map((c) => {
        const w = D.pm[c.code]; const t = timing(c.code); const on = ui.pmSel.has(c.code);
        // Premiere, yayın başlangıcından farklıysa ikinci satırda görünür.
        const prem = w && w.a && w.a !== w.s ? `<small class="ds-prem">Premiere ${fmt(w.a)}</small>` : '';
        const avail = w ? `<span class="ds-avail"><span class="tds-table-cell-value">${fmt(w.s)} → ${fmt(w.e)}</span>${prem}</span>` : '<span class="tds-table-cell-value ds-muted">No dates</span>';
        return `<div class="ds-tr" role="row">`
          + R('table-cell', { Type: 'Slot', slot: ck(on ? 'True' : 'False', `data-pmsel="${c.code}"`, `Select ${c.name}`) })
          + R('table-cell', { Type: 'Slot', slot: `<span class="ds-cty">${TDS.flag(c.code, 20)}<span class="ds-cty-name">${E(c.name)}<small>UTC ${c.tz}</small></span></span>` })
          + R('table-cell', { Type: 'Slot', slot: avail })
          + R('table-cell', { Type: 'Slot', slot: status(t[0], t[1]) })
          + '</div>';
      }).join('');
    }
    const chips = [['all', `All · ${COUNTRIES.length}`], ['sch', `Scheduled · ${cnt('sch')}`], ['unsch', `Unscheduled · ${cnt('unsch')}`]];
    const toolbar = `<div class="ds-pm-tools"><div data-tabs="pmfilter">${R('tabs', { Type: 'Segmented', Motion: 'Slide', Labels: chips.map((c) => c[1]).join(', '), Selected: chips.findIndex((c) => c[0] === ui.pmFilter) + 1, label: 'Filter by status' })}</div><span class="sp"></span>`
      + `<div class="ds-pm-search">${R('input', { Size: 'Small', 'Leading Icon': true, 'Leading Icon Swap': 'MagnifyingGlass', placeholder: 'Search country', value: ui.pmSearch, width: '100%', label: 'Search country', attrs: 'data-pmsearch' })}</div></div>`;
    // Seçim yokken iki düğme de pasif.
    const lock = { State: n && !RO() ? 'Live' : 'Disabled' };
    const actions = btn('Clear dates', 'Ghost', 'Small', 'data-act="pmclear"', lock) + btn('Date Selection', 'Secondary', 'Small', 'data-act="pmopen"', { ...lock, 'Icon Left': true, iconLeft: 'CalendarBlank' });
    const dd = ui.pmDirty.size;
    const foot = `<div class="ds-card-foot">${dd ? `<span class="ds-dirty"></span>${dd} countr${dd === 1 ? 'y has' : 'ies have'} unsaved changes · press Save to keep them` : `Scheduled in ${cnt('sch')} · unscheduled in ${cnt('unsch')}`}</div>`;
    const sub = n ? `${n} countr${n === 1 ? 'y' : 'ies'} selected` : 'Select countries to set or clear their dates.';
    return `<div class="ds-pm">${card(cardHeadA('Countries', sub, actions, toolbar), `<div class="ds-tablewrap"><div class="ds-table" role="grid" aria-label="Countries">${head}${rows || '<div class="ds-empty">No countries match.</div>'}</div></div>`, { flush: true, foot })}</div>`;
  };
  const publish = () => {
    return `<div class="ds-stack">${pmTable()}</div>${ui.pmModal ? `<div class="ds-modal" data-pmmodal><div class="ds-pm-box" role="dialog" aria-modal="true" aria-label="Dates">${pmCard()}</div></div>` : ''}`;
  };
  const redrawPmCard = () => { const el = $('[data-r="pmcard"]'); if (!el) return; const t = document.createElement('div'); t.innerHTML = pmCard(); el.replaceWith(t.firstElementChild); };
  function closeCal() { const p = $('.ds-cal-pop'); if (p) { p.remove(); document.querySelector('[data-pmdate][aria-expanded]')?.removeAttribute('aria-expanded'); } }
  function openCal(trigger) {
    closeCal();
    const key = trigger.dataset.pmdate; const F = ui.pmForm;
    const v = key === 'broadcast' ? D.m.broadcast || nowLocal() : (key === 'a' ? F.a : F[key]) || F.s || nowLocal();
    const pop = document.createElement('div'); pop.className = 'ds-cal-pop'; pop.dataset.key = key;
    pop.innerHTML = R('calendar', { Type: 'Date & Time', Selection: 'Single', start: v.slice(0, 10), view: v.slice(0, 7), Time: `${v.slice(11, 13)} : ${v.slice(14, 16)}`, Zone: 'Local' });
    const box = trigger.closest('.tds-input');
    // Pencere (fixed) içindeyse takvim de ekrana sabitlenir; sayfa kaysa da alanın altında kalır.
    const inModal = !!box.closest('.ds-modal, .ds-drawer');
    const pos = TDS.place(box, pop, (r) => ({ top: r.bottom + 4, left: r.left }));
    if (inModal) { const b = box.getBoundingClientRect(); pop.style.position = 'fixed'; pop.style.top = `${b.bottom + 4}px`; pop.style.left = `${b.left}px`; }
    else { pop.style.top = `${pos.top}px`; pop.style.left = `${pos.left}px`; }
    trigger.setAttribute('aria-expanded', 'true');
    pop.querySelector('.tds-day[tabindex="0"]')?.focus({ preventScroll: true });
  }
  function pickDate(pop) { within(true, () => pickDateNow(pop)); }
  function pickDateNow(pop) {
    const cal = pop.querySelector('.tds-calendar'); const p = TDS.read(cal);
    const tm = /(\d{1,2})\s*:\s*(\d{2})/.exec(cal.querySelector('.tds-calendar-time input')?.value || '') || [0, '00', '00'];
    const hh = String(Math.min(23, Number(tm[1]))).padStart(2, '0'); const mm = String(Math.min(59, Number(tm[2]))).padStart(2, '0');
    if (!p.start) { toast('Pick a day first.', 'error'); return; }
    const key = pop.dataset.key; const val = `${p.start}T${hh}:${mm}`;
    if (key === 'broadcast') { if (D.m.broadcast !== val) { D.m.broadcast = val; touch(); } render(); return; }
    ui.pmForm[key] = val; if (key === 's') ui.pmForm.mixS = false; if (key === 'e') ui.pmForm.mixE = false;
    if (key === 's' && ui.pmForm.same) ui.pmForm.a = val;
    closeCal(); redrawPmCard();
  }

  // ---------- Show Dashboard (açılış ekranı) ----------
  // Figma: Playground → "Show Dashboard" ve "Shows · Columns · My view (editing)". Satırlar Figma'daki örnek veri; 958'e tekrarlanır.
  const LIB_BASE = [
    ['MOVIE', "Temel: Sümela'nın Şifresi Yeniden", 'PGLCFL535796', 'Draft', false, '23 June 2026', 'Ayşe Çavdar', [3, 2, 3, 1]],
    ['SERIES', 'Dünya Kupasında Efsaneler', 'PGLCKD537887', 'Published', true, '23 June 2026', 'Merve Ceylan'],
    ['MOVIES', 'Çöl Kütüphaneleri', 'PGLCFL540108', 'Unpublished', false, '22 June 2026', 'Mücahit Püren'],
    ['MOVIES', 'Sertaç Abi Gezen Bilir', 'PGLCFL540358', 'Error', false, '22 June 2026', 'Ali Burak Yılmaz'],
    ['SERIES', "Tunus'ta Bir Divan", 'PGLCFL589810', 'Published', true, '21 June 2026', 'Muzaffer Yüceli'],
    ['MOVIE', 'Sight Extended', 'PGLCFL535796', 'Published', true, '21 June 2026', 'Selin Dizgin'],
    ['LIVE EVENT', 'Maria', 'PGLCFL511412', 'Published', true, '21 June 2026', 'Saadet Şerefli'],
    ['LIVE EVENT', 'Dünya Kupasında Efsaneler', 'PGLCFL589810', 'Unpublished', false, '20 June 2026', 'Mustafa Budak'],
    ['MOVIE', "Temel: Sümela'nın Şifresi Yeniden", 'PGLCFL535796', 'Draft', false, '23 June 2026', 'Ayşe Çavdar'],
    ['MOVIES', 'Çöl Kütüphaneleri', 'PGLCFL540108', 'Error', false, '22 June 2026', 'Ali Burak Yılmaz'],
  ];
  const LIB = { shows: Array.from({ length: 958 }, (_, i) => {
    const b = i % LIB_BASE.length; const [type, name, cid, cms, tabii, upd, by, pub] = LIB_BASE[b];
    return { id: `s${i}`, type, name, cid: i < LIB_BASE.length ? cid : `${cid.slice(0, 6)}${String(510000 + i * 37).slice(-6)}`, cms, tabii, upd, by, pub: pub || [5, 5, 3, 1], img: `https://picsum.photos/seed/show-${b}/170/96` };
  }) };
  const rowsOf = (k) => (k === 'shows' ? LIB : D); // satır menüsü ve toplu işlemler hem Show listesinde hem bölümlerde çalışır
  // Sütunlar. Show ve Actions kilitli (hep görünür, yeri sabit). Show'un en küçük genişliği var, boşluğu o alır;
  // diğerleri içerikleri kadar. Sığmazsa tablo yatayda kayar.
  const LIB_COLS = [
    { k: 'show', label: 'Show', head: 'SHOW', lock: true, w: 'minmax(296px, 1fr)',
      cell: (x, on) => R('table-cell', { Type: 'Two Line', Interactive: 'Link', Overline: x.type, Value: x.name, 'Show Image': true, image: x.img, selected: on }).replace('<div class="tds-table-cell"', `<div data-openshow="${x.id}" class="tds-table-cell"`) },
    { k: 'cid', label: 'PG Code', head: 'PG CODE',
      cell: (x, on) => R('table-cell', { Type: 'Slot', selected: on, slot: `<span class="tds-table-cell-value ds-cid">${x.cid}</span><span data-tds-tooltip="Copy">${iconBtn('Copy', `Copy ${x.cid}`, `data-copy="${x.cid}"`, 'Ghost', 'XSmall')}</span>` }) },
    { k: 'pub', label: 'Published In', head: 'PUBLISHED IN',
      cell: (x, on) => R('table-cell', { Type: 'Slot', Interactive: 'True', selected: on, slot: PUBIN.map((pi, k) => `<span data-tds-tooltip="${pi.tip}" style="display:inline-flex">${R('icon-stat', { Icon: pi.Icon, Value: String(x.pub[k]) })}</span>`).join('') }) },
    { k: 'cms', label: 'CMS', head: 'CMS', cell: (x, on) => R('table-cell', { Type: 'Slot', selected: on, slot: status(x.cms, CMS_TONE[x.cms], { 'Show dot': false, 'Show icon': true, Leading: 'Stack' }) }) },
    { k: 'tabii', label: 'Tabii', head: 'TABII', cell: (x, on) => R('table-cell', { Type: 'Slot', selected: on, slot: status(x.tabii ? 'On tabii' : 'Not on tabii', x.tabii ? 'Success' : 'Neutral', { 'Show dot': false, 'Show icon': true, Leading: 'TabiiIcon' }) }) },
    { k: 'upd', label: 'Last Updated', head: 'LAST UPDATED', cell: (x, on) => R('table-cell', { Type: 'Two Line', Overline: x.upd, Value: x.by, selected: on }) },
    { k: 'act', label: 'Actions', head: 'ACTIONS', lock: true,
      cell: (x, on) => R('table-cell', { Type: 'Slot', selected: on, slot: btn('Actions', 'Secondary', 'XSmall', `data-table="shows" data-row="${x.id}"`, { 'Icon Right': true, iconRight: 'CaretDown', menu: 'ds-row', align: 'end' }) }) },
  ];
  const NO_IMG = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; // saydam: görselsiz satırda gri kutu (page.css)
  const itemImg = (x) => `https://picsum.photos/seed/kis-${x.id}/170/96`;
  // Episodes ve Trailers: aynı sütunlar; ilk sütun bölüm / fragman (Link, en az 296 px), Actions salt okunurda kilitli.
  const itemCols = (key) => [
    { k: 'item', label: itemName(key)[0].toUpperCase() + itemName(key).slice(1), head: itemName(key).toUpperCase(), lock: true, w: 'minmax(296px, 1fr)',
      cell: (x, on) => R('table-cell', { Type: 'Two Line', Interactive: 'Link', Overline: D.type === 'movie' ? x.type : key === 'episodes' ? itemCode(x) : [x.season && `S${pad(x.season)}`, x.type].filter(Boolean).join(' · '), Value: x.name, 'Show Image': true, image: x.d ? x.img || NO_IMG : itemImg(x), selected: on }).replace('<a class', `<a data-act="edititem" data-table="${key}" data-row="${x.id}" class`) },
    ...LIB_COLS.slice(1, -1).map((c) => (c.k === 'pub' ? { ...c, cell: (x, on) => c.cell({ ...x, pub: [x.queues, x.lists, x.countries, x.langs] }, on) } : c)),
    { ...LIB_COLS[LIB_COLS.length - 1], cell: (x, on) => R('table-cell', { Type: 'Slot', selected: on, slot: btn('Actions', 'Secondary', 'XSmall', `data-table="${key}" data-row="${x.id}"`, { 'Icon Right': true, iconRight: 'CaretDown', menu: 'ds-row', align: 'end', State: RO() ? 'Disabled' : 'Live' }) }) },
  ];
  const colSet = (t) => (t === 'shows' ? LIB_COLS : itemCols(t)); // ilk sütunun adı Show'un türüne göre değişir
  const colBy = (t) => Object.fromEntries(colSet(t).map((c) => [c.k, c]));
  const colMid = (t) => colSet(t).filter((c) => !c.lock).map((c) => c.k);
  // Görünümler: Default sabittir. My view'da sütunlar açılıp kapanır ve sürüklenerek sıralanır; değişiklik hemen uygulanır.
  const colKeys = (t) => { const C = colSet(t); return [C[0].k, ...(ui.colsBy[t].view === 'default' ? colMid(t) : ui.colsBy[t].order), C[C.length - 1].k]; };
  const colShown = (t, k) => ui.colsBy[t].view === 'default' || !ui.colsBy[t].hidden.has(k);
  const colsBtn = (t) => btn('Columns', 'Secondary', 'Small', `data-colbtn data-table="${t}"`, { 'Icon Left': true, iconLeft: 'Columns', 'Icon Right': true, iconRight: 'CaretDown', menu: 'ds-cols', align: 'end' });
  // Tablo tek grid: ilk sütunun en küçük genişliği var ve boşluğu o alır, diğerleri içerikleri kadar; sığmazsa yatay kayar.
  const gridRows = (t, rows) => {
    const T = ui.tables[t]; const cols = colKeys(t).filter((k) => colShown(t, k)).map((k) => colBy(t)[k]);
    const allSel = rows.length && rows.every((x) => T.sel.has(x.id)); const someSel = rows.some((x) => T.sel.has(x.id));
    const head = `<div class="ds-tr" role="row">${R('table-header-cell', { Type: 'Checkbox', checked: allSel ? 'True' : someSel ? 'Indeterminate' : 'False' }).replace('<div class="tds-table-header-cell"', `<div data-tall="${t}" class="tds-table-header-cell"`)}`
      + cols.map((c, i) => R('table-header-cell', { Label: c.head, Sortable: false, Divider: i < cols.length - 1 })).join('') + '</div>';
    const body = rows.map((x) => { const on = T.sel.has(x.id); return `<div class="ds-tr" role="row">${R('table-cell', { Type: 'Checkbox', selected: on }).replace('<div class="tds-table-cell"', `<div data-trow="${t}:${x.id}" class="tds-table-cell"`)}${cols.map((c) => c.cell(x, on)).join('')}</div>`; }).join('');
    return { head, body, cols };
  };
  const gridTable = (t, label, head, body) => `<div class="ds-table" role="grid" aria-label="${label}" style="grid-template-columns:48px ${gridRows(t, []).cols.map((c) => c.w || 'max-content').join(' ')}">${head}${body}</div>`;
  TDS.defineMenu('ds-cols', (trig) => {
    const t = trig.dataset.table; const v = ui.colsBy[t]; const keys = colKeys(t); const def = v.view === 'default'; const BY = colBy(t);
    const lock = `<span class="ds-lock-ic">${TDS.icon('Lock', 16)}</span>`;
    const radio = (on, label) => R('radio', { Selected: on ? 'True' : 'False', label });
    return { label: 'Columns', Width: 300, Items: [
      { group: 'Views' },
      { Label: 'Default', leading: radio(def, 'Default'), value: 'view:default' },
      { Label: 'My view', leading: radio(!def, 'My view'), value: 'view:mine' },
      { separator: true },
      { group: `Columns · ${keys.filter((k) => colShown(t, k)).length} of ${keys.length} shown` },
      ...keys.map((k) => {
        const c = BY[k];
        // Default'ta hepsi kilitli; My view'da sadece sabit sütunlar (ilk sütun ve Actions) kilitli kalır.
        const grip = c.lock || def ? lock : `<span class="ds-col-grip" data-colgrip="${k}" aria-hidden="true">${TDS.icon('DotsSixVertical', 16)}</span>`;
        return { Label: c.label, value: `col:${k}`, State: def && !c.lock ? 'Disabled' : 'Live', leading: `<span class="ds-col-lead">${grip}${R('checkbox', { Checked: colShown(t, k) ? 'True' : 'False', State: c.lock || def ? 'Disabled' : 'Live', label: c.label, static: true })}</span>` };
      }),
      { separator: true },
      { Label: 'Reset to default', Icon: 'ArrowCounterClockwise', value: 'reset', State: def ? 'Disabled' : 'Live' },
    ] };
  });
  // Menü bir seçimde kapanmaz: ekran ve menü yeniden çizilir, odak aynı satırda kalır.
  function redrawCols(t, focus) {
    render();
    const pop = $('.tds-popover'); const trig = $(`[data-tds-menu="ds-cols"][data-table="${t}"]`); if (!pop || !trig) return;
    pop._trigger = trig; trig.setAttribute('aria-expanded', 'true');
    pop.innerHTML = TDS.render('menu', TDS.menus['ds-cols'](trig));
    pop.querySelector(`[data-value="${focus}"]`)?.focus({ preventScroll: true });
  }
  function colAction(t, v) {
    const C = ui.colsBy[t];
    if (v === 'view:default' || v === 'view:mine') C.view = v.slice(5);
    else if (v === 'reset') { C.order = colMid(t); C.hidden.clear(); toast('My view is back to the default columns.'); }
    else if (v.startsWith('col:')) { const k = v.slice(4); if (colBy(t)[k].lock || C.view === 'default') return; C.hidden.has(k) ? C.hidden.delete(k) : C.hidden.add(k); }
    redrawCols(t, v);
  }
  const moveCol = (t, k, to) => { const C = ui.colsBy[t]; const o = C.order.filter((x) => x !== k); o.splice(Math.max(0, Math.min(to, o.length)), 0, k); C.order = o; };
  // Create New: önce tür seçilir (mevcut CMS'teki tip penceresinin yerine). Demo panelindeki "Start a new show" da aynı menüyü açar.
  TDS.defineMenu('ds-create', () => ({ label: 'Show type', Width: 180, Items: Object.entries(TYPES).map(([value, t]) => ({ Label: t.label, Icon: t.icon, value })) }));
  const dashboard = () => {
    const T = ui.tables.shows; const q = T.q.trim().toLowerCase();
    const list = LIB.shows.filter((x) => !q || x.name.toLowerCase().includes(q) || x.cid.toLowerCase().includes(q) || x.by.toLowerCase().includes(q));
    const pages = Math.max(1, Math.ceil(list.length / T.per)); if (T.page > pages) T.page = pages;
    const rows = list.slice((T.page - 1) * T.per, T.page * T.per);
    const selN = list.filter((x) => T.sel.has(x.id)).length;
    const { head, body } = gridRows('shows', rows);
    const toolbar = R('input', { Size: 'Small', 'Leading Icon': true, 'Leading Icon Swap': 'MagnifyingGlass', placeholder: 'Search title, content ID or person...', value: T.q, width: '100%', label: 'Search', attrs: 'data-tsearch="shows"' })
      + btn('Filters', 'Secondary', 'Small', 'data-act="filters"', { 'Icon Left': true, iconLeft: 'Funnel', 'Show Count': true, Count: '5' })
      + btn('Sort', 'Secondary', 'Small', 'data-act="sort"', { 'Icon Left': true, iconLeft: 'SortAscending' })
      + colsBtn('shows')
      + btn('Bulk Actions', 'Secondary', 'Small', 'data-table="shows"', { 'Icon Right': true, iconRight: 'CaretDown', menu: 'ds-bulk', align: 'end', State: selN ? 'Live' : 'Disabled' });
    const pub = LIB.shows.filter((x) => x.cms === 'Published').length;
    const ph = `<div class="ds-ph"><div class="ds-ph-text"><h1 class="ds-ph-title">Shows</h1><span class="ds-ph-desc">${LIB.shows.length} titles • ${pub} published • 23 scheduled this week</span></div>`
      + `<div class="ds-ph-actions">${btn('Create New', 'Primary', 'Medium', '', { 'Icon Left': true, iconLeft: 'Plus', 'Icon Right': true, iconRight: 'CaretDown', menu: 'ds-create', align: 'end' })}</div></div>`;
    const foot = `<div class="tds-card-footer">${R('pagination', { 'Total Items': String(list.length), Page: T.page, 'Per Page': String(T.per) })}</div>`;
    // Sayfalama tablonun kayan alanında: tablonun genişliğine göre ortalanır, dar ekranda tabloyla birlikte kayar.
    const table = `<div class="ds-tablewrap"><div class="ds-lib-scroll">${gridTable('shows', 'Show library', head, body)}${body ? '' : '<div class="ds-empty"><b>No results</b>Try another search.</div>'}${foot}</div></div>`;
    return `${ph}<div class="ds-lib" data-table-root="shows">${card(cardHeadV('Show library', null, `<div class="ds-slot-row">${toolbar}</div>`), table, { flush: true })}</div>`;
  };
  // Ekranlar arası geçiş. Kaydedilmemiş değişiklik varsa önce sorulur.
  const go = (screen) => { if (screen !== 'show' && ui.commentsOpen) closeComments(); ui.screen = screen; render(); window.scrollTo(0, 0); };
  function goDash() {
    if (ui.screen === 'dashboard') return;
    if (!hasChanges()) { go('dashboard'); return; }
    confirmBox('Leave without saving?', 'Your unsaved changes to this show are discarded.', 'Leave', () => { D = clone(SNAP); ui.dirty = false; ui.pmDirty.clear(); go('dashboard'); }, true);
  }
  function openShow(id) { if (loadShow(id)) go('show'); }
  // Show'un verisini yükler. Listeden Manage publication ile değişen dil ve ülke durumları x.pubs'ta saklanır, tekrar açınca durur.
  function loadShow(id) {
    const x = LIB.shows.find((s) => s.id === id); if (!x) return false;
    D = sample(/MOVIE/.test(x.type) ? 'movie' : /LIVE/.test(x.type) ? 'live' : 'series', x.name);
    if (x.pubs) { Object.entries(x.pubs.langs).forEach(([c, st]) => { D.langs[c].status = st; }); D.cbStat = clone(x.pubs.cb); }
    D.cms = x.cms === 'Error' ? 'Draft' : x.cms; D.tabii = x.tabii ? 'On tabii' : 'Not on tabii';
    SNAP = clone(D); resetUi(); ui.savedAt = Date.now() - 2 * 6e4; return true;
  }

  // ---------- Manage publication: Publishing penceresi ----------
  // Figma: Playground → "Manage publishing · 1–6". Show'un, dillerin (Localization) ve ülkelerdeki dillerin (Country Overrides) durumu
  // değiştirilir; değişiklikler Apply'a basılana kadar bekler. Değişen satırda eski durumun üstü çizilir → yeni durum.
  // Durum menüsünde güncel durumun yanında tik var (Menu Item → Check).
  const PUB_ST = ['Draft', 'Published', 'Unpublished'];
  const PUB = { row: null, open: false, tab: 'loc', ch: {}, cbOpen: {} }; // ch: { show: 'Published', 'l:EN': …, 'c:DE:EN': … }
  const pubCur = (k) => { const [sc, a, b] = k.split(':'); return sc === 'show' ? (D.cms === 'Error' ? 'Draft' : D.cms) : sc === 'l' ? D.langs[a].status : ((D.cbStat[a] || {})[b] || 'Draft'); };
  // Listede sadece içine veri girilmiş diller ve ülkeler durur; ülkenin içinde de sadece veri girilmiş Master / diller.
  const CB_MODES = [['Master', 'Master'], ...CB_LANGS];
  const hasMedia = (pre) => MEDIA.some((_, i) => D.media[pre + i]);
  const pubLangs = () => CB_LANGS.filter(([c]) => langCount(c) || hasMedia(`l:${c}:`) || D.langs[c].status !== 'Draft');
  const pubModes = (code) => CB_MODES.filter(([k]) => Object.values((D.cb[code] || {})[k] || {}).some(filled) || hasMedia(`c:${k}:${code}:`) || pubCur(`c:${code}:${k}`) !== 'Draft');
  const pubVal = (k) => PUB.ch[k] || pubCur(k);
  TDS.defineMenu('ds-pub', (t) => within(true, () => ({ label: t.dataset.publabel, Width: 220, Items: [{ group: t.dataset.publabel },
    ...PUB_ST.map((st) => ({ Label: '', leading: R('status', { Label: st, Tone: LANG_TONE[st], Size: 'Small', 'Show dot': false }), Check: st === pubCur(t.dataset.pubkey), value: st }))] })));
  const pubChip = (k, label) => {
    const cur = pubCur(k); const v = pubVal(k); const changed = v !== cur;
    const chip = R('status', { Label: v, Tone: LANG_TONE[v], Size: 'Small', Interactive: 'True', 'Show dot': true }).replace('data-tds-menu="status"', `data-tds-menu="ds-pub" data-tds-align="end" data-pubkey="${k}" data-publabel="${E(label)}"`);
    return `<span class="ds-pub-st">${changed ? `<s class="ds-pub-old">${cur}</s>${TDS.icon('ArrowRight', 14)}` : ''}<span class="ds-pub-chip"${changed ? ' data-changed' : ''}>${chip}</span></span>`;
  };
  const pubRow = (k, name, cls = '') => `<div class="ds-pub-row ${cls}"${PUB.ch[k] ? ' data-changed' : ''}><span class="ds-pub-label">${name}</span>${pubChip(k, name.replace(/<[^>]+>/g, ''))}</div>`;
  const pubCount = (pre) => Object.keys(PUB.ch).filter((k) => k.startsWith(pre)).length;
  const pubTabLabel = (label, n) => (n ? `${label}</span>${R('badge-count', { Tone: 'Strong', Count: String(n) })}<span hidden>` : label);
  function pubHtml() {
    const img = D.media['m:0'];
    const show = `<div class="ds-pub-show"${PUB.ch.show ? ' data-changed' : ''}><span class="ds-pub-thumb">${R('image', { Ratio: '16:9', src: img ? img.url : '', alt: '' })}</span>`
      + `<span class="ds-pub-name"><small>${IN ? type().label : 'Show'}</small>${E(showTitle() || 'Untitled show')}</span>${pubChip('show', IN ? type().label : 'Show')}</div>`;
    const tabs = `<div class="ds-pub-tabs" data-tabs="pub">${R('tabs', { Type: 'Underline', Motion: 'Slide', Gap: 'Spacing/6', 'Row Padding': 'Spacing/0', Labels: 'Localization, Country Overrides', Selected: PUB.tab === 'loc' ? 1 : 2, label: 'Publishing sections' })
      .replace('<span>Localization</span>', `<span>${pubTabLabel('Localization', pubCount('l:'))}</span>`).replace('<span>Country Overrides</span>', `<span>${pubTabLabel('Country Overrides', pubCount('c:'))}</span>`)}</div>`;
    let list;
    if (PUB.tab === 'loc') list = pubLangs().map(([c, n]) => pubRow(`l:${c}`, E(n))).join('');
    else list = COUNTRIES.filter((c) => pubModes(c.code).length).sort((a, b) => a.name.localeCompare(b.name, 'en')).map((c) => {
      const open = PUB.cbOpen[c.code]; const n = pubCount(`c:${c.code}:`);
      const head = `<button type="button" class="ds-pub-row ds-pub-country" data-pubcty="${c.code}" aria-expanded="${!!open}">${TDS.icon(open ? 'CaretDown' : 'CaretRight', 14)}${TDS.flag(c.code, 20)}<span class="ds-pub-label">${E(c.name)}</span>${n ? R('badge-count', { Tone: 'Strong', Count: String(n) }) : ''}</button>`;
      return head + (open ? pubModes(c.code).map(([l, ln]) => pubRow(`c:${c.code}:${l}`, `${E(ln)}<span hidden> in ${E(c.name)}</span>`, 'ds-pub-sub')).join('') : '');
    }).join('');
    if (!list) list = `<div class="ds-empty"><b>${PUB.tab === 'loc' ? 'No languages edited yet' : 'No country overrides yet'}</b></div>`;
    const n = Object.keys(PUB.ch).length;
    return `<div class="ds-modal" data-pubmodal><div class="ds-pub-box" role="dialog" aria-modal="true" aria-labelledby="ds-pub-title">`
      + `<div class="ds-pub-head"><h2 id="ds-pub-title">Publishing</h2>${iconBtn('X', 'Close', 'data-act="pubclose"')}</div>`
      + `<div class="ds-pub-top">${show}</div>${tabs}<div class="ds-pub-body"><div class="ds-pub-list">${list}</div></div>`
      + `<div class="ds-pub-foot">${btn('Cancel', 'Secondary', 'Medium', 'data-act="pubclose"')}${btn(n ? `Apply ${n} change${n > 1 ? 's' : ''}` : 'Apply', 'Primary', 'Medium', 'data-act="pubapply"', { State: n ? 'Live' : 'Disabled' })}</div></div></div>`;
  }
  function drawPub() {
    const old = $('[data-pubmodal]'); const y = old ? old.querySelector('.ds-pub-body').scrollTop : 0;
    const ind = old && old.querySelector('[data-tabs="pub"] .tds-tabs-indicator');
    const t = document.createElement('div'); t.innerHTML = pubHtml(); const m = t.firstElementChild;
    if (old) old.replaceWith(m); else document.body.appendChild(m);
    const body = m.querySelector('.ds-pub-body'); body.scrollTop = y;
    body.addEventListener('scroll', () => TDS.closeMenu(), { passive: true }); // menü kayan listede yerinde kalmaz, kapanır
    const r = m.querySelector('[data-tabs="pub"] .tds-tabs'); const ni = r && r.querySelector('.tds-tabs-indicator'); const sel = r && r.querySelector('[aria-selected="true"]');
    if (ni && sel) { r._placed = true; ni.style.transition = 'none'; ni.style.transform = ind ? ind.style.transform : `translateX(${sel.offsetLeft}px)`; ni.style.width = ind ? ind.style.width : `${sel.offsetWidth}px`; void ni.offsetWidth; ni.style.transition = ''; ni.style.transform = `translateX(${sel.offsetLeft}px)`; ni.style.width = `${sel.offsetWidth}px`; }
  }
  const pubOpen = () => { PUB.open = true; PUB.ch = {}; PUB.tab = 'loc'; drawPub(); $('[data-pubmodal] [role="tab"][aria-selected="true"]')?.focus(); };
  const pubClose = () => { const row = PUB.row; PUB.row = null; PUB.open = false; PUB.ch = {}; TDS.closeMenu(); $('[data-pubmodal]')?.remove(); $(row ? `[data-table="shows"][data-row="${row}"]` : '[data-act="pubopen"]')?.focus(); };
  function pubApply() {
    const n = Object.keys(PUB.ch).length; if (!n) return;
    if ((ui.dirty || ui.pmDirty.size) && !save(true)) { pubClose(); return; } // önce bekleyen değişiklikler kaydedilir
    for (const [k, v] of Object.entries(PUB.ch)) {
      const [sc, a, b] = k.split(':');
      if (sc === 'show') { D.cms = v; if (v === 'Unpublished') D.tabii = 'Not on tabii'; }
      else if (sc === 'l') D.langs[a].status = v;
      else { D.cbStat[a] = D.cbStat[a] || {}; D.cbStat[a][b] = v; }
    }
    SNAP = clone(D); if (IN) itemSync();
    const x = PUB.row && LIB.shows.find((s) => s.id === PUB.row);
    if (x) { if (PUB.ch.show) { x.cms = D.cms; x.tabii = D.tabii === 'On tabii'; } x.pubs = { langs: Object.fromEntries(LANGS.map(([c]) => [c, D.langs[c].status])), cb: clone(D.cbStat) }; }
    render(); pubClose(); toast(`${n} publishing change${n > 1 ? 's' : ''} applied.`);
  }

  // ---------- Quick save: Save changes penceresi ----------
  // Save'e basınca son kayıttan beri değişenler sekme sekme listelenir. Save değişenleri Draft olarak kaydeder;
  // Save and publish changes sadece listedekileri yayınlar (show, dil ve ülke durumları birbirinden bağımsız).
  const QS = { open: {}, ch: null };
  // Boş metin, boş liste ve false "yok" sayılır; yazıp silmek değişiklik sayılmaz.
  const clean = (v) => {
    if (Array.isArray(v)) { const a = v.map(clean); return a.some((x) => x !== undefined) ? a : undefined; }
    if (v && typeof v === 'object') { const o = {}; for (const [k, x] of Object.entries(v)) { const c = clean(x); if (c !== undefined) o[k] = c; } return Object.keys(o).length ? o : undefined; }
    return v === '' || v === false || v == null ? undefined : v;
  };
  const same = (a, b) => JSON.stringify(clean(a)) === JSON.stringify(clean(b));
  const diff = (fields, a = {}, b = {}, media) => [...fields.filter((f) => !same(a[f.k], b[f.k])).map((f) => f.label), ...MEDIA.filter((_, i) => !same(D.media[media + i], SNAP.media[media + i])).map((m) => (type().item ? 'Main Image' : m[0]))];
  const diffItems = (k) => [...D[k].filter((x) => !same(x, SNAP[k].find((y) => y.id === x.id))), ...SNAP[k].filter((x) => !D[k].some((y) => y.id === x.id))].map((x) => x.name);
  const changes = () => ({
    master: diff(type().item ? [...sections().flatMap((s) => s.fields), { k: 'video', label: 'Video' }] : MFIELDS, D.m, SNAP.m, 'm:'),
    languages: CB_LANGS.map(([c, name]) => ({ c, name, what: diff(lfields(), D.langs[c].f, SNAP.langs[c].f, `l:${c}:`) })).filter((x) => x.what.length),
    country: COUNTRIES.map(({ code, name }) => ({ c: code, name, modes: CB_MODES.map(([k, label]) => ({ k, label, what: diff(k === 'Master' ? cfields().Master : cfields().Lang, (D.cb[code] || {})[k], (SNAP.cb[code] || {})[k], `c:${k}:${code}:`) })).filter((m) => m.what.length) })).filter((x) => x.modes.length),
    episodes: diffItems('episodes'), trailers: diffItems('trailers'),
    publish: COUNTRIES.filter((c) => ui.pmDirty.has(c.code)).map((c) => c.name),
  });
  const listed = (a) => (a.length > 4 ? `${a.slice(0, 3).join(', ')} +${a.length - 3}` : a.join(', '));
  const qsText = (name, what) => `<span class="ds-qs-text"><b>${E(name)}</b><span>${E(what)}</span></span>`;
  const qsList = () => tabs().map(([k, name, icon]) => {
    const v = QS.ch[k]; if (!v.length) return '';
    const kids = k === 'languages' || k === 'country'; const open = kids && QS.open[k];
    const inner = `<span class="ds-qs-icon">${TDS.icon(icon, 20)}</span>${qsText(name, kids ? listed(v.map((x) => x.name)) : k === 'master' ? v.join(', ') : listed(v))}`;
    if (!kids) return `<div class="ds-qs-row">${inner}</div>`;
    const sub = !open ? '' : v.map((x) => `<div class="ds-qs-row ds-qs-sub"><span class="ds-qs-icon">${k === 'country' ? TDS.flag(x.c, 20) : ''}</span>${qsText(x.name, x.what ? x.what.join(', ') : x.modes.map((m) => `${m.k === 'Master' ? '' : `${m.label}: `}${m.what.join(', ')}`).join(' · '))}</div>`).join('');
    return `<button type="button" class="ds-qs-row" data-qs="${k}" aria-expanded="${!!open}">${inner}${TDS.icon(open ? 'CaretUp' : 'CaretDown', 16)}</button>${sub}`;
  }).join('');
  function qsOpen() {
    if (!showTitle() || (IN && sections().some(secErr))) { save(); return; } // başlık yoksa alan hatası gösterilir
    QS.ch = changes(); QS.open = {};
    if (!Object.values(QS.ch).some((v) => v.length)) { save(); return; } // yazılıp geri alınmış: gösterecek değişiklik yok
    // Bölüm, fragman ve takvim değişikliklerinin yayın durumu yok; sadece onlar değiştiyse tek düğme kalır.
    const can = QS.ch.master.length || QS.ch.languages.length || QS.ch.country.length;
    const t = document.createElement('div');
    t.innerHTML = `<div class="ds-modal" data-qsmodal><div class="ds-pub-box ds-qs-box" role="dialog" aria-modal="true" aria-labelledby="ds-qs-title" tabindex="-1">`
      + `<div class="ds-pub-head ds-qs-head"><h2 id="ds-qs-title">Save changes</h2>${iconBtn('X', 'Close', 'data-act="qsclose"')}</div>`
      + `<div class="ds-pub-body"><div class="ds-pub-list" data-qslist>${qsList()}</div></div>`
      + `<div class="ds-pub-foot">${btn('Cancel', 'Ghost', 'Medium', 'data-act="qsclose"')}${can ? btn('Save', 'Secondary', 'Medium', 'data-act="qsdraft"') + btn('Save and publish changes', 'Primary', 'Medium', 'data-act="qspublish"') : btn('Save', 'Primary', 'Medium', 'data-act="qsdraft"')}</div></div></div>`;
    document.body.appendChild(t.firstElementChild); $('.ds-qs-box').focus();
  }
  const qsClose = () => { QS.ch = null; $('[data-qsmodal]')?.remove(); $('.ds-ph-actions [data-act="save"]')?.focus(); };
  function qsSave(publish) {
    const ch = QS.ch; const st = publish ? 'Published' : 'Draft'; qsClose();
    ch.languages.forEach((x) => { D.langs[x.c].status = st; });
    ch.country.forEach((x) => x.modes.forEach((m) => { D.cbStat[x.c] = D.cbStat[x.c] || {}; D.cbStat[x.c][m.k] = st; }));
    if (!save(publish) || !publish) return;
    if (ch.master.length) { D.cms = 'Published'; SNAP.cms = 'Published'; if (IN) itemSync(); render(); }
    toast('Changes saved and published.');
  }

  // ---------- Çizim ----------
  const VIEWS = { master, languages, country, episodes: () => tableView('episodes'), trailers: () => tableView('trailers'), publish };
  const viewNow = () => (ui.screen === 'dashboard' ? dashboard() : VIEWS[ui.tab]());
  // Demo düğmesi üst çubukta (sağ altta Netlify rozetinin altında kalıyordu); paneli düğmenin altında açılır.
  const demoBox = () => `<div class="ds-demo">${btn('Demo', 'Secondary', 'Small', 'data-act="demo"', { 'Icon Left': true, iconLeft: 'Info' })}${ui.demoOpen ? `<div class="ds-demo-panel" role="dialog" aria-label="Demo"><p>This is a demo. Nothing is stored; reloading the page starts over.</p>${btn('Load sample show', 'Secondary', 'Small', 'data-act="sample"')}${btn('Start a new show', 'Secondary', 'Small', '', { menu: 'ds-create' })}${btn('Simulate tabii approval', 'Secondary', 'Small', 'data-act="tabii"')}</div>` : ''}</div>`;
  // Sidebar bir kez çizilir; ekranın geri kalanı her değişiklikte yeniden çizilir.
  function render() { within(false, draw); }
  function draw() {
    fid = 0;
    closeCal();
    // Slide göstergesi: sadece sekme değişince eski yerinden kayar; diğer çizimlerde yerinde durur.
    const prev = {};
    document.querySelectorAll('[data-tabs]').forEach((bx) => { const ind = bx.querySelector('.tds-tabs-indicator'); if (ind) prev[bx.dataset.tabs] = { t: ind.style.transform, w: ind.style.width }; });
    Object.assign(prev, ui.indFrom || {}); ui.indFrom = null;
    if (!$('#ds-main')) { $('#app').innerHTML = `<div class="ds-app">${sidebarHtml()}<div class="ds-main" id="ds-main"></div></div>`; sbPaint(); }
    const y = window.scrollY;
    $('#ds-main').innerHTML = ui.screen === 'dashboard'
      ? `${topbar()}<div class="ds-body ds-body-one"><main class="ds-content"><div data-view class="ds-stack">${dashboard()}</div></main></div>`
      : `${topbar()}<div class="ds-body ds-body-one"><main class="ds-content ds-show"${RO() ? ' data-ro' : ''}><div class="ds-shead">${pageHeader()}${tabsHtml()}</div><div class="ds-sbody">${roBanner()}<div data-view>${viewNow()}</div></div></main></div>`;
    if (!IT) mountUploads();
    window.scrollTo(0, y);
    drawDrawer();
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
    paintTabBadges(); within(true, paintTabBadges);
    fitPanels(); requestAnimationFrame(fitPanels);
  }
  // Sol panel ekranın altına kadar uzanır, içi kayar: yükseklik paneli üstü ile ekranın altı arasındaki boşluk.
  function fitPanels() {
    // Yapışkan başlığın (Create Show + sekmeler) yüksekliği CSS'e verilir; paneller onun altında yapışır.
    // Bölüm panelinde üst çubuk yoktur, başlık en üste yapışır.
    [[$('#app'), document.documentElement, 56], [DR, DR, 0]].forEach(([root, vars, bar]) => {
      if (!root) return;
      const sh = root.querySelector('.ds-shead'); if (sh) vars.style.setProperty('--ds-shead', `${sh.offsetHeight}px`);
      const stick = bar + (sh ? sh.offsetHeight : 0) + 24;
      root.querySelectorAll('.ds-panel').forEach((p) => { const top = Math.max(stick, p.getBoundingClientRect().top); p.style.height = `${Math.max(320, window.innerHeight - top - 24)}px`; });
    });
  }
  window.addEventListener('scroll', () => { requestAnimationFrame(fitPanels); if (document.querySelector('.tds-popover')) TDS.closeMenu(); }, { passive: true });
  window.addEventListener('resize', () => requestAnimationFrame(fitPanels));
  if (document.fonts) document.fonts.ready.then(fitPanels);
  // Yazarken bütün sayfa çizilmez (odak kaybolmasın); sadece sayaç, rozet ve özet bölgeleri yenilenir.
  function refresh() { within(true, refreshNow); }
  function refreshNow() {
    const swap = (sel, html) => { const el = $(sel); if (!el) return; const t = document.createElement('div'); t.innerHTML = html; const n = t.firstElementChild; if (!n) return; if (el.style.height) n.style.height = el.style.height; if (!n.isEqualNode(el)) el.replaceWith(n); };
    swap('[data-r="ph"]', phId());
    swap('[data-r="nav"]', navHtml());
    swap('[data-r="langs"]', langList());
    const sv = $('.ds-ph-actions [data-act="save"]'); if (sv && sv.disabled === hasChanges()) sv.outerHTML = saveBtn();
    sections().forEach((s) => swap(`[data-r="head-${s.id}"]`, secHead(s)));
    const mh = $('[data-r="media-head"]'); if (mh) swap('[data-r="media-head"]', mediaHead(mh.dataset.scope));
    if (ui.tab === 'languages') swap('[data-r="lang-head"]', langHead());
    if (ui.tab === 'country') { swap('[data-r="cblist"]', cbList()); swap('[data-r="cbreset"]', cbResetBtn()); }
    paintTabBadges();
    fitPanels();
  }

  // ---------- Kaydedilmemiş değişiklikler ----------
  const hasChanges = () => ui.dirty || ui.pmDirty.size > 0;
  // Country Overrides sekmesinin yanındaki sayı: override'ı olan ülkeler (soldaki Overrides sekmesiyle aynı). Save'den sonra değişir.
  const overrideCount = () => COUNTRIES.filter((c) => cbEdited(c.code)).length;
  function paintTabBadges() {
    const r = $(`[data-tabs="${IN ? 'item' : 'main'}"] .tds-tabs`); if (!r || ui.screen !== 'show') return;
    const b = r.querySelectorAll('[role="tab"]')[tabs().findIndex(([k]) => k === 'country')]; const n = overrideCount();
    const old = b.querySelector('.tds-badge-count'); if ((old ? old.textContent : '') === (n ? String(n) : '')) return; // aynıysa dokunma: yazarken titremesin
    old?.remove();
    if (n) { b.insertAdjacentHTML('beforeend', R('badge-count', { Tone: 'Neutral', Count: String(n) })); b.querySelector('.tds-badge-count').setAttribute('aria-label', `${n} ${n > 1 ? 'countries' : 'country'} with overrides`); }
    const ind = r.querySelector(':scope > .tds-tabs-indicator'); const sel = r.querySelector('[aria-selected="true"]');
    if (ind && sel) { ind.style.transform = `translateX(${sel.offsetLeft}px)`; ind.style.width = `${sel.offsetWidth}px`; }
  }

  // ---------- Değişiklik kuralları ----------
  // Yayındaki içerik salt okunur olduğu için değişiklik sadece Draft'ta olur (Edit önce Draft'a düşürür).
  const touch = () => { ui.dirty = true; };
  function setVal(path, value) {
    const [scope, a, b] = path.split(':');
    if (scope === 'm') {
      const f = sections().flatMap((s) => s.fields).find((x) => x.k === a); const was = ui.titleError && fieldErr(f);
      D.m[a] = value;
      if (ui.titleError && was !== fieldErr(f)) { // hata düzeldi (veya değişti): alan yeniden çizilir, imleç yerinde kalır
        ui.titleError = sections().some(secErr); touch(); render();
        const el = $(`[data-f="m:${a}"]`); if (el && el.matches('input, textarea')) { el.focus({ preventScroll: true }); el.setSelectionRange(el.value.length, el.value.length); }
        return;
      }
    }
    else if (scope === 'l') { D.langs[a].f[b] = value; D.langs[a].status = 'Draft'; }
    else if (scope === 'r') { D.m[a][b][path.split(':')[3]] = value; }
    else if (scope === 'c') {
      const mode = cbModeKey();
      if (cfields().Master.some((f) => f.k === a && f.type === 'select') && value === cbDefault(a)) value = '';
      cbTargets().forEach((code) => {
        D.cb[code] = D.cb[code] || {}; D.cb[code][mode] = D.cb[code][mode] || {}; D.cb[code][mode][a] = value;
        D.cbStat[code] = D.cbStat[code] || {}; D.cbStat[code][mode] = 'Draft';
      });
    }
    touch(); if (scope === 'c' && !cbTargets().some(cbUnsaved)) cbRestore(); // elle eski haline döndüyse değişiklik sayılmaz
    refresh();
  }

  // ---------- Kaydet / iptal / yayın ----------
  function save(silent) {
    if (IN) return itemSave(silent);
    if (!showTitle()) { ui.titleError = true; ui.tab = 'master'; ui.section = 'primary'; render(); $('#sec-primary')?.scrollIntoView({ behavior: 'smooth' }); toast('Enter a title to save the show.', 'error'); return false; }
    const first = !D.saved;
    if (first) { D.saved = true; D.pg = `PG00000${Math.floor(10000 + Math.random() * 89999)}`; D.created = Date.now(); D.cms = 'Draft'; }
    ui.dirty = false; ui.savedAt = Date.now(); ui.pmDirty.clear(); ui.titleError = false;
    SNAP = clone(D);
    ui.cbSel.clear(); // kaydedince ülke seçimi sıfırlanır
    render();
    if (!silent) toast(first ? 'Show saved as Draft. The other tabs are now open.' : 'Changes saved.');
    return true;
  }
  function resetUi() { IT = null; if (ui.commentsOpen) closeComments(); ui.commentDraft = ''; ui.tab = 'master'; ui.section = 'primary'; ui.titleError = false; ui.dirty = false; ui.pmDirty.clear(); ui.pmSel = new Set(); ui.pmModal = false; pmFillForm();
    // Country Overrides: bütün kıtalar kapalı ve hiçbir ülke seçili olmadan açılır.
    ui.cbSel = new Set(); ui.cbOpen = {}; ui.pmOpen = {}; ui.cbTab = 'master'; ui.cbFilter = 'all'; ui.cbSearch = '';
    [ui.tables.episodes, ui.tables.trailers].forEach((t) => { t.sel.clear(); t.page = 1; t.q = ''; t.season = 'All seasons'; }); }

  // Üç nokta menüsündeki Delete: Show'u siler (kaydedilmemişse vazgeçer) ve listeye döner.
  function cmsAction(v) {
    if (IN) {
      if (!D.saved) { leaveItem(); return; }
      const { key, id } = IT; const label = type().label;
      confirmBox(`Delete this ${noun()}?`, `The ${noun()} and everything in it are removed.`, 'Delete', () => { within(false, () => [D, SNAP].forEach((S) => { S[key] = S[key].filter((x) => x.id !== id); })); closeItem(); toast(`${label} deleted.`); }, true);
      return;
    }
    if (v === 'delete') confirmBox(D.saved ? 'Delete this show?' : 'Discard this show?', D.saved ? 'The show and everything in it are removed.' : 'Nothing has been saved yet. Everything you entered will be removed.', D.saved ? 'Delete' : 'Discard', () => { const was = D.saved; D = blank(); SNAP = clone(D); resetUi(); ui.dirty = false; go('dashboard'); toast(was ? 'Show deleted.' : 'Show discarded.'); }, true);
  }

  // ---------- Olaylar ----------
  document.addEventListener('input', inPlace((e) => {
    const t = e.target;
    if (t.matches('[data-mamq]')) { MAM.q = t.value; $('[data-mamlist]').innerHTML = mamList(); return; }
    if (t.matches('[data-digits]')) t.value = t.value.replace(/\D/g, '').slice(0, 4);
    if (t.matches('[data-time]') && t.selectionStart === t.value.length && !/^delete/.test(e.inputType || '')) t.value = t.value.replace(/\D/g, '').slice(0, 6).replace(/(\d\d)(?=\d)/g, '$1:'); // 013045 → 01:30:45
    if (t.matches('[data-comment]')) { ui.commentDraft = t.value; return; } // panel kapansa da yarım yorum kaybolmaz
    if (t.matches('[data-f]')) { setVal(t.dataset.f, t.value); return; }
    if (t.matches('[data-cbsearch]')) { ui.cbSearch = t.value; refresh(); return; }
    if (t.matches('[data-tsearch]')) { const k = t.dataset.tsearch; ui.tables[k].q = t.value; ui.tables[k].page = 1; const v = $('[data-view]'); v.innerHTML = viewNow(); const f = $(`[data-tsearch="${k}"]`); f.focus(); f.setSelectionRange(f.value.length, f.value.length); return; }
    if (t.matches('[data-pmsearch]')) { ui.pmSearch = t.value; const v = $('[data-view]'); v.innerHTML = VIEWS.publish(); const f = $('[data-pmsearch]'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); return; }
  }));
  document.addEventListener('tds-change', inPlace((e) => {
    const s = e.target.closest('[data-f]'); if (s) { setVal(s.dataset.f, e.detail.value); return; }
    if (e.target.closest('[data-cblang]')) { ui.cbLang = LANGS.find(([, n]) => n === e.detail.value)[0]; render(); }
  }));
  document.addEventListener('tds-menu-select', inPlace((e) => {
    const v = e.detail.value; const t = e.target;
    if (t.dataset && t.dataset.tdsMenu === 'ds-pub') { const k = t.dataset.pubkey; if (v === pubCur(k)) delete PUB.ch[k]; else PUB.ch[k] = v; drawPub(); return; }
    if (t.dataset && t.dataset.tdsMenu === 'ds-create') { D = blank(v); SNAP = clone(D); resetUi(); ui.demoOpen = false; go('show'); return; }
    if (t.dataset && t.dataset.tdsMenu === 'ds-more') { if (v === 'preview') toast('Preview is not set up for this content type.'); else cmsAction('delete'); return; }
    if (t.dataset && t.dataset.tdsMenu === 'ds-season') { const k = t.dataset.table; ui.tables[k].season = v; ui.tables[k].page = 1; render(); return; }
    if (t.dataset && t.dataset.tdsMenu === 'ds-row') {
      const k = t.dataset.table; const S = rowsOf(k); const it = S[k].find((x) => x.id === t.dataset.row);
      const dirty = () => { if (k !== 'shows') ui.dirty = true; };
      if (v === 'edit' && k === 'shows') openShow(it.id);
      else if (v === 'managepub') { loadShow(it.id); pubOpen(); PUB.row = it.id; }
      else if (v === 'edit') openItem(k, it.id);
      else if (v === 'publish' || v === 'unpublish') { it.cms = v === 'publish' ? 'Published' : 'Unpublished'; if (v === 'unpublish') it.tabii = false; dirty(); render(); toast(`${it.name} is now ${it.cms}.`); }
      else if (v === 'delete') confirmBox(`Delete ${it.name}?`, k === 'shows' ? 'The show is removed from the library.' : 'It is removed from this show. You can undo it with Cancel before saving.', 'Delete', () => { S[k] = S[k].filter((x) => x !== it); ui.tables[k].sel.delete(it.id); dirty(); render(); toast(`${it.name} deleted.`); }, true);
      return;
    }
    if (t.dataset && t.dataset.tdsMenu === 'ds-bulk') {
      const k = t.dataset.table; const T = ui.tables[k]; const S = rowsOf(k); const items = S[k].filter((x) => T.sel.has(x.id));
      const run = () => { if (v === 'delete') S[k] = S[k].filter((x) => !T.sel.has(x.id)); else items.forEach((x) => { x.cms = v === 'publish' ? 'Published' : 'Unpublished'; if (v === 'unpublish') x.tabii = false; }); T.sel.clear(); if (k !== 'shows') ui.dirty = true; render(); toast(`${items.length} item${items.length > 1 ? 's' : ''} ${v === 'delete' ? 'deleted' : v === 'publish' ? 'published' : 'unpublished'}.`); };
      if (v === 'delete') confirmBox(`Delete ${items.length} item${items.length > 1 ? 's' : ''}?`, 'They are removed from this show. You can undo it with Cancel before saving.', 'Delete', run, true); else run();
      return;
    }
    const pg = t.closest('.tds-pagination'); if (pg && t.closest('[data-per-page]')) { const k = t.closest('[data-table-root]').dataset.tableRoot; ui.tables[k].per = Number(v); ui.tables[k].page = 1; render(); }
  }));
  // Etiket alanları kendini yeniden çizer; değer biraz sonra okunur.
  const readTags = (wrap) => setTimeout(bind(() => { const box = wrap.querySelector('.tds-tag-input'); if (!box) return; const tags = String(TDS.read(box).Tags || '').split(',').map((s) => s.trim()).filter(Boolean); setVal(wrap.dataset.f, tags); }), 0);
  document.addEventListener('keydown', inPlace((e) => {
    const w = e.target.closest && e.target.closest('div[data-f]');
    if (w && ['Enter', ',', 'Backspace'].includes(e.key)) readTags(w);
    const row = e.target.closest && e.target.closest('[data-lang], [data-pmopen]');
    if (row && (e.key === 'Enter' || e.key === ' ') && e.target === row) { e.preventDefault(); row.click(); }
  }), true); // capture: Tag Input kendini yeniden çizmeden önce sarmalayıcı bulunur

  // Tıklamalar: komponentler kendini yeniden çizmeden önce yakalanır (capture), ekran tek yerden çizilir.
  document.addEventListener('click', inPlace((e) => {
    const t = e.target;
    // Columns menüsü: seçimde kapanmaz (core'daki menü tıklamasından önce yakalanır). Tutamaç tıklaması satırı değiştirmez.
    const colPop = t.closest('.tds-popover');
    if (colPop && colPop._trigger && colPop._trigger.dataset.tdsMenu === 'ds-cols') {
      const it = t.closest('[role="menuitem"][data-value]');
      if (t.closest('[data-colgrip]') || (it && it.getAttribute('aria-disabled') !== 'true')) e.stopPropagation();
      if (it && !t.closest('[data-colgrip]') && it.getAttribute('aria-disabled') !== 'true') colAction(colPop._trigger.dataset.table, it.dataset.value);
      return;
    }
    // Tıklanan tarih alanı önce bulunur: açık takvim kapanırken kart yeniden çizilir ve eski alan sayfadan kalkar.
    const dtKey = t.closest('.tds-input') && t.closest('.tds-input').querySelector('[data-pmdate]')?.dataset.pmdate;
    const calPop = $('.ds-cal-pop');
    if (calPop) {
      if (t.closest('[data-cal-done]') && calPop.contains(t)) { pickDate(calPop); return; }
      if (calPop.contains(t) || t.closest('.tds-popover')) return; // takvimin kendi tıklamaları (gün, ay, yıl)
      if (TDS.read(calPop.querySelector('.tds-calendar')).start) pickDate(calPop); else closeCal();
    }
    const dt = dtKey && $(`[data-pmdate="${dtKey}"]`); // yeniden çizilen karttaki aynı alan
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
      if (name === 'Shows') goDash(); else toast('Only Shows is part of this demo.');
      return;
    }
    const tab = t.closest('.tds-tabs [role="tab"]');
    if (tab && !tab.disabled) {
      const box = tab.closest('[data-tabs]'); const i = Number(tab.dataset.index);
      const ind0 = box && box.querySelector('.tds-tabs-indicator'); if (ind0) ui.indFrom = { [box.dataset.tabs]: { t: ind0.style.transform, w: ind0.style.width } };
      const setTab = (k) => { ui.tab = k; if (k === 'publish') { ui.pmModal = false; ui.pmSel = new Set(pmSetup() ? COUNTRIES.map((c) => c.code) : []); pmFillForm(); } };
      if (box && /^(main|item)$/.test(box.dataset.tabs)) { setTab(tabs()[i - 1][0]); setTimeout(render); return; }
      if (box && box.dataset.tabs === 'pub') { PUB.tab = i === 1 ? 'loc' : 'cty'; setTimeout(bind(drawPub)); return; }

      if (box && box.dataset.tabs === 'cbtab') { ui.cbTab = i === 1 ? 'master' : 'lang'; setTimeout(render); return; }
      if (box && box.dataset.tabs === 'cbfilter') { ui.cbFilter = i === 1 ? 'all' : 'edited'; setTimeout(render); return; }
      if (box && box.dataset.tabs === 'pmfilter') { ui.pmFilter = ['all', 'sch', 'unsch'][i - 1]; setTimeout(render); return; }
    }
    if (tab && tab.disabled && tab.closest('[data-tabs="item"]')) { toast(`Create the ${noun()} first. The other tabs open after that.`); return; }
    if (tab && tab.disabled && tab.closest('[data-tabs="main"]')) { toast('Save the show first. The other tabs open after the first save.'); return; }
    if (RO() && t.closest('[data-check], [data-pmcheck]')) return;
    const chk = t.closest('[data-check]');
    if (chk) { const [, k] = chk.dataset.check.split(':'); D.m[k] = !D.m[k]; TDS.setChecked(chk.querySelector('.tds-checkbox'), D.m[k]); touch(); refresh(); return; }
    const sec = t.closest('[data-sec]'); if (sec) { ui.section = sec.dataset.sec; render(); return; }
    // Satır listeleri: ekle / sil
    const radd = t.closest('[data-radd]'); if (radd && !radd.disabled) { const k = radd.dataset.radd; D.m[k].push(newRow(k)); touch(); render(); return; }
    const rdel = t.closest('[data-rdel]'); if (rdel && !rdel.disabled) { const [k, i] = rdel.dataset.rdel.split(':'); D.m[k].splice(Number(i), 1); if (!D.m[k].length) D.m[k].push(newRow(k)); touch(); render(); return; }
    const lang = t.closest('[data-lang]'); if (lang) { ui.lang = lang.dataset.lang; render(); return; }
    // Country Overrides
    const cbs = t.closest('[data-cbsel]'); if (cbs) { const c = cbs.dataset.cbsel; ui.cbSel.has(c) ? ui.cbSel.delete(c) : ui.cbSel.add(c); render(); return; }
    const cba = t.closest('[data-cball]'); if (cba) { const vis = COUNTRIES.filter(cbMatch); const on = !vis.every((c) => ui.cbSel.has(c.code)); vis.forEach((c) => (on ? ui.cbSel.add(c.code) : ui.cbSel.delete(c.code))); render(); return; }
    const cbr = t.closest('[data-cbreg]'); if (cbr) { const all = COUNTRIES.filter((c) => c.region === cbr.dataset.cbreg && cbMatch(c)); const on = !all.every((c) => ui.cbSel.has(c.code)); all.forEach((c) => (on ? ui.cbSel.add(c.code) : ui.cbSel.delete(c.code))); render(); return; }
    const cbo = t.closest('[data-cbopen]'); if (cbo) { ui.cbOpen[cbo.dataset.cbopen] = !ui.cbOpen[cbo.dataset.cbopen]; refresh(); return; }
    const cbd = t.closest('[data-cbdesel]'); if (cbd) { ui.cbSel.delete(cbd.dataset.cbdesel); render(); return; }
    // Tablolar
    const trow = t.closest('[data-trow]'); if (trow) { const [k, id] = trow.dataset.trow.split(':'); const S = ui.tables[k].sel; S.has(id) ? S.delete(id) : S.add(id); render(); return; }
    const tall = t.closest('[data-tall]'); if (tall) { const k = tall.dataset.tall; const T = ui.tables[k]; const ids = [...$(`[data-table-root="${k}"]`).querySelectorAll('[data-trow]')].map((b) => b.dataset.trow.split(':')[1]); const on = !ids.every((id) => T.sel.has(id)); ids.forEach((id) => (on ? T.sel.add(id) : T.sel.delete(id))); render(); return; }
    const osh = t.closest('[data-openshow]'); if (osh) { openShow(osh.dataset.openshow); return; }
    const copy = t.closest('[data-copy]'); if (copy) { navigator.clipboard?.writeText(copy.dataset.copy).catch(() => {}); toast(`${copy.dataset.copy} copied.`); return; }
    const pgb = t.closest('.tds-pagination [data-page]'); if (pgb && !pgb.disabled) { const k = pgb.closest('[data-table-root]').dataset.tableRoot; ui.tables[k].page = Number(pgb.dataset.page); e.stopPropagation(); render(); return; }
    // Schedule
    if (t.matches('[data-pmmodal]')) { ui.pmModal = false; render(); return; }
    if (t.matches('[data-mammodal]')) { mamClose(); return; }
    if (t.matches('[data-pubmodal]')) { pubClose(); return; }
    if (t.matches('[data-qsmodal]')) { qsClose(); return; }
    const qs = t.closest('[data-qs]'); if (qs) { const k = qs.dataset.qs; QS.open[k] = !QS.open[k]; $('[data-qslist]').innerHTML = qsList(); $(`[data-qs="${k}"]`).focus(); return; }
    const pcty = t.closest('[data-pubcty]'); if (pcty) { PUB.cbOpen[pcty.dataset.pubcty] = !PUB.cbOpen[pcty.dataset.pubcty]; drawPub(); return; }
    const psort = t.closest('[data-pmsort]'); if (psort) { const k = psort.dataset.pmsort; const nx = { None: 'Ascending', Ascending: 'Descending', Descending: 'None' }; ui.pmSort = { k, dir: nx[ui.pmSort.k === k ? ui.pmSort.dir : 'None'] }; render(); return; }
    const ps = t.closest('[data-pmsel]'); if (ps) { const c = ps.dataset.pmsel; ui.pmSel.has(c) ? ui.pmSel.delete(c) : ui.pmSel.add(c); pmFillForm(); render(); return; }
    const pr = t.closest('[data-pmreg]'); if (pr) { const all = COUNTRIES.filter((c) => c.region === pr.dataset.pmreg); const on = !all.every((c) => ui.pmSel.has(c.code)); all.forEach((c) => (on ? ui.pmSel.add(c.code) : ui.pmSel.delete(c.code))); pmFillForm(); render(); return; }
    const pa = t.closest('[data-pmall]'); if (pa) { const on = ui.pmSel.size !== COUNTRIES.length; ui.pmSel = new Set(on ? COUNTRIES.map((c) => c.code) : []); pmFillForm(); render(); return; }
    const po = t.closest('[data-pmopen]'); if (po) { ui.pmOpen[po.dataset.pmopen] = !ui.pmOpen[po.dataset.pmopen]; render(); return; }
    const pc = t.closest('[data-pmcheck]'); if (pc) { const k = pc.dataset.pmcheck; ui.pmForm[k] = !ui.pmForm[k]; if (k === 'same' && ui.pmForm.same) ui.pmForm.a = ui.pmForm.s; redrawPmCard(); return; }
    const rt = t.closest('[data-reply-to]'); if (rt) { setReply(rt.dataset.replyTo); return; }
    const act = t.closest('[data-act]'); if (!act) return;
    const a = act.dataset.act;
    if (a === 'save') qsOpen();
    else if (a === 'qsclose') qsClose();
    else if (a === 'qsdraft') qsSave(false);
    else if (a === 'qspublish') qsSave(true);
    else if (a === 'pubopen') pubOpen();
    else if (a === 'pubclose') pubClose();
    else if (a === 'pubapply') pubApply();
    else if (a === 'edit') { D.cms = 'Draft'; SNAP.cms = 'Draft'; if (IN) itemSync(); render(); toast(`The ${noun()} is now Draft. Publish it again when you are done.`); }
    else if (a === 'preview') toast('Preview is not set up for this content type.');
    else if (a === 'edititem') openItem(act.dataset.table, act.dataset.row);
    else if (a === 'add') openItem(ui.tab);
    else if (a === 'itemclose') leaveItem();
    else if (a === 'mamopen') mamOpen();
    else if (a === 'mamclose') mamClose();
    else if (a === 'mampick') { D.m.video = mamRows().find((x) => x.id === act.dataset.id); touch(); render(); mamClose(); }
    else if (a === 'mamclear') { delete D.m.video; touch(); render(); $('[data-act="mamopen"]')?.focus(); }
    else if (a === 'bulkimport') toast("Bulk Import isn't part of this demo.");
    else if (a === 'nav') toast('Only Shows is part of this demo.');
    else if (a === 'dash') goDash();
    else if (a === 'filters' || a === 'sort') toast(`${a === 'filters' ? 'Filters' : 'Sort'} isn't part of this demo.`);
    else if (a === 'sbtoggle') sbToggle();
    else if (a === 'comment') {
      const f = $('[data-comment]'); if (!f.value.trim()) { f.focus(); return; }
      const id = `c${Date.now()}`; D.comments.push({ id, parent: ui.replyTo || undefined, who: ME, when: Date.now(), text: f.value.trim() }); SNAP.comments = clone(D.comments); if (IN && D.saved) itemSync();
      ui.commentDraft = ''; f.value = ''; setReply(null);
      $('.ds-comments-list').innerHTML = commentsList(); $(`[data-reply-to="${id}"]`).closest('.ds-cmt').scrollIntoView({ block: 'nearest' }); $('[data-r="comments"]').outerHTML = commentsBtn();
    }
    else if (a === 'comments') { if (ui.commentsOpen) closeComments(true); else openComments(); }
    else if (a === 'commentsclose') closeComments(true);
    else if (a === 'replycancel') setReply(null);
    else if (a === 'cbreset') cbReset();
    else if (a === 'pmopen') { if (!ui.pmSel.size) return; pmFillForm(); ui.pmModal = true; render(); }
    else if (a === 'pmcancel') { ui.pmModal = false; render(); }
    else if (a === 'pmapply') {
      const F = ui.pmForm; const S = [...ui.pmSel];
      if (!S.length) { toast('Select at least one country.', 'error'); return; }
      if (!F.s && !F.mixS) { toast('Enter when it becomes available.', 'error'); return; }
      if (!F.e && !F.mixE) { toast('Enter when it stops being available.', 'error'); return; }
      if (F.s && F.e && F.e < F.s) { toast('The end must be after the start.', 'error'); return; }
      let n = 0;
      S.forEach((c) => {
        const w = D.pm[c] ? { ...D.pm[c] } : {};
        if (F.s) w.s = F.s;
        if (F.e) w.e = F.e;
        w.a = F.same ? w.s : (F.a || w.s);
        if (w.s) { D.pm[c] = w; ui.pmDirty.add(c); n++; }
      });
      // Tarih kartı kaybolur, Countries listesi seçimsiz açılır.
      ui.pmModal = false; ui.pmSel = new Set(); touch(); pmFillForm(); render(); toast(`Dates applied to ${n} countr${n === 1 ? 'y' : 'ies'}. Press Save to keep them.`);
    } else if (a === 'pmclear') {
      const n = ui.pmSel.size; if (!n) return;
      confirmBox(`Clear dates of ${n} countr${n === 1 ? 'y' : 'ies'}?`, 'They become Unscheduled until new dates are set.', 'Clear dates', () => { ui.pmSel.forEach((c) => { D.pm[c] = null; ui.pmDirty.add(c); }); ui.pmSel = new Set(); touch(); render(); toast('Dates cleared. Press Save to keep the change.'); }, true);
    }
    else if (a === 'theme') themeToggle();
    else if (a === 'demo') { ui.demoOpen = !ui.demoOpen; render(); }
    else if (a === 'sample') { D = sample(); SNAP = clone(D); resetUi(); ui.savedAt = Date.now() - 2 * 6e4; ui.demoOpen = false; ui.screen = 'show'; render(); toast('Sample show loaded: Kış Masalı.'); }
    else if (a === 'tabii') { if (D.cms !== 'Published') { toast('Publish the show first; tabii only reviews published content.', 'error'); return; } D.tabii = 'On tabii'; SNAP.tabii = 'On tabii'; ui.demoOpen = false; render(); toast('tabii team approved it: the show is on tabii.'); }
  }), true);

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
  // Menü açıkken Escape sadece menüyü kapatır (menü bizden önce kapandığı için açık olduğu burada not edilir).
  window.addEventListener('keydown', (e) => { e.dsMenu = e.key === 'Escape' && !!document.querySelector('.tds-popover'); }, true);
  document.addEventListener('keydown', inPlace((e) => {
    if (e.dsMenu) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') { e.preventDefault(); sbToggle(); return; }
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.target.matches && e.target.matches('[data-comment]')) { e.preventDefault(); $('.ds-comments [data-act="comment"]').click(); return; }
    if (e.key === 'Escape' && ui.commentsOpen && !PUB.open && !document.querySelector('.tds-popover')) { if (ui.replyTo) setReply(null); else closeComments(true); return; }
    if (e.key === 'Escape' && $('[data-mammodal]')) { mamClose(); return; }
    if (e.key === 'Escape' && QS.ch) { qsClose(); return; }
    if (e.key === 'Escape' && PUB.open && !document.querySelector('.tds-popover')) { pubClose(); return; }
    if (e.key === 'Escape' && !$('.ds-cal-pop') && within(true, () => ui.pmModal)) { within(true, () => { ui.pmModal = false; }); render(); return; }
    if (e.key === 'Escape' && $('.ds-cal-pop') && !document.querySelector('.tds-popover')) { closeCal(); return; }
    if (e.key === 'Escape' && IT && !document.querySelector('.ds-modal, .tds-popover')) { setTimeout(bind(leaveItem)); return; } // aynı Escape onay penceresini kapatmasın
    if (e.target.closest && e.target.closest('.ds-handle')) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); sbGlide(SB_RAIL); } else if (e.key === 'ArrowRight') { e.preventDefault(); sbGlide(SB_FULL); } else if (e.key === 'Enter') sbToggle();
    }
  }));

  // Columns menüsünde sıralama: tutamaçtan sürükle bırak (mavi çizgi bırakılacak yeri gösterir) veya satırdayken Alt + ↑ / ↓.
  // Show ve Actions kilitli; sadece aradaki sütunlar sıralanır. Default görünümde sıralama yok.
  let colDrag = null;
  const colRows = (pop) => { const BY = colBy(pop._trigger.dataset.table); return [...pop.querySelectorAll('[role="menuitem"][data-value^="col:"]')].filter((n) => !BY[n.dataset.value.slice(4)].lock); };
  const colDropAt = (d, y) => { const others = colRows(d.pop).filter((n) => n !== d.item); return { others, i: others.filter((n) => { const r = n.getBoundingClientRect(); return r.top + r.height / 2 < y; }).length }; };
  const clearDrop = (pop) => pop.querySelectorAll('.ds-drop-before, .ds-drop-after').forEach((n) => n.classList.remove('ds-drop-before', 'ds-drop-after'));
  document.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('[data-colgrip]'); if (!g) return;
    const pop = g.closest('.tds-popover'); const t = pop._trigger.dataset.table; if (ui.colsBy[t].view === 'default') return;
    e.preventDefault();
    colDrag = { t, k: g.dataset.colgrip, y: e.clientY, moved: false, item: g.closest('[role="menuitem"]'), pop };
  });
  document.addEventListener('pointermove', (e) => {
    if (!colDrag) return;
    if (!colDrag.moved && Math.abs(e.clientY - colDrag.y) < 4) return;
    colDrag.moved = true; colDrag.item.classList.add('ds-drag-src'); document.body.classList.add('ds-col-dragging');
    clearDrop(colDrag.pop);
    const { others, i } = colDropAt(colDrag, e.clientY);
    if (others[i]) others[i].classList.add('ds-drop-before'); else if (others.length) others[others.length - 1].classList.add('ds-drop-after');
  });
  document.addEventListener('pointerup', (e) => {
    if (!colDrag) return;
    const d = colDrag; colDrag = null; document.body.classList.remove('ds-col-dragging');
    if (!d.moved) return;
    moveCol(d.t, d.k, colDropAt(d, e.clientY).i);
    redrawCols(d.t, `col:${d.k}`);
  });
  document.addEventListener('keydown', (e) => {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    const it = e.target.closest && e.target.closest('.tds-popover [role="menuitem"][data-value^="col:"]');
    if (!it) return;
    const t = it.closest('.tds-popover')._trigger.dataset.table; if (ui.colsBy[t].view === 'default') return;
    const k = it.dataset.value.slice(4); if (colBy(t)[k].lock) return;
    e.preventDefault(); e.stopPropagation();
    moveCol(t, k, ui.colsBy[t].order.indexOf(k) + (e.key === 'ArrowUp' ? -1 : 1));
    redrawCols(t, `col:${k}`);
  }, true);

  // Satır listelerinde sıralama: tutamaçtan sürükle bırak (mavi çizgi bırakılacak yeri gösterir) veya tutamaçtayken ↑ / ↓.
  let rowDrag = null;
  const moveRow = (k, from, to) => { const L = D.m[k]; const [r] = L.splice(from, 1); L.splice(Math.max(0, Math.min(to, L.length)), 0, r); touch(); render(); $(`[data-rgrip="${k}:${L.indexOf(r)}"]`)?.focus(); };
  const rowDropAt = (d, y) => [...document.querySelectorAll(`[data-rrow^="${d.k}:"]`)].filter((n) => n !== d.line).filter((n) => { const r = n.getBoundingClientRect(); return r.top + r.height / 2 < y; }).length;
  document.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('[data-rgrip]'); if (!g || g.disabled) return;
    const [k, i] = g.dataset.rgrip.split(':');
    rowDrag = { k, i: Number(i), y: e.clientY, moved: false, line: g.closest('[data-rrow]') };
  });
  document.addEventListener('pointermove', (e) => {
    if (!rowDrag || (!rowDrag.moved && Math.abs(e.clientY - rowDrag.y) < 4)) return;
    rowDrag.moved = true; rowDrag.line.classList.add('ds-drag-src'); document.body.classList.add('ds-col-dragging');
    document.querySelectorAll('.ds-drop-before, .ds-drop-after').forEach((n) => n.classList.remove('ds-drop-before', 'ds-drop-after'));
    const others = [...document.querySelectorAll(`[data-rrow^="${rowDrag.k}:"]`)].filter((n) => n !== rowDrag.line); const i = rowDropAt(rowDrag, e.clientY);
    if (others[i]) others[i].classList.add('ds-drop-before'); else if (others.length) others[others.length - 1].classList.add('ds-drop-after');
  });
  document.addEventListener('pointerup', (e) => {
    if (!rowDrag) return;
    const d = rowDrag; rowDrag = null; document.body.classList.remove('ds-col-dragging');
    if (d.moved) moveRow(d.k, d.i, rowDropAt(d, e.clientY));
  });
  document.addEventListener('keydown', (e) => {
    const g = e.target.closest && e.target.closest('[data-rgrip]'); if (!g || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault(); const [k, i] = g.dataset.rgrip.split(':'); moveRow(k, Number(i), Number(i) + (e.key === 'ArrowUp' ? -1 : 1));
  });

  pmFillForm();
  // Giriş ekranı: Netlify'daki demoya rastgele girenler doğrudan görmesin diye. Gerçek koruma değil (içerik sayfanın kaynağında);
  // repoda şifrenin kendisi değil özeti durur (cyrb53; crypto.subtle https dışında yok, bu her yerde çalışır). Doğru girilince o sekme açık kaldıkça bir daha sorulmaz.
  const GATE = '1ctd2dfyigz';
  // Bazı gömülü görünümlerde tarayıcı hafızası kapalıdır; o zaman sadece her açılışta sorulur.
  const store = { get: () => { try { return sessionStorage.getItem('ds-gate'); } catch { return null; } }, set: () => { try { sessionStorage.setItem('ds-gate', GATE); } catch { /* hafıza kapalı */ } } };
  const hash = (t) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const ch of t) { const c = ch.codePointAt(0); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  function gate(error) {
    $('#app').innerHTML = `<form class="ds-gate" data-gate novalidate><div class="ds-gate-card"><h1 class="ds-gate-title">Create Show demo</h1><p class="ds-gate-desc">Enter the password to open the demo.</p>`
      + `<div class="ds-field">${R('label', { Label: 'Password', htmlFor: 'ds-gate-pw', fill: true })}${R('input', { id: 'ds-gate-pw', State: error ? 'Error' : 'Live', placeholder: 'Password', width: '100%', describedby: error ? 'ds-gate-msg' : '', attrs: 'autocomplete="current-password" autofocus' }).replace('type="text"', 'type="password"')}`
      + `${error ? R('field-message', { Tone: 'Error', Text: 'Wrong password. Try again.', id: 'ds-gate-msg', fill: true }) : ''}</div>`
      + `${btn('Open demo', 'Primary', 'Medium').replace('type="button"', 'type="submit"')}</div></form>`;
    $('#ds-gate-pw').focus();
    $('[data-gate]').addEventListener('submit', (e) => {
      e.preventDefault();
      if (hash($('#ds-gate-pw').value) !== GATE) { gate(true); return; }
      store.set(); $('#app').innerHTML = ''; render();
    });
  }
  if (store.get() === GATE) render(); else gate(false);
  // "last saved … ago" yazısı dakikada bir yenilenir.
  setInterval(refresh, 60000);
})();
