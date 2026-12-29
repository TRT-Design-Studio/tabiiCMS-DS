// Lab: soldaki panel renk sisteminin (tabii.js) kontrollerini ve projenin parçalarını (parcalar.js) çizer, sonucu önizlenen projeye (projeler.js) gönderir.
(function () {
  const $ = (s) => document.querySelector(s);
  const E = TDS.esc;
  const view = $('#view'), pop = $('#pop');
  const KEY = 'theme-lab';
  const TYPES = { primary: 'Primary', secondary: 'Secondary', tertiary: 'Tertiary', ghost: 'Ghost', link: 'Link', danger: 'Danger' };

  // ---------- Renk yardımcıları ----------
  const valid = (c) => CSS.supports('color', c);
  const ctx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data]; };
  // Yazılan her CSS rengi hex'e çevrilir; saydamsa son iki hane saydamlıktır.
  const toHex = (c) => { const a = rgba(c)[3]; return `#${[...rgba(`rgb(from ${c} r g b / 1)`).slice(0, 3), ...(a < 255 ? [a] : [])].map((n) => n.toString(16).padStart(2, '0')).join('')}`; };

  // ---------- Durum ----------
  // parts: parçalarda elle değiştirilenler. Renkler moda göre (light / dark), gölge ve buton tipi ortak (all). Anahtar: "card-header.bg".
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const noParts = () => ({ light: {}, dark: {}, all: {} });
  // locks: kilitliler. theme: bölüm başlıkları; vars ve parts: kilitlendiği andaki renkler, iki mod için ({ light, dark }).
  const noLocks = () => ({ theme: [], vars: {}, parts: {} });
  // Eski sürümden kalan kayıtta eksik alan varsa başlangıç değeri tamamlar.
  function load(id) {
    return { ...structuredClone(sys.initial), parts: noParts(), locks: noLocks(), ...(read().states || {})[id] };
  }
  const saved = read();
  let project = window.LAB_PROJECTS.find((p) => p.id === saved.project) || window.LAB_PROJECTS[0];
  let sys = window.LAB_SYSTEMS[project.system];
  let state = load(project.id), SHADOWS = sys.shadows;
  let mode = saved.mode === 'dark' ? 'dark' : 'light', tab = 'theme', open = null, picking = false;
  let past = [], future = [], lastKey = '', vals = {}, feeds = {}; // feeds: parça rengini o an besleyen değişken

  const MODES = ['light', 'dark'];
  // Renk değeri ya hex'tir ya da sistemin değişken adı: ham palet ("gray/50") veya token ("bg/subtle", sadece parçalarda). Ad, bağı korur.
  const primitives = () => (sys.all ? sys.all(state) : sys.primitives || {}), varOf = () => sys.varOf || {};
  const withLocks = (t) => { for (const [n, v] of Object.entries(state.locks.vars)) for (const m of MODES) t[m][n] = v[m]; return t; };
  const rawTheme = () => withLocks((sys.raw || sys.build)(state));
  const theme = () => { const t = withLocks(sys.build(state)); for (const m of MODES) for (const n in state.locks.vars) t[m][n] = primitives()[t[m][n]] || t[m][n]; return t; };
  const hexOf = (v, m) => primitives()[v] || (v in varOf() ? theme()[m][varOf()[v]] : v);
  const cssOf = (v) => primitives()[v] || (v in varOf() ? `var(--${varOf()[v]})` : v);
  // Yazılan metin → saklanacak değer. # işareti unutulabilir; tanınmayan metin null döner.
  function parse(text, t) {
    const v = text.trim(), hex = /^([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(v) ? `#${v}` : v;
    if (v in (sys.primitives || {}) || (t.startsWith('part:') && v in varOf())) return v;
    return hex && valid(hex) ? toHex(hex) : null;
  }
  const themeOnly = ({ parts, locks, ...s }) => JSON.stringify(s);
  const anyPart = () => Object.values(state.parts).some((o) => Object.keys(o).length);
  const anyLock = () => state.locks.theme.length + Object.keys(state.locks.vars).length + Object.keys(state.locks.parts).length > 0;
  const keepSizes = (n, test) => { for (const k in state.sizes) if (test(k)) n.sizes[k] = state.sizes[k]; };
  // Random, hazır tema ve Reset buradan geçer: kilitli bölümlerin ve renklerin ayarı eski halinde kalır.
  function keepLocked(next) {
    const n = { ...structuredClone(next), parts: state.parts, locks: state.locks };
    const at = (o, path) => path.reduce((x, k) => x[k], o);
    for (const m of MODES) {
      for (const g of sys.controls(state, m)) if (state.locks.theme.includes(g.title)) { for (const { path } of g.items) at(n, path.slice(0, -1))[path.at(-1)] = at(state, path); if (g.sizes) keepSizes(n, (k) => k.startsWith(g.sizes)); }
      for (const k of Object.keys(state.locks.vars)) if (k in state.overrides[m]) n.overrides[m][k] = state.overrides[m][k];
    }
    keepSizes(n, (k) => k.split('.')[0] in state.locks.vars);
    return n;
  }
  const anyTheme = () => themeOnly(state) !== JSON.stringify(sys.initial);

  // ---------- Parçalar ----------
  const groups = () => window.LAB_PARTS[project.id] || [];
  const listed = () => groups().flatMap((g) => g[1]);
  const split = (key) => { const i = key.lastIndexOf('.'); return [key.slice(0, i), key.slice(i + 1)]; };
  // Tek bir buton (sayfadan seçilen): adı kopru.js'in yazdığı data-lab-key'dir.
  const single = (id) => { const name = id.slice(4); return { id, name, single: true, ring: ':focus-visible', sel: `.tds-button[data-lab-key=${JSON.stringify(name)}]`, edge: sys.edge && '', props: [['bg', 'Background'], ['hover', 'Hover'], ['text', 'Text'], ['border', 'Border'], ['width', 'Border width'], ['radius', 'Radius'], ['shadow', 'Shadow']] }; };
  const partOf = (id) => listed().find((p) => p.id === id) || (id.startsWith('btn:') ? single(id) : null);
  const keysOf = (id) => [...new Set(Object.values(state.parts).flatMap(Object.keys))].filter((k) => split(k)[0] === id);
  const singles = () => [...new Set([...Object.values(state.parts).flatMap(Object.keys).map((k) => split(k)[0]), ...Object.keys(state.locks.parts)].filter((id) => id.startsWith('btn:')))];
  // Bir modun parça renkleri: elle verilenler + kilitli parçaların donmuş renkleri.
  const partSet = (m) => Object.assign({}, state.parts[m], ...Object.values(state.locks.parts).map((l) => l[m]));
  const kind = (prop) => prop.split('-')[0], isColor = (prop) => !['radius', 'width', 'shadow', 'sx', 'sy'].includes(kind(prop));
  // Parçanın gölgesi: seçilen (ya da kendi) gölge, konumu değiştiyse yeni x, y ile.
  const plain = (css) => css.replace(/var\(--([\w-]+)\)/, (_, n) => theme()[mode][n]);
  function shadowOf(part, ctx) {
    const css = SHADOWS[ctx[`${part.id}.shadow`] || part.shadow || 'none'][1], x = ctx[`${part.id}.sx`], y = ctx[`${part.id}.sy`];
    if (css === 'none' || (x == null && y == null)) return css;
    const [ox, oy] = window.LAB_KIT.offset(plain(css));
    return window.LAB_KIT.moveShadow(plain(css), x ?? ox, y ?? oy);
  }
  // Çizgisi iç gölge olan parça (edge): çizgi ve gölge tek box-shadow'da birleşir, biri değişince diğeri kaybolmaz.
  function box(part, sel, ctx) {
    const own = ctx[`${part.id}.border`], sh = shadowOf(part, ctx), w = ctx[`${part.id}.width`], size = w == null ? 'var(--border-width-default, 1px)' : `${w}px`;
    const join = (edge) => `box-shadow: ${[edge && `inset 0 0 0 ${size} ${edge}`, sh !== 'none' && sh].filter(Boolean).join(', ') || 'none'} !important;`;
    return `${sel} { ${join(own ? cssOf(own) : part.edge)} }\n` + (part.single && !own ? `${sel}[data-variant="secondary"] { ${join(sys.edge)} }\n` : '');
  }
  function rule(part, prop, stored, ctx, prefix) {
    const value = isColor(prop) ? cssOf(stored) : stored;
    const at = part.props.find((p) => p[0] === (['sx', 'sy'].includes(prop) ? 'shadow' : prop)); if (!at) return '';
    const own = at[2];
    const sel = `${prefix}:is(${own || part.sel})`, live = ':hover:not(:disabled)';
    const css = (s, d) => `${s} { ${d} !important; }\n`;
    if (part.edge != null && ['border', 'width', 'shadow', 'sx', 'sy'].includes(kind(prop))) return box(part, sel + (part.ring ? `:not(${part.ring})` : ''), ctx);
    switch (kind(prop)) {
      // Butonun zemini değişince hover'ı eski renge dönmesin: ayrı hover verilmediyse zeminden türetilir.
      case 'bg': return css(sel, `background: ${value}`) + ((part.style || part.single) && !ctx[`${part.id}.hover`] ? css(sel + live, `background: color-mix(in srgb, ${value} 88%, var(${sys.ink || '--foreground'}))`) : '');
      case 'hover': return css(sel + live, `background: ${value}`);
      case 'text': return css(sel, `color: ${value}`);
      case 'border': return css(sel, `border-color: ${value}`);
      case 'line': return css(sel, `box-shadow: inset 0 -1px 0 ${value}`);
      case 'radius': return css(sel, `border-radius: ${value}px`);
      case 'width': return css(sel, `border-width: ${value}px`);
      case 'shadow': case 'sx': case 'sy': return css(sel + (part.ring ? `:not(${part.ring})` : ''), `box-shadow: ${shadowOf(part, ctx)}`);
    }
    return '';
  }
  // skipSingles: dışa aktarırken tek butonlar ayrı yazılır, burada atlanır.
  // ctx: dışa aktarırken aynı parçanın başka blokta duran ayarları (ortak gölge gibi).
  function partCss(set, prefix = '', skipSingles, ctx = set) {
    return [...new Set([...listed(), ...(skipSingles ? [] : singles().map(single))].flatMap((p) => [...p.props.map(([prop]) => prop), 'sx', 'sy'].map((prop) => (`${p.id}.${prop}` in set ? rule(p, prop, set[`${p.id}.${prop}`], ctx, prefix) : ''))))].join('');
  }
  const buttonTypes = () => Object.fromEntries(Object.entries(state.parts.all).filter(([k]) => k.endsWith('.type')).map(([k, v]) => [split(k)[0].slice(4), v]));

  // ---------- Önizleme ile konuşma ----------
  const post = (type, data) => view.contentWindow.postMessage({ type: `theme-lab:${type}`, ...data }, '*');
  const look = (m) => ({ mode: m, vars: theme()[m], css: partCss({ ...state.parts.all, ...partSet(m) }), buttons: buttonTypes() });
  const send = () => post('apply', look(mode));
  const peek = (on) => (on ? post('apply', { peek: true, mode, vars: sys.build(sys.initial)[mode] }) : send());
  // Elle değiştirilmemiş ayarın o anki gerçek rengi sayfadan okunur.
  const CSS_OF = { bg: 'backgroundColor', text: 'color', border: 'borderTopColor', line: 'edge' }; // edge: iç gölgeyle çizilen çizginin rengi
  const measures = (p) => p.props.filter(([prop]) => ['radius', 'width'].includes(kind(prop))).map(([prop, , own]) => ({ key: `${p.id}.${prop}`, sel: own || p.sel, css: kind(prop) === 'width' && p.edge != null ? 'edge-width' : kind(prop) }));
  const readable = (p) => p.props.filter(([prop]) => CSS_OF[kind(prop)]).map(([prop, , own]) => ({ key: `${p.id}.${prop}`, sel: own || p.sel, css: p.edge != null && kind(prop) === 'border' ? 'edge' : CSS_OF[kind(prop)] }));
  function watch() {
    const parts = tab !== 'components' ? [] : open ? [partOf(open)] : listed();
    const items = parts.flatMap(readable);
    if (open && parts.length) items.push(...measures(parts[0]), ...parts[0].props.filter(([k]) => k === 'hover').map(([k]) => ({ key: `${open}.${k}`, sel: parts[0].sel, css: 'hover' }))); // ölçüler sadece açık parçada gerekir
    if (open && partOf(open).single && tab === 'components') items.push({ key: `${open}.type`, sel: partOf(open).sel, css: 'type' });
    post('watch', { items });
  }
  function setPick(on) {
    picking = on; post('pick', { parts: on ? listed().filter((p) => p.pick !== false).map(({ id, name, sel }) => ({ id, name, sel })) : null });
    if (on) view.contentWindow.focus();
    drawTop();
  }

  function persist() { try { localStorage.setItem(KEY, JSON.stringify({ project: project.id, mode, states: { ...read().states, [project.id]: state } })); } catch { /* hafıza kapalı */ } }
  // key: aynı kontrolü sürüklerken her adım ayrı geri alma olmasın.
  function commit(next, key = '') {
    if (!key || key !== lastKey) past.push(state);
    lastKey = key; future = []; state = next;
    send(); persist();
  }
  const set = (path, value) => { const n = structuredClone(state); path.slice(0, -1).reduce((o, k) => o[k], n)[path.at(-1)] = value; return n; };
  function travel(from, to) { if (!from.length) return; to.push(state); state = from.pop(); lastKey = ''; send(); persist(); draw(); }
  function setMode(m) { mode = m; document.documentElement.dataset.theme = m; lastKey = ''; send(); persist(); draw(); }
  function go(t, part = null) { tab = t; open = part; vals = {}; feeds = {}; draw(); $('#panel').scrollTop = 0; watch(); }

  // Renk hedefi: "var:card" (tema değişkeni), "part:card-header.bg" (parça ayarı) ya da "custom:base" (elle verilen taban / ana renk).
  const target = (t) => { const i = t.indexOf(':'); return [t.slice(0, i), t.slice(i + 1)]; };
  const own = (t) => { const [k, n] = target(t); return k === 'var' ? rawTheme()[mode][n] : k === 'custom' ? state.custom[n] : state.parts[mode][n]; };
  const shown = (t) => (own(t) && hexOf(own(t), mode)) || (vals[target(t)[1]] ? toHex(vals[target(t)[1]]) : '');
  const tokenOf = (n) => (sys.varOf ? Object.keys(sys.varOf).find((k) => sys.varOf[k] === n) : n);
  // Dokunulmamış parça renginde hex yerine onu besleyen değişkenin adı yazar.
  const feed = (t) => (t.startsWith('part:') && !own(t) && feeds[target(t)[1]]) || '';
  const hint = (t) => { if (feed(t)) return tokenOf(feed(t)); const c = shown(t); return !c ? (t.startsWith('custom:') ? '#' : 'Default') : c.length === 9 && c.endsWith('00') ? 'None' : c; };
  const edited = (t) => { const [k, n] = target(t); if (k === 'custom') return !!state.custom[n]; return n in (k === 'var' ? state.overrides : state.parts)[mode]; };
  const write = (t, value, key) => { const [k, n] = target(t); if (k === 'custom') return writeCustom(n, hexOf(value, mode).slice(0, 7), key); commit(set([k === 'var' ? 'overrides' : 'parts', mode, n], value), key); };
  // Elle verilen renk seçili palet olur; ana renkte ton sıfırlanır ki verilen renk aynen görünsün.
  function writeCustom(n, hex, key) { const s = structuredClone(state); s.custom[n] = hex; s[n] = `custom-${n}`; if (n === 'primary') for (const m of MODES) delete s[m].primary; commit(s, key); }
  const clear = (s, t) => { const [k, n] = target(t); if (k !== 'custom') delete (k === 'var' ? s.overrides : s.parts)[mode][n]; else { s.custom[n] = null; if (s[n] === `custom-${n}`) s[n] = sys.initial[n]; } };

  // Sayı hedefi: "size:rounded-md", "size:shadow-lg.x" (token) ya da "part:card.radius", "part:card.sx" (parça; iki modda ortak).
  const store = (s, k) => (k === 'size' ? s.sizes : s.parts.all);
  const ownNum = (t) => { const [k, n] = target(t); return store(state, k)[n]; };
  function nowNum(t) {
    const [k, n] = target(t);
    if (k === 'size') { const [name, axis] = n.split('.'), v = theme()[mode][name]; return axis ? window.LAB_KIT.offset(v)[axis === 'x' ? 0 : 1] : parseFloat(v); }
    const [id, prop] = split(n);
    if (ownNum(t) != null) return ownNum(t);
    if (prop === 'sx' || prop === 'sy') { const css = shadowOf(partOf(id), { ...state.parts.all, [`${id}.shadow`]: shadowName(id) }); return css === 'none' ? '' : window.LAB_KIT.offset(plain(css))[prop === 'sx' ? 0 : 1]; }
    const v = parseFloat(vals[n]); return Number.isNaN(v) ? '' : Math.min(9999, v);
  }
  function writeNum(t, value) {
    const [k, n] = target(t), s = structuredClone(state), [id, prop] = split(n);
    store(s, k)[n] = value;
    if (prop === 'sx' || prop === 'sy') s.parts.all[`${id}.shadow`] = shadowName(id); // konum, o an görünen gölgeye aittir
    commit(s, t);
  }
  const clearNum = (s, t) => { const [k, n] = target(t), o = store(s, k); for (const key in o) if (key === n || key.startsWith(`${n}.`)) delete o[key]; };
  const shadowName = (id) => { const p = partOf(id), now = state.parts.all; return now[`${id}.shadow`] || p.shadow || ((now[`${id}.type`] || vals[`${id}.type`]) === 'secondary' && !sys.edge ? 'xs' : 'none'); };
  const erase = (fn) => { const n = structuredClone(state); fn(n); commit(n); draw(); };

  // Kilit: bölüm "theme:Surfaces", renk "var:card", parça "part:card-header". Parçanın iki moddaki gerçek rengi önce sayfadan okunur (snapped).
  function toggleLock(key) {
    const [k, n] = target(key), l = structuredClone(state.locks);
    if (k === 'theme') l.theme = l.theme.includes(n) ? l.theme.filter((x) => x !== n) : [...l.theme, n];
    // Özel paletin rengi hex olarak dondurulur: palet sonradan değişse de kilit değişmez.
    else if (k === 'var') { if (l.vars[n]) delete l.vars[n]; else l.vars[n] = Object.fromEntries(MODES.map((m) => { const v = rawTheme()[m][n]; return [m, v.startsWith('custom-') ? hexOf(v, m) : v]; })); }
    else if (l.parts[n]) delete l.parts[n];
    else return post('snap', { id: n, items: [...readable(partOf(n)), ...measures(partOf(n))], looks: MODES.map(look) });
    commit(set(['locks'], l)); draw();
  }
  function snapped({ id, values }) {
    const p = partOf(id), lock = {};
    for (const m of MODES) {
      lock[m] = Object.fromEntries(Object.entries(values[m]).filter(([, v]) => v).map(([k, v]) => [k, isColor(split(k)[1]) ? toHex(v) : parseFloat(v)]));
      for (const [k, v] of Object.entries(state.parts[m])) if (split(k)[0] === id) lock[m][k] = hexOf(v, m);
    }
    commit(set(['locks', 'parts', id], lock)); draw();
  }
  const locked = (key) => { const [k, n] = target(key); return k === 'theme' ? state.locks.theme.includes(n) : n in state.locks[k === 'var' ? 'vars' : 'parts']; };

  // ---------- Çizim ----------
  const dots = (cs) => `<span class="lab-dots">${cs.map((c) => `<i style="background:${E(c)}"></i>`).join('')}</span>`;
  const themeDots = (s) => { const v = sys.build(s)[mode]; return dots(sys.swatches.map((k) => v[k])); };
  const presetName = () => (sys.presets.find((p) => JSON.stringify(p.state) === themeOnly(state)) || { name: 'Custom' }).name;
  const icon = (svg, label, act, off) => `<button type="button" class="lab-icon" data-do="${act}" aria-label="${label}" title="${label}"${off ? ' disabled' : ''}>${svg}</button>`;
  const resetBtn = (attr, label) => `<button type="button" class="lab-icon sm" ${attr} aria-label="Reset ${E(label)}" title="Reset">${TDS.icon('ArrowCounterClockwise', 14)}</button>`;

  const lockBtn = (key, name) => { const on = locked(key); return `<button type="button" class="lab-icon sm lab-lock" data-lock="${E(key)}" aria-pressed="${on}" aria-label="Lock ${E(name)}" title="${on ? 'Unlock' : 'Lock'}">${TDS.icon('LockSimple', 14)}</button>`; };

  function drawTop() {
    const seg = (m, svg, text) => `<button type="button" data-mode="${m}" aria-pressed="${mode === m}">${svg}${text}</button>`;
    $('#top').innerHTML = `<div><span class="lab-title">Theme Lab</span>`
      + (window.LAB_PROJECTS.length > 1 ? `<button type="button" class="lab-btn" data-open="projects"><span>${E(project.name)}</span>${TDS.icon('CaretDown', 16)}</button>` : `<span class="lab-sub">${E(project.name)}</span>`)
      + `</div><div><div class="lab-seg" role="group" aria-label="Mode">${seg('light', TDS.icon('Sun', 16), 'Light')}${seg('dark', TDS.icon('Moon', 16), 'Dark')}</div>`
      + `<button type="button" class="lab-btn" data-do="pick" aria-pressed="${picking}" title="Click a part of the page to edit it">${TDS.icon('CursorClick', 16)}Select</button></div>`
      + `<div>${icon(TDS.icon('ArrowCounterClockwise', 16), 'Undo', 'undo', !past.length)}${icon(TDS.icon('ArrowClockwise', 16), 'Redo', 'redo', !future.length)}<span class="lab-sep"></span>`
      + `<button type="button" class="lab-btn" data-hold aria-label="Compare" title="Hold to see the original"${anyTheme() || anyPart() ? '' : ' disabled'}>${TDS.icon('Eye', 16)}<span class="w">Compare</span></button>`
      + `<button type="button" class="lab-btn" data-open="reset"${anyTheme() || anyPart() || anyLock() ? '' : ' disabled'}>Reset</button>${icon(TDS.icon('ArrowsOut', 16), 'Full screen', 'full')}`
      + `<button type="button" class="lab-btn lab-primary" data-do="export">Export</button></div>`;
  }
  const controls = () => sys.controls(state, mode).flatMap((g) => g.items);
  function item(c, id) {
    if (c.type === 'custom') return row(`custom:${c.name}`, c.label);
    const cap = `<div class="lab-cap"><span>${E(c.label)}</span><output>${E(c.text || c.options.find((o) => o.value === c.value).label)}</output></div>`;
    const cell = (o, color) => `<button type="button" data-id="${id}" data-value="${E(o.value)}" aria-label="${E(`${c.label} ${o.label}`)}" title="${E(o.label)}" aria-pressed="${o.value === c.value}" style="background:${E(color)}"></button>`;
    if (c.type === 'palette') { const o = c.options.find((x) => x.value === c.value); return `<button type="button" class="lab-select" data-open="palette" data-id="${id}" aria-label="${E(c.label)}: ${E(o.label)}"><span class="t">${E(o.label)}</span>${dots(o.colors)}${TDS.icon('CaretDown', 16)}</button>`; }
    if (c.type === 'hues') {
      const grid = (os) => `<div class="lab-hues">${os.map((o) => cell(o, o.dot || o.colors[2])).join('')}</div>`, more = c.options.filter((o) => o.outside);
      return `<div class="lab-huesets" role="group" aria-label="${E(c.label)}">${grid(c.options.filter((o) => !o.outside))}${more.length ? `<h3>Not in system</h3>${grid(more)}` : ''}</div>`;
    }
    if (c.type === 'shade') return `<div class="lab-shade" role="group" aria-label="${E(c.label)}">${cap}<div>${c.options.map((o) => cell(o, o.color)).join('')}</div></div>`;
    return `<label class="lab-range">${cap}<input type="range" data-id="${id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}"></label>`;
  }
  // Seçilen palet Figma'da yoksa bölümün altında söylenir.
  const NEW = 'Not a primitive in Figma', isNew = (v) => !!sys.isOutside && sys.isOutside(v);
  const note = (items) => (items.some((c) => c.options?.find((o) => o.value === c.value)?.outside) ? `<p class="lab-note">${TDS.icon('Warning', 14)}${NEW}</p>` : '');
  // Sayı satırı. fields: [[hedef, harf]]; gölgede X ve Y yan yanadır.
  function numRow(name, text, fields, lock) {
    const off = lock && locked(lock) ? ' disabled' : '', has = fields.some(([t]) => ownNum(t) != null);
    const field = ([t, letter]) => { const signed = /\.(x|y|sx|sy)$/.test(t); return `<label class="lab-num"><span>${letter || 'px'}</span><input type="number" data-num="${E(t)}" min="${signed ? -99 : 0}" max="${signed ? 99 : 9999}" value="${ownNum(t) ?? (t.startsWith('size:') ? nowNum(t) : '')}" placeholder="${nowNum(t)}" aria-label="${E(`${text} ${letter || ''}`.trim())}"${off}></label>`; };
    return `<div class="lab-prop" data-row="${E(name)}"><span class="t">${E(text)}</span><div class="lab-nums">${fields.map(field).join('')}</div><span>${has && !off ? resetBtn(`data-resetnum="${E(fields.map(([t]) => t).join())}"`, text) : ''}${lock ? lockBtn(lock, text) : ''}</span></div>`;
  }
  const nice = (n) => { if (sys.label) return sys.label(n); const t = n.replace(/-/g, ' '); return t[0].toUpperCase() + t.slice(1); };
  // Renk satırı. Elle verilmemiş parça rengi soluk yazılır (placeholder): sayfadaki gerçek renk.
  function row(t, text) {
    const isVar = t.startsWith('var:'), off = isVar && locked(t) ? ' disabled' : '';
    const v = own(t) || '', id = `f-${t.replace(/[^a-z0-9]/gi, '-')}`;
    return `<div class="lab-prop" data-row="${E(t)}"><label for="${E(id)}" title="${E(text)}">${E(text)}</label><div class="lab-hex"><button type="button" class="lab-swatch" style="--c:${E(shown(t) || 'transparent')}" data-open="color" data-target="${E(t)}" aria-label="Pick ${E(text)}"${off}></button><input id="${E(id)}" type="text" data-target="${E(t)}" value="${E(v)}" title="${E(v || hint(t))}" placeholder="${E(hint(t))}" spellcheck="false" autocomplete="off"${off}>${isNew(v) ? `<span class="lab-new" role="img" aria-label="${NEW}" title="${NEW}">${TDS.icon('Warning', 14)}</span>` : ''}</div><span>${edited(t) && !off ? resetBtn(`data-reset="${E(t)}"`, text) : ''}${isVar ? lockBtn(t, text) : ''}</span></div>`;
  }
  function detail(p) {
    const has = keysOf(p.id).length, now = state.parts.all, type = now[`${p.id}.type`] || vals[`${p.id}.type`];
    const nums = p.props.filter(([k]) => ['radius', 'width'].includes(kind(k)) && !(p.single && k === 'width' && type !== 'secondary'));
    const colors = p.props.filter(([k]) => isColor(k) && !(p.single && k === 'border' && type !== 'secondary')); // sadece Secondary'nin çizgisi var
    const sh = p.props.find(([k]) => k === 'shadow'), shNow = shadowName(p.id);
    return `<div class="lab-head"><button type="button" class="lab-icon sm" data-back aria-label="All components" title="All components">${TDS.icon('CaretLeft', 16)}</button><h2>${E(p.name)}</h2>${has && !locked(`part:${p.id}`) ? `<button type="button" class="lab-link" data-resetpart="${E(p.id)}">Reset</button>` : ''}${lockBtn(`part:${p.id}`, p.name)}</div><fieldset${locked(`part:${p.id}`) ? ' disabled' : ''}>`
      + (p.single ? `<section class="lab-group"><h2>Type</h2><div class="lab-types" role="group" aria-label="Type">${Object.entries(TYPES).map(([k, t]) => `<button type="button" data-type="${k}" aria-pressed="${k === type}">${t}</button>`).join('')}</div>${listed().some((x) => x.id === `button-${type}`) ? `<button type="button" class="lab-link" data-part="button-${type}">Edit all ${TYPES[type]} buttons${TDS.icon('CaretRight', 14)}</button>` : ''}</section>` : '')
      + `<section class="lab-group"><h2>Colors</h2>${colors.map(([k, text]) => row(`part:${p.id}.${k}`, text)).join('')}</section>`
      + (nums.length ? `<section class="lab-group"><h2>Shape</h2>${nums.map(([k, text]) => numRow(`part:${p.id}.${k}`, text, [[`part:${p.id}.${k}`]])).join('')}</section>` : '')
      + (sh ? `<section class="lab-group"><h2>${E(sh[1])}</h2><div class="lab-shadows" role="group" aria-label="${E(sh[1])}">${Object.entries(SHADOWS).map(([k, [t, css]]) => `<button type="button" data-shadow="${k}" aria-pressed="${k === shNow}"><i style="box-shadow:${plain(css)}"></i>${t}</button>`).join('')}</div>${shNow === 'none' ? '' : numRow(`part:${p.id}.shadow`, 'Position', [[`part:${p.id}.sx`, 'X'], [`part:${p.id}.sy`, 'Y']])}</section>` : '') + '</fieldset>';
  }
  function list() {
    const line = (p) => { const c = p.props.find(([k]) => CSS_OF[kind(k)]), t = c && `part:${p.id}.${c[0]}`; return `<button type="button" class="lab-item" data-part="${E(p.id)}"${p.single || vals[t && target(t)[1]] ? '' : ' data-off'}>${p.single ? TDS.icon('CursorClick', 16) : `<span class="lab-swatch" data-of="${E(t)}" style="--c:${E(shown(t) || 'transparent')}"></span>`}<span class="t">${E(p.name)}</span>${p.hint ? `<span class="h">${E(p.hint)}</span>` : ''}${keysOf(p.id).length ? '<i class="lab-edited" role="img" aria-label="Edited"></i>' : ''}${locked(`part:${p.id}`) ? TDS.icon('LockSimple', 14) : ''}${TDS.icon('CaretRight', 14)}</button>`; };
    return groups().map(([title, ps]) => `<section class="lab-list"><h2>${E(title)}</h2>${ps.map(line).join('')}${title === 'Buttons' ? singles().map((id) => line(single(id))).join('') + `<button type="button" class="lab-item" data-do="pick">${TDS.icon('Plus', 16)}<span class="t">Pick a single button</span></button>` : ''}</section>`).join('');
  }
  function drawPanel() {
    document.querySelectorAll('[data-tab]').forEach((b) => { b.setAttribute('aria-selected', String(b.dataset.tab === tab)); if (b.dataset.tab === 'colors') b.textContent = sys.tab || 'Colors'; });
    let id = 0;
    $('#panel').innerHTML = tab === 'theme'
      ? `<section class="lab-group"><h2>Theme</h2><div class="lab-line"><button type="button" class="lab-select" data-open="presets" aria-label="Theme: ${E(presetName())}"><span class="t">${E(presetName())}</span>${dots(sys.swatches.map((k) => theme()[mode][k]))}${TDS.icon('CaretDown', 16)}</button><button type="button" class="lab-btn" style="height:36px" data-do="random">${TDS.icon('Shuffle', 16)}Random</button></div></section>`
        + sys.controls(state, mode).map((g) => `<section class="lab-group"><h2>${E(g.title)}${lockBtn(`theme:${g.title}`, g.title)}</h2><fieldset${locked(`theme:${g.title}`) ? ' disabled' : ''}>${g.items.map((c) => item(c, id++)).join('')}${note(g.items)}</fieldset></section>`).join('')
      : tab === 'colors' ? sys.groups.map(([title, names]) => `<section class="lab-group"><h2>${E(title)}</h2>${names.map((n) => row(`var:${n}`, nice(n))).join('')}</section>`).join('')
          + (sys.sizes || []).map(([title, names]) => `<section class="lab-group"><h2>${E(title)}</h2>${names.map((n) => numRow(`size:${n}`, n, n.startsWith('shadow-') ? [[`size:${n}.x`, 'X'], [`size:${n}.y`, 'Y']] : [[`size:${n}`]], `var:${n}`)).join('')}</section>`).join('')
        : open ? detail(partOf(open)) : list();
  }
  // Çizim odağı ve kaydırmayı korur: aynı kontrol art arda klavyeyle kullanılabilir.
  function draw() {
    const a = document.activeElement, d = a && a.dataset, top = $('#panel').scrollTop;
    const sel = d && Object.keys(d).length ? `${a.tagName.toLowerCase()}${Object.entries(d).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join('')}` : '';
    drawTop(); drawPanel(); $('#panel').scrollTop = top;
    if (sel) $(sel)?.focus({ preventScroll: true });
  }
  // Sayfadan gelen gerçek renkler: yazma veya renk seçme sürerken panel yeniden çizilmez, sadece kutular tazelenir.
  function fresh(v) {
    const typeCame = open && !vals[`${open}.type`] && v[`${open}.type`];
    vals = v;
    if (typeCame) return draw();
    document.querySelectorAll('[data-num^="part:"]').forEach((el) => { el.placeholder = nowNum(el.dataset.num); });
    document.querySelectorAll('[data-target^="part:"], [data-of]').forEach((el) => {
      const c = shown(el.dataset.target || el.dataset.of);
      if (el.tagName === 'INPUT') { el.placeholder = hint(el.dataset.target); if (!el.value) el.title = el.placeholder; } else el.style.setProperty('--c', c || 'transparent');
      if (el.dataset.of) el.parentElement.toggleAttribute('data-off', !vals[target(el.dataset.of)[1]]);
    });
  }

  // ---------- Açılır pencere ----------
  let popFor = null;
  // Renk penceresindeki alanlar seçili değere uyar; yazılan alana dokunulmaz.
  function syncPop(typing) {
    const t = popFor.dataset.target, hex = shown(t), alpha = hex ? Math.round((parseInt(hex.slice(7) || 'ff', 16) / 255) * 100) : 100;
    const put = (el, v) => { if (el !== typing) el.value = v; };
    put(pop.querySelector('[type="color"]'), hex.slice(0, 7) || '#ffffff');
    put(pop.querySelector('[data-hex]'), own(t) || (feed(t) ? tokenOf(feed(t)) : hex));
    pop.querySelectorAll('[data-alpha]').forEach((el) => put(el, alpha));
    pop.querySelectorAll('[data-color]').forEach((x) => x.setAttribute('aria-pressed', String(feed(t) ? x.dataset.token === feed(t) : x.dataset.color === (own(t) || hex))));
  }
  function openPop(btn) {
    const what = btn.dataset.open;
    const opt = (attr, text, colors, on, off) => `<button type="button" class="lab-opt" ${attr}${off ? ' disabled' : ''}><span class="t">${E(text)}</span>${colors}${on == null ? '' : `<span style="width:16px;display:flex">${on ? TDS.icon('Check', 16) : ''}</span>`}</button>`;
    popFor = btn;
    if (what === 'presets') pop.innerHTML = sys.presets.map((p, i) => opt(`data-preset="${i}"`, p.name, themeDots(p.state), p.name === presetName())).join('');
    if (what === 'projects') pop.innerHTML = window.LAB_PROJECTS.map((p) => opt(`data-project="${E(p.id)}"`, p.name, '', p === project)).join('');
    if (what === 'reset') pop.innerHTML = opt('data-resetall="theme"', 'Reset theme and colors', '', null, !anyTheme()) + opt('data-resetall="parts"', 'Reset components', '', null, !anyPart()) + opt('data-resetall="all"', 'Reset everything', '', null);
    if (what === 'palette') { const c = controls()[btn.dataset.id]; const some = (os) => os.map((o) => opt(`data-id="${btn.dataset.id}" data-value="${o.value}"`, o.label, dots(o.colors), o.value === c.value)).join(''), more = c.options.filter((o) => o.outside); pop.innerHTML = some(c.options.filter((o) => !o.outside)) + (more.length ? `<h3>Not in system</h3>${some(more)}` : ''); }
    if (what === 'color') {
      const t = btn.dataset.target, isPart = target(t)[0] === 'part', isCustom = target(t)[0] === 'custom';
      const token = (n) => (sys.varOf ? tokenOf(n) : '');
      const vars = isPart ? Object.entries(theme()[mode]).filter(([, c]) => valid(c)).map(([n, c]) => { const name = token(n) || nice(n); return `<button type="button" class="lab-opt" data-token="${E(n)}" data-color="${E(token(n) || c)}" data-name="${E(name.toLowerCase())}"><span class="lab-swatch" style="--c:${E(c)}"></span><span class="t">${E(name)}</span>${TDS.icon('Check', 16)}</button>`; }).join('') : '';
      const ramp = ([p, steps]) => `<div class="lab-ramp"><span>${E(p)}</span><div>${Object.entries(steps).map(([step, c]) => { const name = p === 'base' ? step : `${p}/${step}`; return `<button type="button" style="background:${E(c)}" data-color="${E(sys.primitives ? name : c)}" data-name="${E(name)}" aria-label="${E(name)}" title="${E(name)}"></button>`; }).join('')}</div></div>`;
      pop.innerHTML = `<div class="lab-custom"><div><input type="color" aria-label="Color picker"><input type="text" data-hex aria-label="Color value" spellcheck="false" autocomplete="off"></div>${isCustom ? '' : '<label>Opacity<input type="range" data-alpha min="0" max="100"><input type="number" data-alpha min="0" max="100" aria-label="Opacity percent">%</label>'}</div>`
        + (isCustom ? '' : `<input type="search" class="lab-find" data-find placeholder="Search variables" aria-label="Search variables"><div class="lab-vars"><h3>Palette</h3>${Object.entries(sys.palettes).map(ramp).join('')}${sys.outside ? `<h3>Not in system</h3>${Object.entries(sys.outside).map(ramp).join('')}` : ''}${vars && `<h3>Tokens</h3>${vars}`}</div>`);
      syncPop();
    }
    pop.style.minWidth = what === 'palette' || what === 'presets' ? `${btn.offsetWidth}px` : '220px';
    pop.showPopover();
    const r = btn.getBoundingClientRect(), h = pop.offsetHeight, w = pop.offsetWidth;
    pop.style.top = `${Math.max(8, Math.min(r.bottom + 4, innerHeight - h - 8))}px`;
    pop.style.left = `${Math.max(8, Math.min(what === 'reset' ? r.right - w : r.left, innerWidth - w - 8))}px`;
    const on = pop.querySelector('[aria-pressed="true"]'); on?.scrollIntoView({ block: what === 'color' ? 'center' : 'nearest' }); (on || pop.querySelector('button:enabled') || pop.querySelector('[data-hex]')).focus();
  }
  // Renk penceresi açıkken panel yenilenir ama pencere ve odağı yerinde kalır.
  function drawKeep() { const top = $('#panel').scrollTop, t = popFor.dataset.target; drawTop(); drawPanel(); $('#panel').scrollTop = top; popFor = $(`[data-open="color"][data-target="${CSS.escape(t)}"]`); }

  // ---------- Dışa aktarma ----------
  function exportCss() {
    const { all } = state.parts, light = partSet('light'), dark = partSet('dark'), scope = sys.scope || { light: ':root:not(.dark) ', dark: '.dark ' };
    const own = singles().map((id) => { const say = (o, tag) => Object.entries(o).filter(([k]) => split(k)[0] === id).map(([k, v]) => `${split(k)[1]} ${v}${tag}`); return `   ${id.slice(4)}: ${[...say(all, ''), ...say(light, ' (light)'), ...say(dark, ' (dark)')].join(', ')}`; });
    const css = partCss(all, '', true) + partCss(light, scope.light, true, { ...all, ...light }) + partCss(dark, scope.dark, true, { ...all, ...dark });
    return sys.css(rawTheme(), state) + (css ? `\n/* Components */\n${css}` : '') + (own.length ? `\n/* Single buttons\n${own.join('\n')} */\n` : '');
  }

  // Figma JSON'u (DTCG): "bg/base" adı iç içe gruplara açılır. alias: başka koleksiyondaki değişkene adıyla bağ.
  function toJson(tokens) {
    const tree = {}, px = (value) => ({ value, unit: 'px' });
    const color = (c) => { const h = toHex(c), n = (i) => parseInt(h.slice(i, i + 2) || 'ff', 16) / 255; return { colorSpace: 'srgb', components: [n(1), n(3), n(5)].map((x) => Number(x.toFixed(4))), alpha: Number(n(7).toFixed(2)), hex: h.slice(0, 7) }; };
    const shadow = (css) => css.split(/,\s*(?![^(]*\))/).map((l) => { const [, x, y, blur, spread, c] = l.match(/^(\S+) (\S+) (\S+) (\S+) (.*)$/); return { color: color(c), offsetX: px(parseFloat(x)), offsetY: px(parseFloat(y)), blur: px(parseFloat(blur)), spread: px(parseFloat(spread)), inset: false }; });
    for (const t of tokens) {
      const keys = t.name.split('/'), last = keys.pop();
      keys.reduce((o, k) => (o[k] ||= {}), tree)[last] = t.color ? { $type: 'color', $value: color(t.color), ...(t.alias && { $extensions: { 'com.figma.aliasData': t.alias } }) }
        : t.shadow ? { $type: 'shadow', $value: shadow(t.shadow) } : { $type: 'dimension', $value: px(t.px) };
    }
    return JSON.stringify(tree, null, 2);
  }
  let out = { kind: 'css', file: 0 };
  const outputs = () => (out.kind === 'css' ? [{ label: 'CSS', file: 'theme.css', text: exportCss() }] : sys.figma(rawTheme(), state).map((f) => ({ ...f, text: toJson(f.tokens) })));
  function drawExport() {
    const files = outputs(), f = files[out.file], tab = (attr, on, text) => `<button type="button" ${attr} aria-pressed="${on}">${text}</button>`, off = f ? '' : ' disabled';
    $('#export').innerHTML = `<h2 id="export-title">Export theme</h2><div class="lab-outs"><div class="lab-seg" role="group" aria-label="Format">${tab('data-out="css"', out.kind === 'css', 'CSS')}${tab('data-out="figma"', out.kind === 'figma', 'Figma JSON')}</div></div>`
      + (files.length > 1 ? `<div class="lab-files" role="group" aria-label="File">${files.map((x, i) => tab(`data-file="${i}"`, i === out.file, E(x.label))).join('')}</div>` : '')
      + `<textarea readonly aria-label="${f ? E(f.file) : 'Empty'}">${E(f ? f.text : 'No token changes')}</textarea><div class="lab-dialog-foot"><button type="button" class="lab-btn" data-do="close">Close</button><button type="button" class="lab-btn" data-do="download"${off}>Download</button><button type="button" class="lab-btn lab-primary" data-do="copy"${off}>Copy</button></div>`;
  }

  const DO = {
    // Hazır tema ve Random sadece temayı değiştirir, parçalarda yapılanlar kalır.
    random() { commit(keepLocked(sys.random(state))); draw(); },
    undo: () => travel(past, future), redo: () => travel(future, past),
    pick: () => setPick(!picking),
    full: () => $('.lab-stage').requestFullscreen(),
    export() { out = { kind: 'css', file: 0 }; drawExport(); $('#export').showModal(); },
    download() {
      const { file, text } = outputs()[out.file], a = Object.assign(document.createElement('a'), { download: file, href: URL.createObjectURL(new Blob([text], { type: file.endsWith('.json') ? 'application/json' : 'text/css' })) });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
    close: () => $('#export').close(),
    async copy(btn) {
      const t = $('#export textarea');
      try { await navigator.clipboard.writeText(t.value); btn.textContent = 'Copied'; } catch { t.select(); btn.textContent = document.execCommand('copy') ? 'Copied' : 'Press ⌘C'; }
    },
  };

  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.do) DO[d.do](b);
    else if (d.out) { out = { kind: d.out, file: 0 }; drawExport(); $(`[data-out="${d.out}"]`).focus(); }
    else if (d.file) { out.file = Number(d.file); drawExport(); $(`[data-file="${d.file}"]`).focus(); }
    else if (d.tab) go(d.tab);
    else if (d.mode) { if (d.mode !== mode) setMode(d.mode); }
    else if (d.part) go('components', d.part);
    else if ('back' in d) { const id = open; go('components'); const el = $(`[data-part="${CSS.escape(id)}"]`); el?.scrollIntoView({ block: 'center' }); el?.focus({ preventScroll: true }); }
    else if (d.open) openPop(b);
    else if (d.type) { commit(set(['parts', 'all', `${open}.type`], d.type)); draw(); }
    else if (d.shadow) { commit(set(['parts', 'all', `${open}.shadow`], d.shadow)); draw(); }
    else if (d.lock) toggleLock(d.lock);
    else if (d.reset) erase((s) => clear(s, d.reset));
    else if (d.resetnum) erase((s) => d.resetnum.split(',').forEach((t) => clearNum(s, t)));
    else if (d.resetpart) erase((s) => { for (const o of Object.values(s.parts)) for (const k in o) if (split(k)[0] === d.resetpart) delete o[k]; });
    else if (d.resetall) { pop.hidePopover(); erase((s) => {
      // "Reset everything" kilitleri de açar; diğer ikisi kilitlilere dokunmaz.
      if (d.resetall === 'all') Object.assign(s, structuredClone(sys.initial), { parts: noParts(), locks: noLocks() });
      else if (d.resetall === 'theme') Object.assign(s, keepLocked(sys.initial));
      else for (const o of Object.values(s.parts)) for (const k in o) if (!s.locks.parts[split(k)[0]]) delete o[k];
    }); }
    else if (d.preset) { commit(keepLocked(sys.presets[d.preset].state)); pop.hidePopover(); draw(); }
    else if (d.project) { pop.hidePopover(); project = window.LAB_PROJECTS.find((p) => p.id === d.project); sys = window.LAB_SYSTEMS[project.system]; SHADOWS = sys.shadows; state = load(project.id); past = []; future = []; view.src = project.src; persist(); go('theme'); }
    else if (d.value) { const c = controls()[d.id]; commit(set(c.path, typeof c.value === 'number' ? Number(d.value) : d.value)); if (pop.matches(':popover-open')) pop.hidePopover(); draw(); }
    else if (d.color) { write(popFor.dataset.target, d.color); drawKeep(); syncPop(); }
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if ('find' in t.dataset) {
      const q = t.value.trim().toLowerCase();
      pop.querySelectorAll('[data-name]').forEach((b) => { b.hidden = !b.dataset.name.includes(q); });
      pop.querySelectorAll('.lab-ramp').forEach((r) => { r.hidden = !r.querySelector('button:not([hidden])'); });
    } else if ('hex' in t.dataset) {
      const to = popFor.dataset.target, v = parse(t.value, to);
      t.setAttribute('aria-invalid', String(!!t.value.trim() && !v));
      if (v) { write(to, v, `${mode}:${to}`); drawKeep(); syncPop(t); }
    } else if ('alpha' in t.dataset) {
      // Opaklık değişince renk palete bağlı kalamaz, elle girilmiş hex olur; %100'de rengin kendisi yazılır.
      if (t.value === '') return;
      const to = popFor.dataset.target, a = Math.round(Math.min(100, Math.max(0, Number(t.value))) * 255 / 100);
      write(to, (shown(to).slice(0, 7) || '#ffffff') + (a === 255 ? '' : a.toString(16).padStart(2, '0')), `${mode}:${to}`); drawKeep(); syncPop(t);
    } else if (t.dataset.num) {
      if (t.value === '' || Number.isNaN(Number(t.value))) return;
      writeNum(t.dataset.num, Math.min(Number(t.max), Math.max(Number(t.min), Number(t.value)))); drawTop();
    } else if (t.type === 'range') {
      const c = controls()[t.dataset.id]; commit(set(c.path, Number(t.value)), c.path.join());
      t.parentElement.querySelector('output').textContent = controls()[t.dataset.id].text; drawTop();
    } else if (t.type === 'color') {
      const to = popFor.dataset.target, a = shown(to).slice(7);
      write(to, t.value + (a === '00' ? '' : a), `${mode}:${to}`); drawKeep(); syncPop(t); // saydam yerden seçilen renk görünür başlasın
    } else if (t.dataset.target) {
      const to = t.dataset.target, v = parse(t.value, to);
      t.setAttribute('aria-invalid', String(!!t.value.trim() && !v));
      if (v) { write(to, v, `${mode}:${to}`); t.previousElementSibling.style.setProperty('--c', hexOf(v, mode)); drawTop(); }
    }
  });
  document.addEventListener('change', (e) => {
    const t = e.target; if (pop.contains(t)) { lastKey = ''; return; }
    if (!t.dataset.target && !t.dataset.num && t.type !== 'range') return;
    lastKey = '';
    if (t.dataset.num && !t.value) return erase((s) => clearNum(s, t.dataset.num));
    if (t.dataset.target && !t.value.trim() && edited(t.dataset.target)) return erase((s) => clear(s, t.dataset.target)); // boşaltmak = sıfırlamak
    draw();
  });

  // Üstüne gelinen renk veya parça sayfada çerçevelenir.
  let hoverT, hovered = null;
  function hover(el) {
    const key = el && (el.dataset.row || el.dataset.part); if (key === hovered) return;
    hovered = key; clearTimeout(hoverT);
    if (!key) return post('mark', {});
    hoverT = setTimeout(() => {
      if (el.dataset.part) return post('mark', { sel: partOf(key)?.sel });
      const [k, n] = target(key); if (k === 'custom') return post('mark', {}); if (k !== 'part') return post('mark', { name: n, value: k === 'size' && (n.startsWith('shadow-') ? '0 0 0 9px #01fe02' : '37px') });
      const p = partOf(split(n)[0]), q = p.props.find((x) => x[0] === split(n)[1]); post('mark', { sel: (q && q[2]) || p.sel });
    }, 180);
  }
  $('#panel').addEventListener('mouseover', (e) => hover(pop.matches(':popover-open') ? null : e.target.closest('[data-row], [data-part]')));
  $('#panel').addEventListener('mouseleave', () => hover(null));
  $('#panel').addEventListener('click', () => { hovered = null; clearTimeout(hoverT); post('mark', {}); }, true); // seçerken çerçeve rengi kapatmasın

  // Compare: basılı tutulduğu sürece başlangıç teması görünür.
  let holding = false;
  const hold = (on) => { if (on !== holding) { holding = on; peek(on); } };
  document.addEventListener('pointerdown', (e) => { if (e.target.closest('[data-hold]')) hold(true); });
  for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, () => hold(false));
  window.addEventListener('blur', () => hold(false));
  document.addEventListener('keydown', (e) => {
    if ([' ', 'Enter'].includes(e.key) && e.target.closest?.('[data-hold]')) hold(true);
    if (e.key === 'Escape' && picking) setPick(false);
  });
  document.addEventListener('keyup', () => hold(false));

  window.addEventListener('message', (e) => {
    if (e.source !== view.contentWindow || !e.data) return;
    const d = e.data;
    if (d.type === 'theme-lab:ready') { picking = false; send(); watch(); drawTop(); }
    if (d.type === 'theme-lab:mode' && ['light', 'dark'].includes(d.mode)) setMode(d.mode);
    if (d.type === 'theme-lab:values' && tab === 'components') { feeds = d.feeds; fresh(d.values); }
    if (d.type === 'theme-lab:snapped') snapped(d);
    if (d.type === 'theme-lab:picked') {
      picking = false;
      const id = d.button ? `btn:${d.button}` : d.id;
      if (id && partOf(id)) { go('components', id); post('mark', { sel: partOf(id).sel, label: partOf(id).name, flash: true }); } else drawTop();
    }
  });

  document.documentElement.dataset.theme = mode;
  draw();
  view.src = project.src;
})();
