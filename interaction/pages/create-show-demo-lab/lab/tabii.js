// tabii renk sistemi. Veri tokens/ klasöründen gelir (TDS_TOKENS, build.mjs koyar): anlamlı token'lar ham palete bağlıdır, lab bu bağı korur.
// Token değeri ya palet adıdır ("gray/50") ya da elle girilen hex (#17171780 = %50 saydam).
// Sistemde olmayan paletler: Tailwind'inkiler (paletler.js) ve elle verilen renkten üretilenler (custom-base, custom-primary). Kullanılınca lab ve Export bunu söyler.
(function () {
  const T = window.TDS_TOKENS, TW = window.LAB_PALETTES, { lightness, ramp, moveShadow } = window.LAB_KIT, MODES = ['light', 'dark'];
  const paths = Object.keys(T.light), cssName = (p) => p.replace(/\//g, '-');
  const varOf = Object.fromEntries(paths.map((p) => [p, cssName(p)])), nameOf = Object.fromEntries(paths.map((p) => [cssName(p), p]));
  const STEPS = ['white', 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950, 'black'];
  const palettes = { base: {} };
  for (const [n, hex] of Object.entries(T.primitives)) { const [p, step] = n.split('/'); if (step) (palettes[p] ||= {})[step] = hex; else palettes.base[n] = hex; }
  const outside = Object.fromEntries(Object.entries(TW).filter(([p]) => !palettes[p]));
  const flat = (set) => Object.fromEntries(Object.entries(set).flatMap(([p, steps]) => Object.entries(steps).map(([n, hex]) => [`${p}/${n}`, hex])));
  const primitives = { ...T.primitives, ...flat(outside) };
  const isGrey = (p) => ['neutral', 'gray', 'slate', 'zinc', 'stone', 'mauve', 'olive', 'mist', 'taupe'].includes(p), GREYS = Object.keys(palettes).filter(isGrey), HUES = Object.keys(palettes).filter((p) => p !== 'base' && !isGrey(p));
  const moreGreys = Object.keys(outside).filter(isGrey), moreHues = Object.keys(outside).filter((p) => !isGrey(p));

  // Elle verilen renkten palet: açıklıklar bizim neutral ve blue paletlerimizden alınır.
  const made = {};
  const custom = (s, key) => (made[key + s.custom[key]] ||= ramp(s.custom[key], palettes[key === 'base' ? 'neutral' : 'blue']));
  const customOf = (s) => Object.fromEntries(['base', 'primary'].filter((k) => s.custom[k]).map((k) => [`custom-${k}`, custom(s, k).colors]));
  const all = (s) => ({ ...primitives, ...flat(customOf(s)) });

  const ref = (p, i) => (typeof STEPS[i] === 'number' ? `${p}/${STEPS[i]}` : STEPS[i]);
  const indexOf = (r) => STEPS.findIndex((s) => String(s) === r.split('/').pop());
  const SURFACES = ['bg/surface', 'bg/base', 'bg/subtle', 'bg/raised'], RANGE = { light: [0, 4], dark: [8, 12] };
  const LINE = 'border/default', LINE_RANGE = { light: [2, 6], dark: [6, 10] }, WIDTH = 'border-width-default';
  // Ana renk değişince hover ve pressed, action/danger'daki gibi birer ton koyulaşır. Koyu modda butonun yazısı da koyudur, o yüzden daha açık tondan başlar.
  const PRIMARY = ['action/primary/default', 'action/primary/hover', 'action/primary/pressed'], SHADE = { light: 7, dark: 5 };
  // Elle verilen ana renk açık modda aynen kullanılır.
  const shadeOf = (s, m) => s[m].primary ?? (s.primary !== 'custom-primary' ? SHADE[m] : m === 'light' ? indexOf(custom(s, 'primary').step) : Math.min(SHADE.dark, indexOf(custom(s, 'primary').step)));
  const RADII = Object.keys(T.radius).filter((k) => !['none', 'full'].includes(k)); // tam yuvarlak ve sıfır köşe ölçeklenmez
  // sizes: tek tek değiştirilen köşe ("rounded-md") ve gölge konumu ("shadow-lg.x"). radius: köşe ölçeği (%), border: çizgi kalınlığı (px).
  const initial = { base: 'neutral', primary: 'default', custom: { base: null, primary: null }, radius: 100, border: 1, sizes: {}, light: {}, dark: {}, overrides: { light: {}, dark: {} } };

  const sizes = (s) => ({
    ...Object.fromEntries(RADII.map((k) => [`rounded-${k}`, `${s.sizes[`rounded-${k}`] ?? Math.round((T.radius[k] * s.radius) / 100)}px`])),
    [WIDTH]: `${s.border}px`,
    ...Object.fromEntries(Object.entries(T.shadows).map(([k, css]) => { const n = `shadow-${k}`, [x, y] = window.LAB_KIT.offset(css), nx = s.sizes[`${n}.x`] ?? x, ny = s.sizes[`${n}.y`] ?? y; return [n, nx === x && ny === y ? css : moveShadow(css, nx, ny)]; })),
  });
  // Her token'ın değeri: palet adı ya da hex; ölçüler px.
  const raw = (s) => Object.fromEntries(MODES.map((m) => {
    const v = Object.fromEntries(paths.map((p) => { const t = T[m][p]; return [cssName(p), t.ref ? t.ref.replace(/^neutral\//, `${s.base}/`) : t.hex]; }));
    for (const p of [...SURFACES, LINE]) if (s[m][cssName(p)] != null) v[cssName(p)] = ref(s.base, s[m][cssName(p)]);
    if (s.primary !== 'default') PRIMARY.forEach((p, i) => { v[cssName(p)] = ref(s.primary, Math.min(11, shadeOf(s, m) + i)); });
    return [m, { ...v, ...sizes(s), ...s.overrides[m] }];
  }));
  const build = (s) => { const r = raw(s), prim = all(s); for (const m of MODES) for (const n in r[m]) r[m][n] = prim[r[m][n]] || r[m][n]; return r; };

  const preset = (name, patch) => ({ name, state: { ...structuredClone(initial), ...patch } });
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const between = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const title = (t) => t[0].toUpperCase() + t.slice(1);
  const group = {};
  for (const p of paths) (group[p.slice(0, p.lastIndexOf('/'))] ||= []).push(cssName(p)); // "action/primary" → default, hover, pressed

  // ---------- Dışa aktarma ----------
  const was = raw(initial);
  const changed = (now, m) => paths.filter((p) => now[m][cssName(p)] !== was[m][cssName(p)]);
  const newSizes = (now) => Object.keys(sizes(initial)).filter((n) => now.light[n] !== was.light[n]);
  // Kullanılan ama Figma'da olmayan paletler
  const missing = (now) => [...new Set(MODES.flatMap((m) => changed(now, m).map((p) => now[m][cssName(p)])).filter((v) => !v.startsWith('#') && !(v in T.primitives)).map((v) => v.split('/')[0]))];

  window.LAB_SYSTEMS = { ...window.LAB_SYSTEMS, tabii: {
    name: 'tabii', tab: 'Tokens', initial, raw, build, varOf, primitives, palettes, outside, all,
    isOutside: (v) => !!v && !v.startsWith('#') && /\//.test(v) && !(v in T.primitives) && !(v in varOf),
    label: (n) => (nameOf[n] || n).split('/').pop(),
    shadows: { none: ['None', 'none'], ...Object.fromEntries(Object.keys(T.shadows).map((k) => [k, [k.toUpperCase(), `var(--shadow-${k})`]])) },
    edge: 'var(--border-default)', // çizgiler bizde border değil, iç gölgedir
    ink: '--text-primary',
    scope: { light: ':root:not([data-theme="dark"]) ', dark: '[data-theme="dark"] ' },
    presets: [preset('tabii', {}), preset('Gray', { base: 'gray' }), ...HUES.map((h) => preset(title(h), { primary: h }))],
    controls(s, mode) {
      const sets = { ...palettes, ...outside, ...customOf(s) };
      const strip = (p) => [200, 400, 600, 800].map((n) => sets[p][n]);
      const opt = (p) => ({ value: p, label: p.startsWith('custom') ? 'Custom' : title(p), colors: strip(p), outside: !palettes[p] });
      const shade = (key, label, p, now, [min, max]) => ({ type: 'shade', path: [mode, key], label, value: now, text: ref(p, now), options: Array.from({ length: max - min + 1 }, (_, i) => ({ value: min + i, label: ref(p, min + i), color: all(s)[ref(p, min + i)] })) });
      const tone = (p, range) => shade(cssName(p), p, s.base, s[mode][cssName(p)] ?? indexOf(T[mode][p].ref), range[mode]);
      const own = (key) => ({ type: 'custom', path: ['custom', key], name: key, label: 'Custom' });
      const greys = [...GREYS, ...moreGreys, ...(s.custom.base ? ['custom-base'] : [])];
      return [
        { title: 'Base color', items: [{ type: 'palette', path: ['base'], label: 'Base color', value: s.base, options: greys.map(opt) }, own('base')] },
        { title: 'Surfaces', items: SURFACES.map((p) => tone(p, RANGE)) },
        { title: 'Primary color', items: [{ type: 'hues', path: ['primary'], label: 'Primary color', value: s.primary, options: [{ value: 'default', label: 'Default', dot: build(initial)[mode]['action-primary-default'], colors: strip(s.base) }, ...[...HUES, ...moreHues].map(opt), ...(s.custom.primary ? [{ ...opt('custom-primary'), dot: s.custom.primary }] : [])] }, own('primary'),
          ...(s.primary === 'default' ? [] : [shade('primary', 'Shade', s.primary, shadeOf(s, mode), [1, 11])])] },
        { title: 'Border', items: [tone(LINE, LINE_RANGE), { type: 'range', path: ['border'], label: 'Width', value: s.border, min: 0, max: 4, step: 0.5, text: `${s.border}px` }] },
        { title: 'Radius', sizes: 'rounded-', items: [{ type: 'range', path: ['radius'], label: 'Scale', value: s.radius, min: 0, max: 300, step: 25, text: `${s.radius}%` }] },
      ];
    },
    swatches: ['bg-base', 'action-primary-default', 'bg-subtle', 'border-default'],
    groups: Object.entries(group),
    sizes: [['radius', RADII.map((k) => `rounded-${k}`)], ['shadow', Object.keys(T.shadows).map((k) => `shadow-${k}`)]],
    // Sistemdeki ve sistemde olmayan paletlerden seçer; bazen de rastgele bir renkten yepyeni palet üretir.
    random() {
      const s = structuredClone(initial), hex = (h, c, l) => { const f = (n) => { const k = (n + h / 30) % 12, a = c * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`; };
      s.base = pick([...GREYS, ...moreGreys]); s.primary = pick(['default', ...HUES, ...moreHues]);
      if (Math.random() < 0.25) { s.custom.base = hex(between(0, 359), 0.12, 0.45); s.base = 'custom-base'; }
      if (Math.random() < 0.35) { s.custom.primary = hex(between(0, 359), 0.75, 0.45); s.primary = 'custom-primary'; }
      s.light = { 'bg-surface': between(0, 1), 'bg-base': between(0, 2), 'bg-subtle': between(2, 3), 'border-default': 3 };
      s.dark = { 'bg-surface': between(10, 12), 'bg-base': between(10, 12), 'bg-subtle': between(8, 9), 'border-default': between(8, 9) };
      if (s.primary !== 'default') {
        // Buton yazısı beyazdır: sarı gibi açık renklerde daha koyu tondan başlanır.
        const light = Math.max(between(6, 8), STEPS.findIndex((n, i) => i > 0 && i < 12 && lightness(all(s)[ref(s.primary, i)]) < 0.64));
        s.light.primary = Math.min(light, 9); s.dark.primary = between(4, 5);
      }
      s.radius = pick([0, 50, 100, 150, 200]); s.border = pick([1, 1, 1, 1.5, 2]);
      return s;
    },
    // Sadece değişen token'lar: CSS değişkeni, yanında Figma'daki adı ve eski → yeni değer.
    css(now, s) {
      const prim = all(s), line = (n, value, note) => `  --${n}: ${value}; /* ${note} */`;
      const block = (m, sel) => {
        const lines = changed(now, m).map((p) => { const n = cssName(p), v = now[m][n]; return line(n, prim[v] || v, `${p}: ${was[m][n]} → ${v}`); });
        if (m === 'light') for (const n of newSizes(now)) lines.push(line(n, now[m][n], n.startsWith('shadow-') ? 'x, y changed' : `${was[m][n]} → ${now[m][n]}`));
        return lines.length ? `${sel} {\n${lines.join('\n')}\n}\n` : '';
      };
      const lost = missing(now);
      return (lost.length ? `/* Not primitives in Figma yet: ${lost.join(', ')} */\n` : '') + block('light', ':root') + block('dark', '[data-theme="dark"]') || '/* No token changes */\n';
    },
    // Figma'nın "Import mode" JSON'u: her mod ayrı dosya, sadece değişenler. Token'lar Primitives'teki değişkene adıyla bağlanır.
    figma(now, s) {
      const prim = all(s), names = paths.filter((p) => MODES.some((m) => now[m][cssName(p)] !== was[m][cssName(p)])), sets = { ...outside, ...customOf(s) };
      const mode = (m) => names.map((name) => { const v = now[m][cssName(name)]; return { name, color: prim[v] || v, alias: prim[v] && { targetVariableName: `Colors/${v}`, targetVariableSetName: 'Primitives' } }; });
      const px = newSizes(now).filter((n) => !n.startsWith('shadow-')).map((n) => ({ name: n === WIDTH ? 'Border/border-width/border' : `Border/border-radius/${n}`, px: parseFloat(now.light[n]) }));
      const added = missing(now).flatMap((p) => Object.entries(sets[p]).map(([step, color]) => ({ name: `Colors/${p}/${step}`, color })));
      const shadows = newSizes(now).filter((n) => n.startsWith('shadow-')).map((n) => ({ name: `Shadow/${n}`, shadow: now.light[n] }));
      return [{ label: 'Primitives', file: 'primitives.json', tokens: [...added, ...px] }, { label: 'Light Mode', file: 'themes.light.json', tokens: mode('light') }, { label: 'Dark Mode', file: 'themes.dark.json', tokens: mode('dark') }, { label: 'Shadows', file: 'shadows.json', tokens: shadows }].filter((f) => f.tokens.length);
    },
  } };
})();
