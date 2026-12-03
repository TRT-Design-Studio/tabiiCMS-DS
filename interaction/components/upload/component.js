// Upload. State "Live" iken gerçekten çalışır; diğer state'ler tek tek gösterilir (aralarında da yumuşak geçilir).
// TEST: gerçek yükleme yapılmaz. Dosya tarayıcıdan çıkmaz, yükleme 3–4 saniyelik bir sayaçtır.
(function () {
  const ACCEPT = { 'image/png': 'PNG', 'image/jpeg': 'JPG', 'image/webp': 'WebP', 'image/gif': 'GIF', 'image/svg+xml': 'SVG', 'image/avif': 'AVIF' };
  const RATIOS = ['16:9', '21:9', '3:1', '3:2', '4:3', '5:4', '1:1', '4:5', '3:4', '2:3', '9:16'];
  const UPLOAD_MS = [3000, 4000];
  const num = (ratio) => { const [a, b] = ratio.split(':').map(Number); return a / b; };
  // AssetHQ'daki örnek görsel, alanın istediği oranda kırpılmış gelir.
  const sample = (ratio = '16:9') => { const h = Math.round(1920 / num(ratio)); return { url: 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="${h}" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice"><rect width="1920" height="1080" fill="#9bb8c9"/><circle cx="1440" cy="300" r="120" fill="#f4e3b5"/><path d="M0 820 520 360 900 760 1240 480 1920 900V1080H0Z" fill="#4f6f7f"/><path d="M0 940 700 700 1300 900 1920 780V1080H0Z" fill="#2f4853"/></svg>`), name: 'AssetHQ #48213', w: 1920, h, hq: true }; };
  const ILL = { default: 'Default', hover: 'Hover', 'drag-over': 'Drag Over', error: 'Error', disabled: 'Disabled', 'uploaded-drag-over': 'Drag Over', 'uploaded-drag-error': 'Error' };
  const $ = (el, s) => el.querySelector(s);
  const badge = (Tone, Label, Leading) => TDS.render('status', { Tone, Label, Leading, Size: 'Small', 'Show dot': false, 'Show icon': true });
  let shown = null; // sahnede son görünen zorlanmış state: yeni state'e oradan geçilir

  const paint = (el, s) => {
    el.dataset.state = s;
    if (ILL[s]) TDS.get('upload-illustration').set($(el, '.tds-upload-illustration'), ILL[s]);
  };

  TDS.register('upload', {
    defaults: { State: 'Live', Title: 'Drop files here or', 'Error Message': 'This file format is not supported', Progress: '50%', Actions: true, 'Show AssetHQ': true, 'Show Source': false, 'Show Fit / Fill': false, Ratio: '16:9' },
    render(p) {
      const live = p.State === 'Live';
      const next = live ? 'default' : TDS.slug(p.State);
      const from = !live && shown ? shown : next;
      shown = live ? null : next;
      const b = (Label, icon, act, State = 'Live') => TDS.render('button', { Variant: 'Secondary', Size: 'XSmall', State, Label, 'Icon Left': true, iconLeft: icon, attrs: `data-up="${act}"` });
      const dis = next === 'disabled' ? 'Disabled' : 'Live';
      const actions = p.Actions ? `<div class="tds-upload-actions">${p['Show AssetHQ'] ? b('AssetHQ', 'Folders', 'assethq', dis) : ''}${b('Upload', 'UploadSimple', 'browse', dis)}</div>` : '';
      // Ratio istenen orandır ve hep o yazar. Görsel başka orandaysa rozet sadece sarıya döner (sabit state'lerde Fit / Fill açıksa).
      const off = !live && p['Show Fit / Fill'] && /^uploaded/.test(next);
      // ikonlar: icon: 'Folders', icon: 'UploadSimple', icon: 'Eye', icon: 'Crop', icon: 'Trash', icon: 'X', icon: 'FrameCorners'
      const html = `<div class="tds-upload" role="group" aria-label="Image upload" data-state="${from}" data-ratio="${TDS.esc(p.Ratio)}"${live ? ' data-live' : ` data-next="${next}"`} data-pg-fluid="${/max (\d+)/.exec(TDS.spec('upload', 'Sizes', 'part', 'Container').size)[1]}">`
        + `<div class="tds-upload-layer tds-upload-media"${live ? '' : ` data-fit="fit"`}>${TDS.render('image', {})}</div>`
        + `<div class="tds-upload-layer tds-upload-overlay"><div class="tds-upload-overlay-actions">${b('View', 'Eye', 'view')}<span data-tds-tooltip="Crop isn't part of this test">${b('Crop', 'Crop', 'crop')}</span>${TDS.render('icon-button', { Variant: 'Secondary', Size: 'XSmall', Icon: 'Trash', label: 'Delete image' }).replace('<button', '<button data-up="delete"')}</div></div>`
        + `<div class="tds-upload-layer tds-upload-empty">${TDS.render('upload-illustration', { State: ILL[from] || 'Default' })}<div class="tds-upload-titles"><span data-title="default">${TDS.esc(p.Title)}</span><span data-title="drag-over">Release to upload</span><span data-title="error">${TDS.esc(p['Error Message'])}</span><span data-title="replace">Release to replace</span></div>${actions}</div>`
        + `<div class="tds-upload-layer tds-upload-uploading"><span class="tds-upload-loop-box">${TDS.render('upload-loop', {})}</span><span class="tds-upload-status"><span>Uploading</span><b>${TDS.esc(p.Progress)}</b></span><span class="tds-upload-cancel">${TDS.render('icon-button', { Variant: 'Ghost', Size: 'XSmall', Icon: 'X', label: 'Cancel upload' }).replace('<button', '<button data-up="cancel"')}</span>${TDS.render('progress-bar', { Value: parseInt(p.Progress, 10), label: 'Upload progress' })}</div>`
        + `<span class="tds-upload-source"${p['Show Source'] ? ' data-on' : ''}>${badge('Info', 'AssetHQ · #48213', 'Folders')}</span>`
        + `<span class="tds-upload-ratio">${badge(off ? 'Warning' : 'Neutral', p.Ratio, 'FrameCorners')}</span>`
        + `<span class="tds-upload-fit"${p['Show Fit / Fill'] ? ' data-on' : ''}>${TDS.render('tabs', { Type: 'Segmented', Labels: 'Fit, Fill', Selected: 1, label: 'Image fit' })}</span>`
        + `<svg class="tds-upload-border" aria-hidden="true"><rect/></svg><input type="file" accept="${Object.keys(ACCEPT).join(',')}" tabindex="-1" aria-label="Choose an image"><span class="pg-sr" role="status" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"></span></div>`;
      if (!live && from !== next) setTimeout(() => requestAnimationFrame(() => { const el = document.querySelector('.tds-upload[data-next]'); if (el) { void el.offsetWidth; paint(el, el.dataset.next); } }));
      return html;
    },
  });

  // ---------- Live ----------
  // el._up: { base: default | error | uploading | uploaded, hover, drag: null | 'ok' | 'bad', img }
  const S = (el) => (el._up ||= { base: 'default', hover: false, drag: null, img: null });
  const sync = (el) => {
    const u = S(el); let s = u.base;
    if (u.base !== 'uploading') {
      if (u.drag) s = u.img ? (u.drag === 'ok' ? 'uploaded-drag-over' : 'uploaded-drag-error') : (u.drag === 'ok' ? 'drag-over' : 'error');
      else if (u.hover && (s === 'default' || s === 'uploaded')) s = s === 'default' ? 'hover' : 'uploaded-hover';
    }
    if (el.dataset.state !== s) paint(el, s);
    el.toggleAttribute('data-dragging', !!u.drag);
  };
  const say = (el, t) => { $(el, '[role="status"]').textContent = t; };
  const allowed = (type) => type in ACCEPT;
  // Sürüklerken tarayıcı dosyanın sadece türünü verir. Liste boş gelirse (bazı Safari sürümleri) karar bırakınca verilir.
  const dragKind = (dt) => { const f = [...(dt.items || [])].filter((i) => i.kind === 'file'); return f.every((i) => allowed(i.type)) ? 'ok' : 'bad'; };
  const isFile = (e) => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  const zone = (e) => (e.target.closest ? e.target.closest('.tds-upload[data-live]') : null);

  // data-keep: sayfa görselin adresini kendi saklıyor (ör. demoda Cancel eski görsele döner), adres silinmez.
  const release = (el, img) => { if (img && img.url.startsWith('blob:') && !('keep' in el.dataset)) URL.revokeObjectURL(img.url); };
  // Sayfa değişikliği el üzerindeki "tds-upload-change" olayından öğrenir: detail.img (silinince null).
  const changed = (el) => el.dispatchEvent(new CustomEvent('tds-upload-change', { bubbles: true, detail: { img: S(el).img } }));
  const reject = (el) => {
    const u = S(el); clearTimeout(u.timer);
    say(el, $(el, '[data-title="error"]').textContent);
    if (!u.img) { u.drag = null; u.base = 'error'; sync(el); return; }
    // Görsel varken hata kısa süre üstte kalır, görsel yerinde durur.
    u.drag = 'bad'; sync(el); u.timer = setTimeout(() => { u.drag = null; sync(el); }, 1800);
  };
  const show = (el, img) => {
    const u = S(el); if (u.img !== img) release(el, u.img); u.img = img; u.base = 'uploaded';
    const r = img.w && img.h ? img.w / img.h : 16 / 9;
    const near = RATIOS.find((x) => { const [a, b] = x.split(':'); return Math.abs(a / b / r - 1) < 0.02; });
    const need = el.dataset.ratio; const match = Math.abs(num(need) / r - 1) < 0.02; const has = near || `${r.toFixed(2)}:1`;
    const media = $(el, '.tds-upload-media'); media.dataset.filled = ''; media.dataset.fit = 'fit';
    media.innerHTML = TDS.render('image', { Ratio: need, src: img.url, alt: img.name });
    media.dataset.box = num(need) >= 16 / 9 ? 'wide' : 'tall'; media.toggleAttribute('data-area', need !== '16:9'); // istenen alan, 16:9 çerçevenin içinde
    const badge = $(el, '.tds-upload-ratio .tds-status'); badge.dataset.tone = match ? 'neutral' : 'warning'; if (match) badge.removeAttribute('data-tds-tooltip'); else badge.dataset.tdsTooltip = `This image is ${has}`;
    $(el, '.tds-upload-source').toggleAttribute('data-on', !!img.hq);
    const fit = $(el, '.tds-upload-fit'); fit.toggleAttribute('data-on', !match); fit.innerHTML = TDS.render('tabs', { Type: 'Segmented', Labels: 'Fit, Fill', Selected: 1, label: 'Image fit' });
    say(el, match ? 'Image uploaded' : `Image uploaded. It is ${has}; this field needs ${need}`); sync(el);
  };
  const clear = (el) => {
    const u = S(el); release(el, u.img); u.img = null; u.base = 'default';
    const badge = $(el, '.tds-upload-ratio .tds-status'); badge.dataset.tone = 'neutral'; badge.removeAttribute('data-tds-tooltip');
    sync(el);
    setTimeout(() => { if (!u.img) { const m = $(el, '.tds-upload-media'); delete m.dataset.filled; delete m.dataset.box; delete m.dataset.area; m.innerHTML = TDS.render('image', {}); } }, 400);
  };
  const stop = (el) => { const u = S(el); cancelAnimationFrame(u.raf); release(el, u.next); u.next = null; u.base = u.img ? 'uploaded' : 'default'; say(el, 'Upload canceled'); sync(el); };
  const start = (el, url, name, hq) => {
    const u = S(el); clearTimeout(u.timer);
    const img = { url, name, hq }; u.next = img; u.drag = null; u.base = 'uploading';
    const probe = new Image(); let broken = false;
    probe.onload = () => { img.w = probe.naturalWidth; img.h = probe.naturalHeight; }; probe.onerror = () => { broken = true; }; probe.src = url;
    const ms = UPLOAD_MS[0] + Math.random() * (UPLOAD_MS[1] - UPLOAD_MS[0]); const t0 = performance.now();
    const bar = $(el, '.tds-progress-bar'); const pc = $(el, '.tds-upload-status > b');
    const tick = (t) => {
      const k = Math.max(0, Math.min(1, (t - t0) / ms)); const n = Math.round(k * 100);
      bar.firstElementChild.style.width = `${k * 100}%`; bar.setAttribute('aria-valuenow', n); pc.textContent = `${n}%`;
      if (k < 1) { u.raf = requestAnimationFrame(tick); return; }
      u.next = null;
      if (broken) { release(el, img); u.base = u.img ? 'uploaded' : 'default'; reject(el); } else { show(el, img); changed(el); }
    };
    tick(t0); say(el, `Uploading ${name}`); sync(el);
  };
  const take = (el, files) => { const f = [...files]; if (!f.length || !f.every((x) => allowed(x.type))) { reject(el); return; } start(el, URL.createObjectURL(f[0]), f[0].name); };

  // Sayfaların kullandığı kapı: hazır görseli yerleştirmek, taşınan alanın hover'ını düzeltmek ve örnek görsel.
  Object.assign(TDS.get('upload'), { sample, show, state: S, resync: (el) => { S(el).hover = el.matches(':hover'); sync(el); } });

  document.addEventListener('dragover', (e) => {
    if (!isFile(e)) return;
    e.preventDefault(); // alanın dışına bırakılan dosya sayfayı değiştirmesin
    const el = zone(e); const busy = el && S(el).base === 'uploading';
    document.querySelectorAll('.tds-upload[data-dragging]').forEach((o) => { if (o !== el) { S(o).drag = null; sync(o); } });
    if (!el || busy) { e.dataTransfer.dropEffect = 'none'; return; }
    const u = S(el); clearTimeout(u.timer); u.drag = dragKind(e.dataTransfer); e.dataTransfer.dropEffect = 'copy'; sync(el);
  });
  document.addEventListener('dragleave', (e) => { if (e.relatedTarget) return; document.querySelectorAll('.tds-upload[data-dragging]').forEach((o) => { S(o).drag = null; sync(o); }); });
  document.addEventListener('drop', (e) => {
    if (!isFile(e)) return;
    e.preventDefault(); const el = zone(e); if (!el || S(el).base === 'uploading') return;
    S(el).drag = null; take(el, e.dataTransfer.files);
  });
  document.addEventListener('change', (e) => { const el = e.target.matches && e.target.matches('.tds-upload input[type="file"]') && zone(e); if (!el) return; if (e.target.files.length) take(el, e.target.files); e.target.value = ''; });
  const hover = (on) => (e) => { const el = zone(e); if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return; S(el).hover = on; sync(el); };
  document.addEventListener('pointerover', hover(true)); document.addEventListener('pointerout', hover(false));
  document.addEventListener('focusin', (e) => { const el = zone(e); if (el && e.target.matches(':focus-visible')) { S(el).hover = true; sync(el); } });
  document.addEventListener('focusout', (e) => { const el = zone(e); if (el && !el.contains(e.relatedTarget) && !el.matches(':hover')) { S(el).hover = false; sync(el); } });
  // capture: Tabs tıklanınca kendini yeniden çizer, sekme ondan önce okunur.
  document.addEventListener('click', (e) => { const tab = e.target.closest && e.target.closest('.tds-upload[data-live] .tds-upload-fit [role="tab"]'); if (tab) tab.closest('.tds-upload').querySelector('.tds-upload-media').dataset.fit = tab.textContent.trim().toLowerCase(); }, true);
  document.addEventListener('click', (e) => {
    const el = zone(e); if (!el) return;
    const b = e.target.closest('[data-up]'); if (!b) return; const u = S(el);
    if (b.dataset.up === 'browse') $(el, 'input[type="file"]').click();
    else if (b.dataset.up === 'assethq') start(el, sample(el.dataset.ratio).url, 'AssetHQ #48213', true);
    else if (b.dataset.up === 'cancel') stop(el);
    else if (b.dataset.up === 'delete') { clear(el); changed(el); }
    else if (b.dataset.up === 'view' && u.img) window.open(u.img.url, '_blank', 'noopener');
  });
})();
