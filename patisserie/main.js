(() => {
  const html = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const mobile = () => innerWidth <= 700;

  // Découpe en lettres / mots
  document.querySelectorAll('[data-split]').forEach(el => {
    el.setAttribute('aria-label', el.textContent);
    el.innerHTML = [...el.textContent].map(c => c === ' ' ? ' ' : `<span class="ch" aria-hidden="true">${c}</span>`).join('');
  });
  document.querySelectorAll('[data-words]').forEach(el => {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) frag.append(' ');
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; frag.append(s); }
          });
          n.replaceWith(frag);
        } else walk(n);
      });
    };
    walk(el);
  });

  // En-tête clair sur fond foncé
  const top = document.querySelector('.top');
  // l'élément visible juste sous l'en-tête décide de sa couleur
  const headerTone = () => {
    const hit = document.elementsFromPoint(innerWidth - 8, 34).find(e => !top.contains(e) && e !== top && !e.classList.contains('cursor'));
    top.classList.toggle('dark', !!(hit && hit.closest('.band, .p-brun, .foot')));
    // se cache en descendant, revient en remontant : aucun texte ne passe dessous
    const y = scrollY;
    if (Math.abs(y - lastY) > 4) { top.classList.toggle('hide', y > lastY && y > 120); lastY = y; }
  };
  let lastY = scrollY;

  if (typeof gsap === 'undefined' || reduce) {
    addEventListener('scroll', headerTone, { passive: true }); headerTone();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  // Défilement adouci : ordinateur seulement
  let lenis = null;
  if (fine && !mobile() && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(500, 33);
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
      const id = a.getAttribute('href'); if (id.length < 2) { e.preventDefault(); lenis.scrollTo(0); return; }
      const t = document.querySelector(id); if (t) { e.preventDefault(); lenis.scrollTo(t, { duration: 1.4 }); }
    }));
  }
  ScrollTrigger.addEventListener('refresh', headerTone);
  gsap.ticker.add(headerTone);

  // Curseur point + boutons aimantés
  if (fine) {
    const cur = document.querySelector('.cursor');
    const xTo = gsap.quickTo(cur, 'x', { duration: .25, ease: 'power3' });
    const yTo = gsap.quickTo(cur, 'y', { duration: .25, ease: 'power3' });
    addEventListener('pointermove', e => { document.body.classList.add('has-cursor'); xTo(e.clientX); yTo(e.clientY); }, { passive: true });
    document.querySelectorAll('[data-magnet]').forEach(b => {
      const bx = gsap.quickTo(b, 'x', { duration: .5, ease: 'elastic.out(1,.5)' });
      const by = gsap.quickTo(b, 'y', { duration: .5, ease: 'elastic.out(1,.5)' });
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); bx((e.clientX - r.left - r.width / 2) * .3); by((e.clientY - r.top - r.height / 2) * .3); });
      b.addEventListener('pointerleave', () => { bx(0); by(0); });
      b.addEventListener('pointerenter', () => gsap.to(cur, { scale: 3.2, duration: .3 }));
      b.addEventListener('pointerleave', () => gsap.to(cur, { scale: 1, duration: .3 }));
    });
  }

  const mm = gsap.matchMedia();

  // 1. Arrivée
  const heroChars = gsap.utils.toArray('.hero-word .ch');
  const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro
    .from(heroChars, { yPercent: 110, opacity: 0, rotate: 6, duration: 1.4, stagger: .055 })
    .from('.hero-img', { y: '40vh', rotate: -18, scale: .7, opacity: 0, duration: 1.8 }, .35)
    .from('.top > *, .hero-pill, .hero-left, .hero-right, .hero-scroll', { y: 18, opacity: 0, duration: 1, stagger: .06 }, .9);

  // Flottement doux du croissant
  gsap.to('.hero-img img', { y: -14, rotate: 2, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  // Au défilement : les lettres s'écartent, le croissant monte et tourne
  const half = Math.floor(heroChars.length / 2);
  const heroTl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  heroChars.forEach((c, i) => {
    const d = i - (heroChars.length - 1) / 2;
    heroTl.to(c, { xPercent: d * 38, yPercent: Math.abs(d) * 9 - 10, opacity: .0, ease: 'none' }, 0);
  });
  heroTl.to('.hero-img', { yPercent: -28, rotate: 14, scale: 1.12, ease: 'none' }, 0)
        .to('.hero-pill, .hero-left, .hero-right, .hero-scroll', { opacity: 0, y: -30, ease: 'none', duration: .4 }, 0);

  // 2. Manifeste : mots révélés au défilement
  gsap.fromTo('.manifest-text .w', { opacity: .14 }, {
    opacity: 1, stagger: .1, ease: 'none',
    scrollTrigger: { trigger: '.manifest-text', start: 'top 82%', end: 'bottom 45%', scrub: true }
  });
  const fy = mobile() ? .35 : 1;
  gsap.fromTo('.f1', { y: 80 * fy, rotate: -6 }, { y: -80 * fy, rotate: 3, ease: 'none', scrollTrigger: { trigger: '.manifest', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.f2', { y: 120 * fy, rotate: 7 }, { y: -60 * fy, rotate: -2, ease: 'none', scrollTrigger: { trigger: '.manifest', start: 'top bottom', end: 'bottom top', scrub: true } });

  // 3. Bandeau qui glisse avec le défilement
  gsap.fromTo('.band-track', { xPercent: 0 }, { xPercent: -50, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.band', { borderRadius: '120px 120px 0 0' }, { borderRadius: '0px 0px 0 0', ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'top 40%', scrub: true } });

  // 4. Quatre cœurs
  mm.add('(min-width: 701px)', () => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.coeur', start: 'top top', end: '+=160%', pin: '.coeur-pin', scrub: true, anticipatePin: 1 } });
    tl.fromTo('.coeur-photo', { clipPath: 'inset(45% 30% 45% 30% round 999px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.out', duration: 1 })
      .fromTo('.coeur-photo img', { scale: 1.35 }, { scale: 1, ease: 'power2.out', duration: 1 }, 0)
      .from('.coeur-title', { x: -60, opacity: 0, duration: .6 }, .2);
    gsap.utils.toArray('.coeur-list li').forEach((li, i) => {
      tl.fromTo(li, { '--line': 0, opacity: 0, x: 40 }, { '--line': 1, opacity: 1, x: 0, duration: .5, ease: 'power2.out' }, .8 + i * .35);
    });
    tl.to({}, { duration: .4 });
  });
  mm.add('(max-width: 700px)', () => {
    gsap.fromTo('.coeur-photo', { clipPath: 'inset(20% 15% 20% 15% round 999px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.coeur-photo', start: 'top 90%', end: 'top 25%', scrub: true } });
    gsap.utils.toArray('.coeur-list li').forEach((li, i) => gsap.from(li, { y: 30, opacity: 0, duration: .8, delay: (i % 2) * .1, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 92%' } }));
  });

  // 5. Vitrine : chaque panneau recouvre le précédent
  const panels = gsap.utils.toArray('.panel');
  panels.forEach((p, i) => {
    const shade = document.createElement('div'); shade.className = 'panel-shade'; p.append(shade);
    // le bord arrondi s'aplatit en arrivant
    gsap.fromTo(p, { borderRadius: '90px 90px 0 0' }, { borderRadius: '0px 0px 0 0', ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top top', scrub: true } });
    // le titre et l'image entrent
    const title = p.querySelector('.panel-title');
    gsap.from(title, { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: p, start: 'top 85%', end: 'top 15%', scrub: true } });
    const img = p.querySelector('.panel-img, .panel-card');
    gsap.fromTo(img, { y: 160, rotate: i % 2 ? -12 : 12, scale: .85 }, { y: 0, rotate: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top top', scrub: true } });
    // puis il recule sous le suivant
    const next = panels[i + 1] || document.querySelector('.venir');
    gsap.to(p.querySelector('.panel-in'), { scale: .9, yPercent: -6, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } });
    gsap.to(shade, { opacity: i === 0 ? .5 : .28, ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } });
  });

  // 6. Passez nous voir : lettres qui montent
  gsap.utils.toArray('.venir-title').forEach(t => {
    gsap.from(t.querySelectorAll('.ch'), { yPercent: 100, opacity: 0, stagger: .04, ease: 'none', scrollTrigger: { trigger: t, start: 'top 92%', end: 'top 50%', scrub: true } });
  });
  gsap.from('.hours div', { y: 30, opacity: 0, stagger: .08, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.hours', start: 'top 85%' } });
  gsap.from('.venir-cta > *', { y: 30, opacity: 0, stagger: .12, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: '.venir-cta', start: 'top 88%' } });

  // Pied : le nom se pose lettre par lettre
  gsap.from('.foot-word .ch', { yPercent: -120, opacity: 0, rotate: (i) => (i % 2 ? 10 : -10), stagger: .06, ease: 'none',
    scrollTrigger: { trigger: '.foot', start: 'top 90%', end: 'bottom bottom', scrub: true } });

  // Pause quand l'onglet est caché
  document.addEventListener('visibilitychange', () => document.hidden ? gsap.ticker.sleep() : gsap.ticker.wake());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
