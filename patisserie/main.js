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
    top.classList.toggle('dark', !!(hit && hit.closest('.band, .p-brun, .foot, .s-brun, .final-band')));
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

  // 1. Accueil : comme sur la vidéo, le produit reste en place et se compose
  //    pendant que les sections de couleur défilent derrière lui.
  const stage = document.querySelector('.stage');
  const steps = gsap.utils.toArray('.step');
  const dots = [...document.querySelectorAll('.dots i')];

  // état de départ : le croissant seul, au centre, plus grand
  gsap.set('.l-top', { yPercent: 26, scale: 1.3, rotate: -10, transformOrigin: '50% 30%' });
  gsap.set('.l-halves', { yPercent: 95, rotate: 18, opacity: 0, transformOrigin: '45% 70%' });
  gsap.set('.l-crumbsL', { xPercent: 22, yPercent: 8, scale: .35, opacity: 0, transformOrigin: '50% 50%' });
  gsap.set('.l-crumbsR', { xPercent: -22, yPercent: 8, scale: .35, opacity: 0, transformOrigin: '50% 50%' });
  gsap.set('.prod-shadow', { scaleX: .7, yPercent: -140, opacity: .8 });

  // arrivée au chargement : le croissant tombe et rebondit, le titre monte
  const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro
    .from('.prod-in', { y: '-75vh', rotate: -40, duration: 1.5, ease: 'bounce.out' }, .15)
    .from('.prod-shadow', { scaleX: .2, opacity: 0, duration: 1.2, ease: 'power3.out' }, .6)
    .from('.s-creme .big span', { yPercent: 110, opacity: 0, duration: 1.2, stagger: .1 }, .25)
    .from('.s-creme .eyebrow, .s-creme .step-p, .s-creme .btn', { y: 24, opacity: 0, duration: 1, stagger: .08 }, .6)
    .from('.top > *, .dots, .next', { y: -14, opacity: 0, duration: .9, stagger: .06 }, .7);

  // taille et place finales : sur téléphone, le croissant et sa couronne
  // tiennent entre le bouton et le bas de l'écran, sans rien recouvrir
  const finalFit = () => {
    const vh = innerHeight;
    if (!mobile()) return { s: .8, y: vh * .05 };
    const fin = document.querySelector('.s-final');
    const btnB = fin.querySelector('.btn').getBoundingClientRect().bottom - fin.getBoundingClientRect().top;
    const prod = document.querySelector('.prod');
    const W = prod.offsetWidth, H = prod.offsetHeight, cy = prod.offsetTop + H / 2;
    const top = btnB + 14, bottom = vh - 12, rr = .56 * W;
    const s = Math.min(.8, (bottom - top) / (rr + Math.max(rr, H / 2)));
    return { s, y: top + rr * s - cy };
  };

  // composition au défilement (unités = une section)
  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' },
    scrollTrigger: { trigger: '.story', start: 'top top', end: 'bottom bottom', scrub: .8, invalidateOnRefresh: true,
      onUpdate: self => {
        const i = Math.min(3, Math.round(self.progress * 3));
        dots.forEach((d, k) => d.classList.toggle('on', k === i));
      } } });
  // 1 → 2 : il s'ouvre, les deux moitiés montent montrer la pistache
  tl.to('.l-top', { yPercent: 0, scale: 1, rotate: 0, duration: .7 }, .3)
    .to('.l-halves', { yPercent: 0, rotate: 0, opacity: 1, duration: .7, ease: 'power3.out' }, .3)
    .to('.prod-shadow', { scaleX: 1.15, yPercent: 0, duration: .7 }, .3)
  // 2 → 3 : les éclats arrivent tout autour, doucement
    .to('.l-crumbsL, .l-crumbsR', { xPercent: 0, yPercent: 0, scale: 1, opacity: 1, duration: .7, ease: 'power3.out' }, 1.3)
    .to('.prod-in', { rotate: 5, duration: .7 }, 1.3)
  // 3 → 4 : on pose le tout, la couronne de texte apparaît
    .to('.prod-in', { rotate: 0, scale: () => finalFit().s, x: () => mobile() ? 0 : innerWidth * .025, y: () => finalFit().y, duration: .7 }, 2.3)
    .to('.ring', { opacity: 1, duration: .5 }, 2.5)
    .to({}, { duration: .1 }, 2.9);

  // chaque titre arrive avec sa section
  steps.slice(1).forEach(st => {
    const m = mobile();
    gsap.from(st.querySelectorAll('.big span'), { yPercent: 70, opacity: 0, stagger: .12, ease: 'power2.out',
      scrollTrigger: { trigger: st, start: m ? 'top 30%' : 'top 75%', end: m ? 'top 2%' : 'top 15%', scrub: true } });
    gsap.from(st.querySelectorAll('.final-band-t, .eyebrow, .step-p, .btn'), { y: 30, opacity: 0, stagger: .08, ease: 'power2.out',
      scrollTrigger: { trigger: st, start: m ? 'top 20%' : 'top 45%', end: m ? 'top 0%' : 'top 5%', scrub: true } });
  });
  // la vague du bandeau final se creuse en arrivant
  gsap.fromTo('.wave path', { attr: { d: 'M0,0 H1440 V40 C1180,40 1120,40 860,40 C600,40 520,40 300,40 C160,40 80,40 0,40 Z' } },
    { attr: { d: 'M0,0 H1440 V40 C1180,40 1120,118 860,112 C600,106 520,30 300,34 C160,37 80,70 0,96 Z' }, ease: 'none',
      scrollTrigger: { trigger: '.s-final', start: 'top 80%', end: 'top top', scrub: true } });

  // couleur des points et de la flèche selon la section derrière
  gsap.ticker.add(() => {
    const hit = document.elementsFromPoint(innerWidth - 30, innerHeight / 2).find(e => e.closest && e.closest('.step'));
    stage.classList.toggle('dark', !!(hit && hit.closest('.s-brun')));
  });
  // flèche : section suivante
  document.querySelector('.next').addEventListener('click', () => {
    const y = scrollY, vh = innerHeight;
    const target = steps.map(s => s.getBoundingClientRect().top + y).find(t => t > y + 10) ?? document.querySelector('.manifest').offsetTop;
    lenis ? lenis.scrollTo(target, { duration: 1.3 }) : scrollTo({ top: target, behavior: 'smooth' });
  });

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
