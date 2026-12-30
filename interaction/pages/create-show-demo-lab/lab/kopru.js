// Projeyi lab'e bağlar: lab'den gelen renkleri, parça stillerini ve buton tiplerini sayfaya uygular; seçilen parçayı ve gerçek renkleri lab'e bildirir.
// Lab'in dışında açılınca hiçbir şey yapmaz. Yeni bir proje bağlamak için sayfasına bu dosyayı eklemek yeter.
(function () {
  if (window.parent === window) return;
  const root = document.documentElement;
  const say = (type, data) => window.parent.postMessage({ type: `theme-lab:${type}`, ...data }, '*');
  const node = (tag, css) => { const n = root.appendChild(document.createElement(tag)); n.style.cssText = css; return n; };
  const partCss = document.head.appendChild(document.createElement('style'));
  let names = [], mode, buttons = {}, watch = [], pickParts = [];

  // Renkler anında değişsin: hover geçişleri tema değişirken yarı yolda karışık renk göstermesin.
  const still = () => document.head.appendChild(Object.assign(document.createElement('style'), { textContent: '*, ::before, ::after { transition: none !important; }' }));

  // Tek bir butonun adı: yazısı, yoksa aria-label'ı. Rakamlı kelimeler atılır ("Copy PG123" → "Copy"): tablodaki aynı butonlar birlikte değişir.
  const nameOf = (b) => { const clean = (s) => (s || '').replace(/\S*\d\S*/g, '').trim(); return clean((b.querySelector('.tds-button-label') || b).textContent) || clean(b.getAttribute('aria-label')) || `Number (${b.dataset.variant})`; };
  // Sayfa kendini yeniden çizdikçe butonların adı ve seçilen tipi yeniden işlenir.
  function dress() {
    document.querySelectorAll('.tds-button').forEach((b) => {
      if (!b.dataset.labType) { b.dataset.labType = b.dataset.variant; b.dataset.labKey = nameOf(b); }
      const v = buttons[b.dataset.labKey] || b.dataset.labType;
      if (b.dataset.variant !== v) b.dataset.variant = v;
    });
  }
  // İç gölgeyle çizilen çizginin rengi: "rgb(…) 0px 0px 0px 1px inset, …"
  const edgeOf = (shadow) => (shadow.match(/((?:rgba?|color)\([^)]*\))[^,(]*inset/) || [])[1] || 'transparent';
  // Köşe ve çizgi kalınlığı: aynı parçanın örnekleri farklıysa (ör. buton boyları) değer okunmaz, kilit onları eşitlemesin.
  const SIZE = {
    radius: (c) => c.borderTopLeftRadius,
    width: (c) => `${Math.max(...['Top', 'Right', 'Bottom', 'Left'].map((d) => parseFloat(c[`border${d}Width`])))}px`,
    'edge-width': (c) => (c.boxShadow.match(/([\d.]+px) inset/) || [])[1] || '0px',
  };
  const size = (w) => { const all = new Set([...document.querySelectorAll(w.sel)].map((el) => SIZE[w.css](getComputedStyle(el)))), [v] = all; return all.size === 1 && !v.includes('%') ? v : null; };
  // Çizgi sadece altta ya da sağda olabilir: rengi, gerçekten çizilen kenardan okunur.
  const lineOf = (c) => c[`border${['Top', 'Right', 'Bottom', 'Left'].find((d) => parseFloat(c[`border${d}Width`])) || 'Top'}Color`];
  // Hover rengi ekrandan okunamaz, stil dosyasındaki :hover kuralından bulunur. Son kural kazanır.
  // İç içe yazılmış kurallarda (&:hover) seçici üst kuralla birleştirilir.
  const rules = (list, parent = '') => [...list].flatMap((r) => { const sel = r.selectorText ? (parent ? r.selectorText.replace(/&/g, `:is(${parent})`) : r.selectorText) : parent; return [...(r.style && sel ? [[sel, r.style]] : []), ...(r.cssRules ? rules(r.cssRules, sel) : [])]; });
  function hoverVar(sel) {
    const els = [...document.querySelectorAll(sel)].slice(0, 20); let found = '';
    for (const [name, style] of [...document.styleSheets].flatMap((s) => { try { return rules(s.cssRules); } catch { return []; } })) {
      const bg = name.includes(':hover') && (style.background || style.backgroundColor); if (!bg) continue;
      const at = name.replace(/:hover/g, '').replace(/:not\((:disabled|\[data-state\]|\[aria-disabled="true"\])\)/g, ''); // ekrandaki tek buton pasif olabilir
      if (els.some((el) => { try { return el.matches(at); } catch { return false; } })) found = (bg.match(/^var\(--([\w-]+)\)$/) || [])[1] || '';
    }
    return found;
  }
  const measure = (items) => Object.fromEntries(items.map((w) => { const el = document.querySelector(w.sel); return [w.key, !el ? null : SIZE[w.css] ? size(w) : w.css === 'type' ? el.dataset.variant : w.css === 'edge' ? edgeOf(getComputedStyle(el).boxShadow) : w.css === 'borderTopColor' ? lineOf(getComputedStyle(el)) : w.css === 'hover' ? hoverColor(w) : getComputedStyle(el)[w.css]]; }));
  // Her rengi besleyen değişken: bütün renk değişkenleri bir an için birbirinden farklı işaret renklerine çevrilir, parçada hangisi görünüyorsa odur.
  let feeds = {};
  function trace() {
    const colors = names.filter((n) => CSS.supports('color', root.style.getPropertyValue(n))), old = colors.map((n) => root.style.getPropertyValue(n)), s = still();
    const items = watch.filter((w) => !SIZE[w.css] && w.css !== 'type');
    colors.forEach((n, i) => root.style.setProperty(n, `rgb(1, ${i}, 2)`));
    const seen = measure(items);
    colors.forEach((n, i) => root.style.setProperty(n, old[i]));
    void getComputedStyle(document.body).color; setTimeout(() => s.remove(), 50);
    feeds = {};
    for (const { key } of items) if (seen[key]) { const m = seen[key].match(/^rgb\(1, (\d+), 2\)$/); feeds[key] = m ? colors[m[1]].slice(2) : ''; }
  }
  // fresh: tema ya da izlenen parça değişti. Onun dışında sadece ekrana yeni bir parça gelince yeniden bakılır.
  const hoverColor = (w) => { const n = hoverVar(w.sel); return n ? getComputedStyle(root).getPropertyValue(`--${n}`).trim() : null; };
  const values = (fresh) => { if (!watch.length) return; const now = measure(watch); if (fresh === true || Object.keys(now).some((k) => now[k] && !(k in feeds) && watch.some((w) => w.key === k && !SIZE[w.css] && w.css !== 'type'))) trace(); say('values', { values: now, feeds }); };

  // ---------- Çerçeveler ----------
  const layer = node('div', 'position:fixed;inset:0;z-index:2147483646;pointer-events:none;overflow:hidden');
  const catcher = node('div', 'position:fixed;inset:0;z-index:2147483645;cursor:crosshair;display:none');
  let fade;
  function frame(els, label) {
    clearTimeout(fade);
    layer.replaceChildren(...els.map((el) => {
      const r = el.getBoundingClientRect(), box = document.createElement('div');
      box.style.cssText = `position:absolute;box-sizing:border-box;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border:2px solid #2563eb;border-radius:4px`;
      return box;
    }));
    if (!label || !els.length) return;
    const r = els[0].getBoundingClientRect(), tag = layer.appendChild(document.createElement('div'));
    tag.textContent = label;
    tag.style.cssText = `position:absolute;left:${Math.max(0, r.left)}px;top:${r.top >= 22 ? r.top - 22 : Math.max(0, r.top)}px;padding:2px 8px;border-radius:4px;background:#2563eb;color:#fff;font:500 12px/18px Geist,system-ui,sans-serif;white-space:nowrap`;
    tag.style.left = `${Math.max(0, Math.min(r.left, innerWidth - tag.offsetWidth))}px`;
  }
  // Ekranda gerçekten görünenler: kayıp yapışkan başlığın altına girenler çerçevelenmez.
  const seen = (el) => {
    const r = el.getBoundingClientRect(), x = Math.max(0, r.left) / 2 + Math.min(innerWidth, r.right) / 2, y = Math.max(0, r.top) / 2 + Math.min(innerHeight, r.bottom) / 2;
    if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.right <= 0 || r.top >= innerHeight || r.left >= innerWidth || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const top = document.elementFromPoint(x, y);
    return !top || top === catcher || el.contains(top) || top.contains(el);
  };
  // Bir rengi kullanan yerler: değişken bir an için deneme rengine çevrilir, görünümü değişen elemanlar bulunur.
  function users(name, value) {
    const els = [...document.body.querySelectorAll('*')], prop = `--${name}`, old = root.style.getPropertyValue(prop), s = still();
    const look = () => els.map((el) => {
      const c = getComputedStyle(el), svg = el.tagName === 'svg', text = svg || [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) || el.matches('input, textarea');
      return [c.backgroundColor, c.boxShadow, value && c.borderRadius, ...['Top', 'Right', 'Bottom', 'Left'].map((d) => (parseFloat(c[`border${d}Width`]) ? c[`border${d}Color`] : '')), text ? c.color : ''].join();
    });
    const a = look(); root.style.setProperty(prop, value || '#01fe02'); const b = look();
    if (old) root.style.setProperty(prop, old); else root.style.removeProperty(prop);
    void getComputedStyle(document.body).color; setTimeout(() => s.remove(), 50);
    return els.filter((el, i) => a[i] !== b[i] && seen(el));
  }

  // ---------- Tıklayarak seçme ----------
  function hit(e) {
    catcher.style.display = 'none';
    let el = document.elementFromPoint(e.clientX, e.clientY);
    catcher.style.display = 'block';
    for (; el && el !== root; el = el.parentElement) {
      if (el.matches('.tds-button')) return { el, button: el.dataset.labKey, name: `${el.dataset.labKey} button` };
      const part = pickParts.find((p) => el.matches(p.sel));
      if (part) return { el, id: part.id, name: part.name };
    }
    return null;
  }
  function pick(parts) { pickParts = parts || []; catcher.style.display = parts ? 'block' : 'none'; if (!parts) frame([]); }
  catcher.addEventListener('mousemove', (e) => { const h = hit(e); frame(h ? [h.el] : [], h && h.name); });
  catcher.addEventListener('mouseleave', () => frame([]));
  // Sayfanın kendi "dışarı tıklandı" dinleyicileri çalışmasın: açık menü seçilebilsin.
  for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) window.addEventListener(type, (e) => {
    if (e.target !== catcher) return;
    e.stopImmediatePropagation(); e.preventDefault();
    if (type !== 'click') return;
    const h = hit(e); if (!h) return;
    pick(null); say('picked', { id: h.id, button: h.button });
  }, true);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && catcher.style.display === 'block') { e.stopImmediatePropagation(); pick(null); say('picked', {}); } }, true);

  let last;
  function wear(d) {
    names.forEach((n) => root.style.removeProperty(n));
    names = Object.keys(d.vars).map((n) => `--${n}`);
    names.forEach((n) => root.style.setProperty(n, d.vars[n.slice(2)]));
    partCss.textContent = d.css || ''; buttons = d.buttons || {};
    mode = root.dataset.theme = d.mode;
    dress();
  }
  const ON = {
    // Kilitlenen parçanın iki moddaki rengi: modlar ekrana çizilmeden sırayla giydirilip okunur, sonra eski hali döner.
    snap(d) {
      const s = still(), out = {};
      for (const l of d.looks) { wear(l); out[l.mode] = measure(d.items); }
      wear(last); void getComputedStyle(document.body).color; setTimeout(() => s.remove(), 50);
      say('snapped', { id: d.id, values: out });
    },
    apply(d) {
      const s = still();
      wear(d); if (!d.peek) last = d;
      void getComputedStyle(document.body).color;
      if (!d.peek) values(true);
      setTimeout(() => s.remove(), 50);
    },
    watch(d) { watch = d.items; dress(); values(true); },
    pick(d) { pick(d.parts); },
    mark(d) {
      const els = d.name ? users(d.name, d.value) : d.sel ? [...document.querySelectorAll(d.sel)].filter(seen) : [];
      frame(els, d.label);
      if (d.flash) fade = setTimeout(() => frame([]), 1200);
    },
  };
  window.addEventListener('message', (e) => {
    if (e.source !== window.parent || !e.data || typeof e.data.type !== 'string') return;
    const act = e.data.type.replace('theme-lab:', '');
    if (Object.hasOwn(ON, act)) ON[act](e.data);
  });
  let later;
  new MutationObserver(() => { dress(); clearTimeout(later); later = setTimeout(values, 120); }).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(() => {
    if (root.dataset.theme === mode) return;
    mode = root.dataset.theme;
    say('mode', { mode });
  }).observe(root, { attributeFilter: ['data-theme'] });
  window.addEventListener('scroll', () => frame([]), { capture: true, passive: true });
  root.addEventListener('mouseleave', () => setTimeout(values, 250)); // fare sayfadan çıkınca hover rengi yerine asıl renk okunur
  dress();
  say('ready');
})();
