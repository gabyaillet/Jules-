/* Obtura Studio — interactions
   Une seule boucle d'animation, lectures puis écritures, pause hors écran. */
(function () {
  'use strict';

  const doc = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  /* ---------- Maquettes ---------- */
  const P = window.PREVIEWS || {};
  const NAMES = { vesper: 'Maison Vesper', noir: 'Atelier Noir', cadence: 'Cadence', sereno: 'Villa Sereno' };

  // Mosaïque du hero : chaque colonne contient ses tuiles deux fois (boucle sans couture)
  $$('[data-tiles]').forEach((track) => {
    const items = track.dataset.tiles.split(',').map((s) => s.split(':'));
    const one = items.map(([id, off]) =>
      `<div class="tile-pv" data-name="${NAMES[id]}" style="--off:${off}"><div class="pv-host" data-pv="${id}"></div></div>`).join('');
    track.innerHTML = one + one;
  });
  if (window.renderPreviews) window.renderPreviews();

  // Capsule du titre « Catalogue »
  const capTrack = $('[data-capsule-track]');
  if (capTrack) {
    const imgs = ['vesper-hero', 'noir-1', 'sereno-hero', 'vesper-p3', 'noir-3', 'sereno-2', 'vesper-p2', 'noir-2']
      .map((n) => `<img src="img/${n}.webp" alt="" loading="lazy" decoding="async">`).join('');
    capTrack.innerHTML = imgs + imgs;
  }

  /* ---------- Découpage des textes ---------- */
  function splitChars(el, lineIndex) {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    let i = 0;
    el.innerHTML = text.split(' ').map((w) =>
      `<span class="word" aria-hidden="true">${Array.from(w).map((c) =>
        `<span class="ch" style="--i:${i++};--l:${lineIndex || 0}">${c}</span>`).join('')}</span>`
    ).join(' ');
    return $$('.ch', el);
  }
  $$('[data-split]').forEach((el, l) => splitChars(el, l));
  const splitScroll = $$('[data-split-scroll]').map((el) => ({ el, chars: splitChars(el) }));
  const brandLetters = [];
  $$('[data-letters]').forEach((el) => brandLetters.push(...splitChars(el)));

  // Mots révélés au défilement (on garde les <em>)
  const wordBlocks = $$('[data-words]').map((el) => {
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
            else { const s = document.createElement('span'); s.className = 'w-reveal'; s.textContent = part; frag.appendChild(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    return { el, words: $$('.w-reveal', el) };
  });

  /* ---------- Défilement adouci (ordinateur seulement) ---------- */
  let lenis = null;
  if (!reduced && finePointer && innerWidth >= 1024 && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1 });
  }

  function scrollToEl(target) {
    if (!target) return;
    const offset = target.id === 'top' ? 0 : -8;
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
    else {
      const y = target.getBoundingClientRect().top + scrollY + offset;
      scrollTo({ top: target.id === 'top' ? 0 : y, behavior: reduced ? 'auto' : 'smooth' });
    }
  }

  /* ---------- Menu téléphone ---------- */
  const burger = $('.nav__burger');
  const menu = $('#menu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', !open);
    document.body.classList.toggle('is-locked', open);
  }
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));

  // Liens internes
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-buy') || a.hasAttribute('data-live-buy')) return;
    const id = a.getAttribute('href').slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    if (menu.classList.contains('is-open')) setMenu(false);
    scrollToEl(target);
  });

  /* ---------- Arrivée ---------- */
  const intro = $('.intro');
  function ready() {
    doc.classList.add('is-ready');
  }
  if (reduced) { intro.classList.add('is-done'); ready(); }
  else {
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1400))]).then(() => {
      setTimeout(() => {
        intro.classList.add('is-leaving');
        setTimeout(ready, 380);
        setTimeout(() => intro.classList.add('is-done'), 1250);
      }, 650);
    });
  }

  /* ---------- Mosaïque : pause hors écran + profondeur à la souris ---------- */
  const mosaic = $('[data-mosaic]');
  const cols = $$('.mosaic__col', mosaic).map((el) => ({ el, d: parseFloat(el.dataset.depth) || 1, x: 0, y: 0 }));
  let mouseX = 0, mouseY = 0;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => mosaic.classList.toggle('is-paused', !en.isIntersecting)).observe(mosaic);
  }
  if (finePointer && !reduced) {
    addEventListener('pointermove', (e) => {
      mouseX = e.clientX / innerWidth - 0.5;
      mouseY = e.clientY / innerHeight - 0.5;
    }, { passive: true });
  }

  /* ---------- Curseur ---------- */
  const cursor = $('.cursor');
  const cur = { x: -100, y: -100, tx: -100, ty: -100 };
  if (finePointer && !reduced) {
    doc.classList.add('has-cursor');
    addEventListener('pointermove', (e) => {
      cur.tx = e.clientX; cur.ty = e.clientY;
      cursor.classList.add('is-on');
      const t = e.target.closest && e.target.closest('a, button, label, select, [data-live]');
      cursor.classList.toggle('is-link', !!t);
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
  }

  /* ---------- Boutons aimantés ---------- */
  if (finePointer && !reduced) {
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.22}px, ${dy * 0.32}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Cartes : bordure lumineuse qui suit la souris ---------- */
  $$('.card__media').forEach((m) => {
    m.addEventListener('pointermove', (e) => {
      const r = m.getBoundingClientRect();
      m.style.setProperty('--mx', `${e.clientX - r.left}px`);
      m.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Filtres ---------- */
  const filters = $('[data-filters]');
  const pill = $('.filters__pill', filters);
  const grid = $('[data-cards]');
  const cards = $$('.card', grid);
  let filtering = false;

  function movePill(btn, pillEl) {
    pillEl.style.width = `${btn.offsetWidth}px`;
    pillEl.style.transform = `translate(${btn.offsetLeft}px, ${btn.offsetTop}px)`;
  }
  const activeFilter = () => $('button.is-active', filters);

  filters.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn || btn.classList.contains('is-active') || filtering) return;
    $$('button', filters).forEach((b) => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-pressed', b === btn); });
    movePill(btn, pill);
    applyFilter(btn.dataset.filter);
  });

  function applyFilter(f) {
    filtering = true;
    const match = (c) => f === 'all' || c.dataset.cat === f;
    const outgoing = cards.filter((c) => !c.classList.contains('is-gone') && !match(c));
    const incoming = cards.filter((c) => c.classList.contains('is-gone') && match(c));
    const staying = cards.filter((c) => !c.classList.contains('is-gone') && match(c));
    outgoing.forEach((c) => c.classList.add('is-out'));
    setTimeout(() => {
      const first = new Map(staying.map((c) => [c, c.getBoundingClientRect()]));
      outgoing.forEach((c) => c.classList.add('is-gone'));
      incoming.forEach((c) => { c.classList.add('is-out'); c.classList.remove('is-gone'); });
      grid.classList.toggle('is-filtered', f !== 'all');
      staying.forEach((c) => {
        const a = first.get(c), b = c.getBoundingClientRect();
        const dx = a.left - b.left, dy = a.top - b.top;
        if (!dx && !dy) return;
        c.style.transition = 'none';
        c.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      void grid.offsetWidth;
      requestAnimationFrame(() => {
        staying.forEach((c) => { c.style.transition = 'transform .8s cubic-bezier(.22,1,.36,1)'; c.style.transform = ''; });
        incoming.forEach((c) => c.classList.remove('is-out'));
        setTimeout(() => { staying.forEach((c) => { c.style.transition = ''; }); filtering = false; }, 820);
        $('[data-empty]').hidden = cards.some(match);
        needsMeasure = true;
      });
    }, reduced ? 0 : 380);
  }

  /* ---------- Aperçu Live ---------- */
  const live = $('[data-live-modal]');
  const panel = $('.live__panel', live);
  const frame = $('[data-live-frame]');
  const stage = $('[data-live-stage]');
  const devPill = $('.live__pill', live);
  const liveBuy = $('[data-live-buy]');
  let liveId = null, lastFocus = null;

  function openLive(id, origin) {
    const p = P[id];
    if (!p) return;
    liveId = id;
    lastFocus = document.activeElement;
    frame.innerHTML = `<div class="pv-host">${p.html}</div>`;
    frame.classList.remove('is-mobile');
    $$('[data-device]', live).forEach((b) => { const on = b.dataset.device === 'desktop'; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', on); });
    $('[data-live-url]').textContent = `https://${p.url}`;
    $('span', liveBuy).textContent = `Acquérir — ${p.price}`;
    stage.scrollTop = 0;
    // La fenêtre s'ouvre depuis la carte
    live.style.visibility = 'visible';
    const pr = panel.getBoundingClientRect();
    const r = origin.getBoundingClientRect();
    panel.style.setProperty('--ct', `${Math.max(0, r.top - pr.top)}px`);
    panel.style.setProperty('--cl', `${Math.max(0, r.left - pr.left)}px`);
    panel.style.setProperty('--cr', `${Math.max(0, pr.right - r.right)}px`);
    panel.style.setProperty('--cb', `${Math.max(0, pr.bottom - r.bottom)}px`);
    void panel.offsetWidth;
    requestAnimationFrame(() => {
      live.classList.add('is-open');
      live.setAttribute('aria-hidden', 'false');
      requestAnimationFrame(() => {
        const btn = $('.live__devices button.is-active', live);
        if (btn && btn.offsetParent) movePill(btn, devPill);
      });
    });
    document.body.classList.add('is-locked');
    if (lenis) lenis.stop();
    setTimeout(() => $('[data-live-close]').focus({ preventScroll: true }), 300);
  }
  function closeLive(cb) {
    if (!live.classList.contains('is-open')) return;
    live.classList.remove('is-open');
    live.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
    if (lenis) lenis.start();
    setTimeout(() => { live.style.visibility = ''; frame.innerHTML = ''; if (cb) cb(); else if (lastFocus) lastFocus.focus({ preventScroll: true }); }, reduced ? 0 : 850);
  }
  $$('[data-live]').forEach((b) => b.addEventListener('click', () => openLive(b.dataset.live, b.closest('.card').querySelector('.card__media'))));
  $('[data-live-close]').addEventListener('click', () => closeLive());
  live.addEventListener('click', (e) => { if (e.target === live) closeLive(); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (live.classList.contains('is-open')) closeLive(); else if (menu.classList.contains('is-open')) setMenu(false); }
    if (e.key === 'Tab' && live.classList.contains('is-open')) {
      const f = $$('button, a[href]', live).filter((x) => x.offsetParent);
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  $$('[data-device]', live).forEach((b) => b.addEventListener('click', () => {
    $$('[data-device]', live).forEach((x) => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); });
    movePill(b, devPill);
    frame.classList.toggle('is-mobile', b.dataset.device === 'mobile');
  }));
  liveBuy.addEventListener('click', (e) => { e.preventDefault(); const id = liveId; closeLive(() => buy(id)); });

  /* ---------- Acquérir : formulaire prérempli ---------- */
  const form = $('[data-form]');
  const MODEL_VALUE = { vesper: 'Maison Vesper — 2 900 €', noir: 'Atelier Noir — 1 900 €', cadence: 'Cadence — 3 400 €', sereno: 'Villa Sereno — 3 900 €' };
  function buy(id) {
    const sel = $('#f-model');
    sel.value = MODEL_VALUE[id] || '';
    const radio = $('input[name="type"][value="Un modèle du catalogue"]', form);
    radio.checked = true;
    scrollToEl($('#contact'));
    const field = $('[data-model-field]');
    setTimeout(() => {
      field.classList.remove('is-flash'); void field.offsetWidth; field.classList.add('is-flash');
      $('#f-name').focus({ preventScroll: true });
    }, lenis ? 1300 : 700);
  }
  $$('[data-buy]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); buy(a.dataset.buy); }));

  /* ---------- Formulaire ---------- */
  const checks = {
    nom: (v) => v.trim().length >= 2 || 'Indiquez votre nom.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Cette adresse e-mail semble incomplète.',
    message: (v) => v.trim().length >= 10 || 'Quelques mots de plus nous aideront à vous répondre.'
  };
  function validate(input) {
    const fn = checks[input.name];
    if (!fn) return true;
    const res = fn(input.value);
    const field = input.closest('.field');
    field.classList.toggle('is-error', res !== true);
    $('.field__err', field).textContent = res === true ? '' : res;
    input.setAttribute('aria-invalid', res !== true);
    return res === true;
  }
  $$('input[required], textarea[required]', form).forEach((i) => i.addEventListener('blur', () => { if (i.value) validate(i); }));
  $$('input[required], textarea[required]', form).forEach((i) => i.addEventListener('input', () => { if (i.closest('.field').classList.contains('is-error')) validate(i); }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const inputs = $$('input[required], textarea[required]', form);
    const ok = inputs.map(validate).every(Boolean);
    if (!ok) { inputs.find((i) => i.getAttribute('aria-invalid') === 'true').focus(); return; }
    const d = new FormData(form);
    const body = [
      `Besoin : ${d.get('type')}`,
      `Modèle : ${d.get('modele') || 'non précisé'}`,
      `Budget : ${d.get('budget') || 'non précisé'}`,
      `Nom : ${d.get('nom')}`,
      `E-mail : ${d.get('email')}`,
      '',
      d.get('message')
    ].join('\n');
    const first = String(d.get('nom')).trim().split(/\s+/)[0];
    $('[data-done-name]').textContent = first ? `, ${first}` : '';
    $('.form__done', form).hidden = false;
    location.href = `mailto:bonjour@obtura.studio?subject=${encodeURIComponent('Projet — ' + d.get('type'))}&body=${encodeURIComponent(body)}`;
  });

  /* ---------- Apparitions, compteurs, code tapé ---------- */
  function countUp(el) {
    const n = parseInt(el.dataset.count, 10);
    if (reduced) { el.textContent = n; return; }
    const t0 = performance.now(), dur = 1600;
    const step = (t) => {
      const k = clamp((t - t0) / dur, 0, 1);
      el.textContent = Math.round(n * ease(k));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function typeCode(code) {
    const nodes = [];
    const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) nodes.push({ n: walker.currentNode, t: walker.currentNode.textContent });
    if (reduced) return;
    nodes.forEach((o) => { o.n.textContent = ''; });
    const caret = document.createElement('span');
    caret.className = 'caret';
    code.appendChild(caret);
    let ni = 0, ci = 0;
    const tick = () => {
      if (ni >= nodes.length) return;
      const o = nodes[ni];
      o.n.textContent = o.t.slice(0, ++ci);
      if (ci >= o.t.length) { ni++; ci = 0; }
      setTimeout(tick, o.t[ci - 1] === '\n' ? 140 : 22);
    };
    tick();
  }
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('is-in');
      $$('[data-count]', el).forEach(countUp);
      const code = $('[data-type]', el);
      if (code) typeCode(code);
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 }) : null;
  $$('[data-reveal]').forEach((el) => { if (io && !reduced) io.observe(el); else { el.classList.add('is-in'); $$('[data-count]', el).forEach(countUp); } });

  /* ---------- Trait du processus ---------- */
  const stepsBox = $('.steps');
  const strokeSvg = $('[data-stroke]');
  const strokePath = $('path', strokeSvg);
  let strokeLen = 0;
  function catmull(pts) {
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d;
  }
  function buildStroke() {
    const w = stepsBox.clientWidth, h = stepsBox.clientHeight;
    strokeSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const steps = $$('.step', stepsBox);
    const br = stepsBox.getBoundingClientRect();
    const rs = steps.map((s) => s.getBoundingClientRect());
    let pts;
    if (innerWidth >= 900) {
      const g1 = (rs[0].right + rs[1].left) / 2 - br.left;
      const g2 = (rs[1].right + rs[2].left) / 2 - br.left;
      pts = [[-w * 0.03, h * 0.16], [w * 0.16, h * 0.05], [g1, h * 0.5], [w * 0.5, h * 0.98], [g2, h * 0.5], [w * 0.84, h * 0.03], [w * 1.02, h * 0.3]];
    } else {
      const g1 = (rs[0].bottom + rs[1].top) / 2 - br.top;
      const g2 = (rs[1].bottom + rs[2].top) / 2 - br.top;
      pts = [[w * 0.93, 4], [w * 0.95, rs[0].height * 0.6], [w * 0.5, g1], [w * 0.05, (g1 + g2) / 2], [w * 0.5, g2], [w * 0.95, g2 + rs[2].height * 0.5], [w * 0.93, h - 4]];
    }
    strokePath.setAttribute('d', catmull(pts));
    strokeLen = strokePath.getTotalLength();
    strokePath.style.strokeDasharray = `${strokeLen} ${strokeLen}`;
    strokePath.style.strokeDashoffset = reduced ? 0 : strokeLen;
  }

  /* ---------- Boucle unique ---------- */
  const nav = $('[data-nav]');
  const navLinks = $$('[data-link]');
  const sections = navLinks.map((a) => document.getElementById(a.dataset.link));
  const capsule = $('.capsule');
  const capHead = $('[data-capsule]');
  const windows = $$('[data-window]');
  const timeline = $('[data-timeline]');
  const tlFill = $('[data-timeline-fill]');
  const contact = $('[data-curtain]');
  const brand = $('[data-brand]');

  let lastY = -1, lastDir = 0, needsMeasure = true, vh = innerHeight, prevT = performance.now();
  const prog = (r, start, end) => clamp((start - r.top) / (start - end), 0, 1);

  function onResize() {
    vh = innerHeight;
    buildStroke();
    movePill(activeFilter(), pill);
    needsMeasure = true;
  }
  addEventListener('resize', () => { clearTimeout(onResize.t); onResize.t = setTimeout(onResize, 120); });

  function frameLoop(t) {
    const dt = Math.min((t - prevT) / 1000, 0.1);
    prevT = t;
    if (lenis) lenis.raf(t);
    const y = lenis ? lenis.scroll : scrollY;

    // Curseur et profondeur de la mosaïque (lissés)
    if (finePointer && !reduced) {
      const k = 1 - Math.pow(0.0001, dt);
      cur.x = lerp(cur.x, cur.tx, Math.min(1, k * 1.6));
      cur.y = lerp(cur.y, cur.ty, Math.min(1, k * 1.6));
      cursor.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0)`;
      if (y < vh && innerWidth >= 1024) {
        const km = 1 - Math.pow(0.05, dt);
        cols.forEach((c) => {
          c.x = lerp(c.x, -mouseX * 18 * c.d, km);
          c.y = lerp(c.y, -mouseY * 22 * c.d, km);
          c.el.style.setProperty('--px', `${c.x.toFixed(2)}px`);
          c.el.style.setProperty('--py', `${c.y.toFixed(2)}px`);
        });
      }
    }

    if (y !== lastY || needsMeasure) {
      const dir = y > lastY ? 1 : -1;
      // Lectures
      const capR = capHead.getBoundingClientRect();
      const wordR = wordBlocks.map((b) => b.el.getBoundingClientRect());
      const winR = windows.map((w) => w.getBoundingClientRect());
      const ssR = splitScroll.map((s) => s.el.getBoundingClientRect());
      const stR = stepsBox.getBoundingClientRect();
      const tlR = timeline.getBoundingClientRect();
      const coR = contact.getBoundingClientRect();
      const brR = brand.getBoundingClientRect();
      const secR = sections.map((s) => s.getBoundingClientRect());

      // Écritures
      nav.classList.toggle('is-solid', y > 40);
      if (!menu.classList.contains('is-open')) {
        if (y > vh * 0.8 && dir > 0 && Math.abs(y - lastY) > 2) nav.classList.add('is-hidden');
        else if (dir < 0) nav.classList.remove('is-hidden');
      }
      lastDir = dir;

      let active = -1;
      secR.forEach((r, i) => { if (r.top < vh * 0.5 && r.bottom > vh * 0.5) active = i; });
      navLinks.forEach((a, i) => a.classList.toggle('is-active', i === active));

      if (!reduced) {
        capsule.style.setProperty('--cap', ease(prog(capR, vh * 0.95, vh * 0.4)).toFixed(3));

        wordBlocks.forEach((b, i) => {
          const p = prog(wordR[i], vh * 0.88, vh * 0.88 - Math.max(wordR[i].height, 1) - vh * 0.25);
          const n = b.words.length;
          b.words.forEach((w, j) => {
            const o = clamp(p * (n + 4) - j, 0, 1);
            w.style.setProperty('--o', (0.16 + o * 0.84).toFixed(2));
          });
        });

        windows.forEach((w, i) => {
          if (w.closest('.is-gone')) return;
          const p = prog(winR[i], vh * 1.02, vh * 0.5);
          w.style.setProperty('--w', (1 - ease(p)).toFixed(3));
        });

        splitScroll.forEach((s, i) => {
          const p = prog(ssR[i], vh * 0.98, vh * 0.72);
          const n = s.chars.length;
          s.chars.forEach((c, j) => {
            const k = ease(clamp(p * (n * 0.35 + 1) - j * 0.35, 0, 1));
            c.style.setProperty('--sy', `${((1 - k) * 0.6).toFixed(3)}em`);
            c.style.setProperty('--so', k.toFixed(3));
          });
        });

        if (strokeLen) {
          const p = prog(stR, vh * 0.85, vh * 0.85 - stR.height * 0.95);
          strokePath.style.strokeDashoffset = (strokeLen * (1 - p)).toFixed(1);
        }

        tlFill.parentNode.style.setProperty('--p', ease(prog(tlR, vh * 0.9, vh * 0.35)).toFixed(3));

        contact.style.setProperty('--cr', (1 - ease(prog(coR, vh, vh * 0.25))).toFixed(3));

        const bp = prog(brR, vh, vh - brR.height * 1.4);
        const nb = brandLetters.length;
        brandLetters.forEach((c, j) => {
          const k = ease(clamp(bp * (nb * 0.25 + 1) - j * 0.25, 0, 1));
          c.style.setProperty('--fy', ((1 - k) * 60).toFixed(1));
          c.style.setProperty('--fo', k.toFixed(3));
        });
      } else {
        tlFill.parentNode.style.setProperty('--p', 1);
      }

      lastY = y;
      needsMeasure = false;
    }
    requestAnimationFrame(frameLoop);
  }

  /* ---------- Horloge de Paris ---------- */
  const clock = $('[data-clock]');
  const fmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
  const tickClock = () => { clock.textContent = fmt.format(new Date()); };
  tickClock();
  setInterval(tickClock, 20000);

  /* ---------- Départ ---------- */
  function start() {
    buildStroke();
    movePill(activeFilter(), pill);
    requestAnimationFrame(frameLoop);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
  addEventListener('load', () => { buildStroke(); movePill(activeFilter(), pill); needsMeasure = true; });
})();
