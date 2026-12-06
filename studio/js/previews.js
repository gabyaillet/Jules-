/* Maquettes des sites du catalogue.
   Chaque maquette est dessinée pour une largeur de référence de 1280 px
   et exprimée en unités cqw : elle s'adapte à n'importe quel cadre. */
(function () {
  const img = (src, alt, cls) =>
    `<img class="${cls || ''}" src="img/${src}" alt="${alt || ''}" loading="lazy" decoding="async">`;

  const P = {};

  P.vesper = {
    url: 'vesper.obtura.studio',
    price: '2 900 €',
    html: `
<div class="pv pv--vesper">
  <div class="pv__nav"><span class="pvv-logo">VESPER</span><span class="pv__links"><i>Collection</i><i>Maison</i><i>Journal</i></span><span class="pv__cart">Panier (0)</span></div>
  <div class="pvv-hero">
    <div class="pvv-hero__copy">
      <p class="pv__kick">Eau de parfum — Nº 07</p>
      <p class="pvv-h1">L'heure bleue,<br><em>en flacon.</em></p>
      <p class="pv__p">Ambre gris, figue noire et cèdre de l'Atlas. Composé à Grasse, en série de 400 flacons numérotés.</p>
      <span class="pv__btn">Découvrir — 145 €</span>
    </div>
    <div class="pvv-hero__img">${img('vesper-hero.webp', 'Flacon de parfum ambré')}</div>
  </div>
  <div class="pv__band"><span>Livraison offerte dès 100 €</span><span>Échantillons offerts</span><span>Retours 30 jours</span></div>
  <div class="pvv-col">
    <div class="pvv-col__head"><p class="pvv-h2">La collection</p><span class="pv__kick">12 créations</span></div>
    <div class="pvv-grid">
      <div class="pvv-prod">${img('vesper-p1.webp', 'Ambre Nocturne')}<p><b>Ambre Nocturne</b><span>145 €</span></p></div>
      <div class="pvv-prod">${img('vesper-p2.webp', 'Fumée Blanche')}<p><b>Fumée Blanche</b><span>160 €</span></p></div>
      <div class="pvv-prod">${img('vesper-p3.webp', 'Rose Sauvage')}<p><b>Rose Sauvage</b><span>138 €</span></p></div>
    </div>
  </div>
  <div class="pvv-story">
    <p class="pvv-quote">« Un parfum doit se souvenir de vous avant que vous ne vous souveniez de lui. »</p>
    <p class="pv__kick">Hélène Marchal, nez de la maison</p>
  </div>
  <div class="pv__foot"><span class="pvv-logo">VESPER</span><span>Paris — Grasse</span><span>© 2026</span></div>
</div>`
  };

  P.noir = {
    url: 'ateliernoir.obtura.studio',
    price: '1 900 €',
    html: `
<div class="pv pv--noir">
  <div class="pv__nav"><span class="pvn-logo">ATELIER NOIR</span><span class="pv__links"><i>Projets</i><i>Studio</i><i>Contact</i></span><span class="pv__cart">FR / EN</span></div>
  <div class="pvn-hero">
    <p class="pvn-h1">Architecture<br>du silence.</p>
    <p class="pvn-side">Agence d'architecture fondée à Lyon. Nous dessinons des lieux calmes, faits de béton, de lumière et de temps.</p>
  </div>
  <div class="pvn-grid">
    <div class="pvn-a">${img('noir-1.webp', 'Escalier baigné de lumière')}</div>
    <div class="pvn-b">${img('noir-2.webp', 'Colonnade en arches')}</div>
    <div class="pvn-c">${img('noir-3.webp', 'Oculus et tache de lumière')}</div>
  </div>
  <div class="pvn-list">
    <p><span>01</span><b>Maison Oculus</b><i>Lyon</i><i>2025</i></p>
    <p><span>02</span><b>Cloître contemporain</b><i>Arles</i><i>2024</i></p>
    <p><span>03</span><b>Escalier de lumière</b><i>Annecy</i><i>2024</i></p>
    <p><span>04</span><b>Pavillon des pins</b><i>Biarritz</i><i>2023</i></p>
  </div>
  <div class="pv__foot"><span class="pvn-logo">ATELIER NOIR</span><span>12 rue Sala, Lyon</span><span>© 2026</span></div>
</div>`
  };

  const bars = [38, 52, 44, 61, 57, 72, 66, 80, 74, 88, 83, 95]
    .map((h, i) => `<i style="height:${h}%;${i === 11 ? 'opacity:1' : ''}"></i>`).join('');

  P.cadence = {
    url: 'cadence.obtura.studio',
    price: '3 400 €',
    html: `
<div class="pv pv--cadence">
  <div class="pv__nav"><span class="pvc-logo"><b></b>cadence</span><span class="pv__links"><i>Produit</i><i>Tarifs</i><i>Clients</i><i>Blog</i></span><span class="pv__cart">Se connecter <em>Essai gratuit</em></span></div>
  <div class="pvc-hero">
    <p class="pvc-pill">Nouveau — prévisions sur 18 mois</p>
    <p class="pvc-h1">Votre trésorerie,<br>en temps réel.</p>
    <p class="pv__p">Connectez vos comptes en deux minutes. Cadence anticipe vos encaissements et vous alerte avant qu'il ne soit trop tard.</p>
    <p class="pvc-cta"><span class="pv__btn">Démarrer l'essai — 14 jours</span><span class="pvc-ghost">Voir la démo</span></p>
  </div>
  <div class="pvc-app">
    <div class="pvc-side"><b></b><i class="on"></i><i></i><i></i><i></i><i></i></div>
    <div class="pvc-main">
      <div class="pvc-kpis">
        <div><span>Solde consolidé</span><b>248 930 €</b><em>+12,4 %</em></div>
        <div><span>Encaissements · mois</span><b>86 210 €</b><em>+18,1 %</em></div>
        <div><span>Autonomie</span><b>22 mois</b><em>stable</em></div>
      </div>
      <div class="pvc-charts">
        <div class="pvc-bars"><span>Flux nets · 12 mois</span><div>${bars}</div></div>
        <div class="pvc-line"><span>Prévision</span>
          <svg viewBox="0 0 200 90" preserveAspectRatio="none"><path d="M0 70 C30 64 40 50 70 52 S120 30 140 34 S180 14 200 10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M0 70 C30 64 40 50 70 52 S120 30 140 34 S180 14 200 10 V90 H0Z" fill="currentColor" opacity=".12"/></svg>
        </div>
      </div>
    </div>
  </div>
  <div class="pvc-logos"><span>Ils pilotent avec Cadence</span><i>Nordlys</i><i>Halden</i><i>Mirae</i><i>Ostra</i><i>Velia</i></div>
  <div class="pvc-price">
    <div><span>Solo</span><b>29 €</b><i>par mois</i></div>
    <div class="on"><span>Équipe</span><b>79 €</b><i>par mois</i></div>
    <div><span>Groupe</span><b>Sur devis</b><i>multi-entités</i></div>
  </div>
  <div class="pv__foot"><span class="pvc-logo"><b></b>cadence</span><span>SOC 2 · RGPD · Hébergé en Europe</span><span>© 2026</span></div>
</div>`
  };

  P.sereno = {
    url: 'sereno.obtura.studio',
    price: '3 900 €',
    html: `
<div class="pv pv--sereno">
  <div class="pv__nav"><span class="pvs-logo">SERENO<i>Propriétés d'exception</i></span><span class="pv__links"><i>Acheter</i><i>Louer</i><i>Estimer</i><i>L'agence</i></span><span class="pv__cart">+33 4 93 00 00 00</span></div>
  <div class="pvs-hero">
    ${img('sereno-hero.webp', 'Villa contemporaine au crépuscule')}
    <div class="pvs-hero__copy">
      <p class="pv__kick">Cap d'Antibes — Exclusivité</p>
      <p class="pvs-h1">Villa Azur</p>
      <p class="pvs-meta">Vue mer panoramique · 6 chambres · 480 m² · Piscine à débordement</p>
    </div>
    <div class="pvs-hero__price"><span>8 400 000 €</span><em>Organiser une visite</em></div>
  </div>
  <div class="pvs-search"><span><i>Lieu</i>Côte d'Azur</span><span><i>Type</i>Villa</span><span><i>Budget</i>3 – 10 M€</span><b>Rechercher</b></div>
  <div class="pvs-list">
    <div class="pvs-card">${img('sereno-2.webp', 'Salon avec vue sur la mer')}<p><b>Penthouse Lumière</b><span>Monaco</span><em>12 900 000 €</em></p></div>
    <div class="pvs-card">${img('sereno-3.webp', 'Villa et piscine au coucher du soleil')}<p><b>Domaine des Pins</b><span>Saint-Tropez</span><em>6 750 000 €</em></p></div>
  </div>
  <div class="pv__foot"><span class="pvs-logo">SERENO</span><span>Antibes · Monaco · Saint-Tropez</span><span>© 2026</span></div>
</div>`
  };

  window.PREVIEWS = P;

  // Remplit tous les hôtes présents dans la page
  window.renderPreviews = function (root) {
    (root || document).querySelectorAll('[data-pv]').forEach((host) => {
      if (host.dataset.pvDone) return;
      const p = P[host.dataset.pv];
      if (p) { host.innerHTML = p.html; host.dataset.pvDone = '1'; }
    });
  };
})();
