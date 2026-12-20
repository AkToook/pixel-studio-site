const fs = require('fs');
const path = require('path');
const { applySkin } = require('./_skin.js');

const cities = require('./_city-data.json');
const OUT_DIR = __dirname;

const problemVariants = {
  capitale: [
    { icon: '🏙️', title: 'Forte concurrence locale', text: 'Dans une grande métropole, des centaines d\'entreprises se disputent les mêmes clients sur Google. Sans site optimisé, vous êtes invisible face à des concurrents mieux référencés.' },
    { icon: '📱', title: 'Site non adapté mobile', text: '67% des recherches locales se font sur mobile. Un site qui s\'affiche mal sur téléphone fait fuir vos visiteurs en moins de 3 secondes — et vous pénalise sur Google.' },
    { icon: '⚡', title: 'Chargement trop lent', text: 'Une page qui prend plus de 3 secondes perd 53% de ses visiteurs. Et Google vous pénalise dans les résultats — vous laissant derrière vos concurrents bien optimisés.' }
  ],
  suburb_paris: [
    { icon: '🔍', title: 'Invisible entre Paris et sa banlieue', text: 'Les clients locaux tapent "[service] [votre ville]" — pas "[service] Paris". Sans SEO ciblé sur votre commune, ils ne vous trouvent pas et vont à Paris ou chez un concurrent mieux référencé.' },
    { icon: '📱', title: 'Site non adapté mobile', text: '67% des recherches locales se font sur mobile. Un site mal affiché sur téléphone fait fuir vos visiteurs en 3 secondes et vous pénalise sur Google Maps.' },
    { icon: '🗺️', title: 'Absent de Google Maps', text: 'Sans site avec schema local, votre fiche Google Business Profile est incomplète. Vous n\'apparaissez pas dans le pack carte — pourtant le premier endroit où vos clients vous cherchent.' }
  ],
  suburb_lyon: [
    { icon: '🔍', title: 'Confondu avec Lyon', text: 'Vos clients locaux cherchent "[service] [votre ville]" — pas "[service] Lyon". Sans page optimisée pour votre commune, ils ne vous trouvent pas et vont chez un concurrent mieux ciblé.' },
    { icon: '📱', title: 'Site non adapté mobile', text: '67% des recherches locales se font sur téléphone. Un site mal affiché fait fuir vos visiteurs en 3 secondes et nuit à votre référencement Google.' },
    { icon: '⚡', title: 'Chargement trop lent', text: 'Une page lente perd 53% de ses visiteurs. Google en tient compte dans le classement — vous laissant derrière des sites plus rapides et mieux optimisés.' }
  ],
  suburb_marseille: [
    { icon: '🔍', title: 'Invisible autour de Marseille', text: 'Les clients de votre ville ne cherchent pas "Marseille" — ils cherchent votre commune. Sans ciblage local précis, vous passez à côté de ces recherches à fort potentiel.' },
    { icon: '📱', title: 'Site non adapté mobile', text: '67% des recherches locales se font sur mobile. Un site mal optimisé fait fuir vos visiteurs en secondes et plonge votre classement Google.' },
    { icon: '⚡', title: 'Chargement trop lent', text: 'Une page lente perd 53% de ses visiteurs. Google pénalise les sites lents dans ses classements — vous laissant derrière vos concurrents optimisés.' }
  ],
  suburb_toulouse: [
    { icon: '🔍', title: 'Invisible localement', text: 'Vos clients cherchent votre service dans votre ville précise — pas dans la métropole toulousaine en général. Sans page locale ciblée, vous ratez ces recherches qualifiées.' },
    { icon: '📱', title: 'Site non adapté mobile', text: '67% des recherches locales se font sur mobile. Un site mal affiché sur téléphone fait fuir vos visiteurs en 3 secondes et nuit à votre visibilité Google.' },
    { icon: '⚡', title: 'Chargement trop lent', text: 'Une page lente perd 53% de ses visiteurs et est pénalisée par Google — vous laissant derrière vos concurrents mieux optimisés dans la métropole.' }
  ],
  suburb_nantes: [
    { icon: '🔍', title: 'Noyé dans la métropole nantaise', text: 'Vos clients cherchent votre service dans votre commune précise. Sans ciblage SEO local, vous êtes invisible pour ces recherches à fort potentiel de conversion.' },
    { icon: '📱', title: 'Site non adapté mobile', text: '67% des recherches locales se font sur mobile. Un mauvais affichage fait fuir les visiteurs en secondes et nuit à votre référencement Google.' },
    { icon: '⚡', title: 'Chargement trop lent', text: 'Une page lente perd 53% de ses visiteurs. Google en tient compte dans le classement — vous laissant derrière des sites plus rapides.' }
  ],
  suburb_bordeaux: [
    { icon: '🔍', title: 'Invisible dans la CUB', text: 'La Communauté urbaine de Bordeaux regroupe 28 communes. Vos clients cherchent votre service dans votre commune — pas dans Bordeaux en général. Un ciblage précis est indispensable.' },
    { icon: '📱', title: 'Site non adapté mobile', text: '67% des recherches locales se font sur mobile. Un site mal optimisé fait fuir vos visiteurs en 3 secondes et nuit à votre positionnement Google.' },
    { icon: '⚡', title: 'Chargement trop lent', text: 'Une page lente perd 53% de ses visiteurs et est pénalisée par Google — vous laissant derrière vos concurrents de la métropole bordelaise.' }
  ],
  suburb_montpellier: [
    { icon: '🔍', title: 'Invisible localement', text: 'Les clients cherchent votre service dans leur commune, pas dans "Montpellier". Sans ciblage précis, vous ratez ces recherches locales qualifiées.' },
    { icon: '📱', title: 'Site non adapté mobile', text: '67% des recherches locales se font sur mobile. Un mauvais affichage fait fuir les visiteurs en secondes et nuit à votre référencement Google.' },
    { icon: '⚡', title: 'Chargement trop lent', text: 'Une page lente perd 53% de ses visiteurs et est pénalisée par Google dans les classements locaux.' }
  ],
  suburb_rennes: [
    { icon: '🔍', title: 'Invisible dans la métropole rennaise', text: 'La métropole rennaise regroupe 43 communes. Vos clients cherchent votre service dans leur commune précise. Sans ciblage local, vous ratez ces recherches qualifiées.' },
    { icon: '📱', title: 'Site non adapté mobile', text: '67% des recherches locales se font sur mobile. Un site mal affiché fait fuir vos visiteurs en secondes et nuit à votre visibilité Google.' },
    { icon: '⚡', title: 'Chargement trop lent', text: 'Une page lente perd 53% de ses visiteurs et est pénalisée par Google — vous laissant derrière des concurrents mieux optimisés.' }
  ],
  suburb_nice: [
    { icon: '🔍', title: 'Invisible sur la Côte d\'Azur', text: 'Les clients de la Côte d\'Azur cherchent votre service dans leur commune précise. Sans ciblage local précis, vous passez à côté de recherches à fort potentiel.' },
    { icon: '📱', title: 'Site non adapté mobile', text: '67% des recherches locales se font sur mobile. Un site mal optimisé fait fuir vos visiteurs en 3 secondes et nuit à votre classement Google.' },
    { icon: '⚡', title: 'Chargement trop lent', text: 'Une page lente perd 53% de ses visiteurs et est pénalisée par Google — vous laissant derrière vos concurrents de la Côte d\'Azur.' }
  ],
  ville: [
    { icon: '🔍', title: 'Pas de SEO local', text: 'Un site sans optimisation locale n\'apparaît pas dans les recherches "[service] [votre ville]". Google ne sait pas que vous existez dans votre zone géographique.' },
    { icon: '📱', title: 'Site non adapté mobile', text: '67% des recherches locales se font sur mobile. Un site qui s\'affiche mal sur téléphone fait fuir vos visiteurs en moins de 3 secondes.' },
    { icon: '⏳', title: 'Chargement trop lent', text: 'Une page qui prend plus de 3 secondes perd 53% de ses visiteurs. Et Google vous pénalise dans les résultats de recherche locaux.' }
  ]
};

function encodeWA(city) {
  return encodeURIComponent(`Bonjour, je cherche une agence web à ${city}`);
}

function generatePage(city) {
  const type = city.type || 'ville';
  const cards = problemVariants[type] || problemVariants.ville;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Agence web à ${city.name} — Création de sites web | Pixel Studio</title>
<meta name="description" content="Pixel Studio, agence web à ${city.name} : création de sites web qui convertissent, SEO local, livraison en 72h. Devis gratuit et maquette incluse avant paiement.">
<link rel="canonical" href="https://pixelstudioo.fr/agence-web-${city.slug}.html">
<meta property="og:title" content="Agence web à ${city.name} — Pixel Studio">
<meta property="og:description" content="Création de sites web professionnels à ${city.name} (${city.dept}). SEO local, design sur mesure, livraison rapide. Devis gratuit.">
<meta property="og:url" content="https://pixelstudioo.fr/agence-web-${city.slug}.html">
<meta property="og:image" content="https://pixelstudioo.fr/og-cover.jpg">
<meta property="og:type" content="website">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"ProfessionalService","name":"Pixel Studio","url":"https://pixelstudioo.fr/","image":"https://pixelstudioo.fr/og-cover.jpg","description":"Agence web à ${city.name} : création de sites web qui convertissent, SEO local, livraison rapide.","telephone":"+212 7 87 48 97 91","priceRange":"€€","areaServed":"${city.name}","address":{"@type":"PostalAddress","addressLocality":"${city.name}","postalCode":"${city.zip}","addressCountry":"FR"},"geo":{"@type":"GeoCoordinates","latitude":${city.lat},"longitude":${city.lng}}}
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{--accent:#F72585;--sky:#7DD3FC;--green:#4ADE80;--muted:rgba(255,255,255,.55);--line:rgba(255,255,255,.1);--display:'Bricolage Grotesque',system-ui,sans-serif;--body:'Inter',system-ui,sans-serif}
html{scroll-behavior:smooth}
body{background:#050810;color:#fff;font-family:var(--body);font-size:16px;line-height:1.7;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
.wrap{max-width:1100px;margin:0 auto;padding:0 28px}
nav{background:rgba(5,8,16,.97);border-bottom:1px solid rgba(255,255,255,.08);padding:0 28px;height:66px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:100}
.nav-logo{font-family:var(--display);font-size:20px;font-weight:800;letter-spacing:-.04em;color:#fff}
.nav-logo span{color:var(--accent)}
.nav-links{display:flex;align-items:center;gap:24px}
.nav-links a{font-size:14px;color:rgba(255,255,255,.7);transition:.2s}
.nav-links a:hover{color:#fff}
.nav-cta{background:linear-gradient(120deg,var(--accent),#E8C87C);color:#fff;font-family:var(--display);font-weight:700;font-size:13px;padding:10px 20px;border-radius:50px;transition:.2s}
.nav-cta:hover{opacity:.88}
@media(max-width:700px){.nav-links{display:none}}
.hero-lp{padding:88px 0 72px;position:relative;overflow:hidden}
.hero-lp::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse 70% 60% at 15% 50%,rgba(124,58,237,.18) 0%,transparent 100%),radial-gradient(ellipse 60% 50% at 85% 20%,rgba(200,150,45,.12) 0%,transparent 100%);pointer-events:none}
.hero-lp .tag{display:inline-flex;align-items:center;font-family:var(--display);font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--accent);background:rgba(200,150,45,.1);border:1px solid rgba(200,150,45,.2);padding:6px 14px;border-radius:50px;margin-bottom:22px}
.hero-lp h1{font-family:var(--display);font-size:clamp(36px,6vw,64px);font-weight:800;letter-spacing:-.04em;line-height:1.05;color:#fff;margin-bottom:20px;max-width:800px}
.hero-lp h1 em{color:var(--accent);font-style:normal}
.hero-lp .lead{font-size:18px;color:var(--muted);max-width:56ch;margin-bottom:36px;line-height:1.65}
.btn-pink{background:linear-gradient(120deg,var(--accent),#E8C87C);color:#fff;font-family:var(--display);font-weight:700;font-size:15px;padding:15px 30px;border-radius:50px;display:inline-flex;align-items:center;gap:8px;transition:.25s;box-shadow:0 8px 24px rgba(200,150,45,.3);border:none;cursor:pointer}
.btn-pink:hover{transform:translateY(-2px);box-shadow:0 12px 32px rgba(200,150,45,.4)}
.btn-ghost{background:rgba(255,255,255,.06);color:#fff;font-family:var(--display);font-weight:600;font-size:15px;padding:15px 30px;border-radius:50px;border:1px solid rgba(255,255,255,.15);display:inline-flex;align-items:center;gap:8px;transition:.25s}
.btn-ghost:hover{background:rgba(255,255,255,.1)}
.hero-btns{display:flex;gap:14px;flex-wrap:wrap}
.hero-stats{display:flex;gap:40px;margin-top:52px;padding-top:40px;border-top:1px solid rgba(255,255,255,.08);flex-wrap:wrap}
.stat-n{font-family:var(--display);font-size:36px;font-weight:900;color:#fff;letter-spacing:-.03em;line-height:1}
.stat-n span{color:var(--accent)}
.stat-l{font-size:13px;color:var(--muted);margin-top:4px}
section{padding:80px 0}
.sec-tag{display:inline-flex;align-items:center;font-family:var(--display);font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--accent);background:rgba(200,150,45,.1);border:1px solid rgba(200,150,45,.2);padding:5px 13px;border-radius:50px;margin-bottom:16px}
h2{font-family:var(--display);font-size:clamp(26px,4vw,42px);font-weight:800;letter-spacing:-.035em;line-height:1.1;color:#fff;margin-bottom:16px}
.sec-lead{font-size:17px;color:var(--muted);max-width:56ch;line-height:1.65;margin-bottom:48px}
.prob-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:40px}
.prob-card{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:28px 26px}
.prob-icon{font-size:32px;margin-bottom:14px}
.prob-card h3{font-family:var(--display);font-size:17px;font-weight:700;color:#fff;margin-bottom:8px}
.prob-card p{font-size:14px;color:var(--muted);line-height:1.6}
@media(max-width:700px){.prob-grid{grid-template-columns:1fr}}
.offer-grid{display:grid;grid-template-columns:1fr 1fr;gap:32px;align-items:center}
.offer-text h2{margin-bottom:20px}
.offer-list{list-style:none;display:flex;flex-direction:column;gap:14px;margin-bottom:32px}
.offer-list li{display:flex;align-items:flex-start;gap:12px;font-size:15px;color:rgba(255,255,255,.85)}
.offer-list li::before{content:'✓';color:var(--green);font-weight:800;font-size:16px;flex-shrink:0;margin-top:2px}
.offer-box{background:linear-gradient(135deg,rgba(200,150,45,.08),rgba(124,58,237,.06));border:1px solid rgba(200,150,45,.2);border-radius:20px;padding:36px 32px}
.offer-box .price-was{font-family:var(--display);font-size:14px;color:rgba(255,255,255,.35);text-decoration:line-through;margin-bottom:4px}
.offer-box .price-now{font-family:var(--display);font-size:48px;font-weight:900;color:var(--green);letter-spacing:-.04em;line-height:1;margin-bottom:6px}
.offer-box .price-label{font-size:13px;color:var(--muted);margin-bottom:24px}
@media(max-width:800px){.offer-grid{grid-template-columns:1fr}}
.process-steps{display:flex;flex-direction:column;gap:0;margin-top:40px;max-width:700px}
.step{display:grid;grid-template-columns:56px 1fr;gap:20px;padding:28px 0;border-bottom:1px solid rgba(255,255,255,.07)}
.step:last-child{border-bottom:none}
.step-num{font-family:var(--display);font-size:32px;font-weight:900;color:rgba(200,150,45,.35);letter-spacing:-.04em;line-height:1;padding-top:4px}
.step h3{font-family:var(--display);font-size:18px;font-weight:700;color:#fff;margin-bottom:6px}
.step p{font-size:14px;color:var(--muted);line-height:1.6}
.faq{max-width:760px;margin:0 auto}
details{border-bottom:1px solid rgba(255,255,255,.08);padding:20px 0}
details:first-of-type{border-top:1px solid rgba(255,255,255,.08)}
summary{font-family:var(--display);font-size:16px;font-weight:700;color:#fff;cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:16px}
summary::-webkit-details-marker{display:none}
summary::after{content:'+';color:var(--accent);font-size:22px;font-weight:400;flex-shrink:0}
details[open] summary::after{content:'−'}
details p{font-size:14.5px;color:var(--muted);line-height:1.7;margin-top:14px}
.cta-band{background:linear-gradient(135deg,rgba(200,150,45,.1),rgba(124,58,237,.08));border:1px solid rgba(200,150,45,.2);border-radius:24px;padding:64px 48px;text-align:center;margin:80px 0}
.cta-band h2{margin-bottom:14px}
.cta-band p{font-size:17px;color:var(--muted);margin-bottom:36px;max-width:50ch;margin-left:auto;margin-right:auto}
.cta-btns{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}
.internal-links{display:flex;gap:12px;flex-wrap:wrap;margin-top:48px}
.int-link{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:50px;padding:8px 18px;font-size:13px;color:rgba(255,255,255,.65);transition:.2s}
.int-link:hover{border-color:rgba(200,150,45,.35);color:#fff}
footer{background:rgba(255,255,255,.03);border-top:1px solid var(--line);padding:32px 28px;text-align:center}
footer p{font-size:13px;color:var(--muted)}
footer a{color:var(--accent)}
</style>
</head>
<body>

<nav>
  <a href="index.html" class="nav-logo">Pixel<span>Studio</span></a>
  <div class="nav-links">
    <a href="index.html#services">Services</a>
    <a href="index.html#projets">Projets</a>
    <a href="blog.html">Blog</a>
  </div>
  <a href="https://wa.me/212787489791?text=${encodeWA(city.name)}" class="nav-cta">Devis gratuit →</a>
</nav>

<div class="wrap">

  <section class="hero-lp">
    <div class="tag">📍 Agence web — ${city.name} (${city.dept})</div>
    <h1>Agence web à ${city.name} —<br><em>des sites qui convertissent</em><br>vos visiteurs en clients.</h1>
    <p class="lead">Pixel Studio conçoit des sites web professionnels pour les entrepreneurs et TPE/PME de ${city.name} et du ${city.dept}. ${city.name}, ${city.context}, mérite des entreprises aussi visibles en ligne qu'efficaces sur le terrain. Design sur mesure, SEO local inclus, livraison en 72h à 2 semaines.</p>
    <div class="hero-btns">
      <a href="https://wa.me/212787489791?text=${encodeWA(city.name)}" class="btn-pink">Obtenir mon devis gratuit →</a>
      <a href="index.html#projets" class="btn-ghost">Voir nos réalisations</a>
    </div>
    <div class="hero-stats">
      <div><div class="stat-n">72<span>h</span></div><div class="stat-l">Délai de livraison minimum</div></div>
      <div><div class="stat-n">0<span>€</span></div><div class="stat-l">Maquette offerte avant paiement</div></div>
      <div><div class="stat-n">100<span>%</span></div><div class="stat-l">Code source vous appartient</div></div>
    </div>
  </section>

  <section>
    <div class="sec-tag">Le problème</div>
    <h2>Pourquoi votre business de ${city.name}<br>est invisible sur Google</h2>
    <p class="sec-lead">Chaque jour, des dizaines de clients potentiels à ${city.name} cherchent votre service. La plupart ne vous trouvent jamais. Voici pourquoi.</p>
    <div class="prob-grid">
      <div class="prob-card"><div class="prob-icon">${cards[0].icon}</div><h3>${cards[0].title}</h3><p>${cards[0].text}</p></div>
      <div class="prob-card"><div class="prob-icon">${cards[1].icon}</div><h3>${cards[1].title}</h3><p>${cards[1].text}</p></div>
      <div class="prob-card"><div class="prob-icon">${cards[2].icon}</div><h3>${cards[2].title}</h3><p>${cards[2].text}</p></div>
    </div>
  </section>

  <section style="border-top:1px solid rgba(255,255,255,.06);padding-top:80px">
    <div class="offer-grid">
      <div class="offer-text">
        <div class="sec-tag">Notre offre</div>
        <h2>Un site web à ${city.name}<br>qui travaille pour vous</h2>
        <ul class="offer-list">
          <li>Design sur mesure adapté à votre secteur et vos clients de ${city.name}</li>
          <li>SEO local ${city.name} intégré dès la conception — Google Maps + recherche organique</li>
          <li>100% responsive — parfait sur mobile, tablette et desktop</li>
          <li>Copywriting inclus — on écrit vos textes, vous ne rédigez rien</li>
          <li>Livraison en 72h à 2 semaines selon le projet</li>
          <li>Code source à vous dès la livraison — aucun abonnement caché</li>
          <li>Maquette gratuite avant tout paiement</li>
        </ul>
        <a href="https://wa.me/212787489791?text=${encodeWA(city.name)}" class="btn-pink">Démarrer mon projet →</a>
      </div>
      <div class="offer-box">
        <div class="price-was">Valeur normale : 79€</div>
        <div class="price-now">GRATUIT</div>
        <div class="price-label">Votre site V1 — offre limitée aujourd'hui</div>
        <p style="font-size:14px;color:rgba(255,255,255,.6);line-height:1.6;margin-bottom:20px">Première version de votre site livrée gratuitement pour valider ensemble le design et le contenu avant de passer à la version complète.</p>
        <a href="https://wa.me/212787489791?text=Bonjour%2C%20je%20veux%20mon%20site%20V1%20gratuit" class="btn-pink" style="width:100%;justify-content:center">Je veux mon site gratuit →</a>
      </div>
    </div>
  </section>

  <section style="border-top:1px solid rgba(255,255,255,.06);padding-top:80px">
    <div class="sec-tag">Comment ça marche</div>
    <h2>De l'idée à la mise en ligne<br>en 4 étapes</h2>
    <div class="process-steps">
      <div class="step">
        <div class="step-num">01</div>
        <div><h3>Échange de 15 minutes</h3><p>On discute de votre activité à ${city.name}, vos clients, vos objectifs. Par WhatsApp — 100% digital, aucun déplacement nécessaire.</p></div>
      </div>
      <div class="step">
        <div class="step-num">02</div>
        <div><h3>Maquette gratuite sous 48h</h3><p>On vous envoie une maquette visuelle de votre site avant tout paiement. Vous validez, modifiez, ou partez sans rien devoir.</p></div>
      </div>
      <div class="step">
        <div class="step-num">03</div>
        <div><h3>Développement & copywriting</h3><p>On développe votre site et rédige tous vos textes. SEO local ${city.name} intégré dès cette étape — ville, quartiers, ${city.dept}.</p></div>
      </div>
      <div class="step">
        <div class="step-num">04</div>
        <div><h3>Mise en ligne & suivi</h3><p>Votre site est en ligne, testé, optimisé. Code source livré. On reste disponibles pour les ajustements post-lancement.</p></div>
      </div>
    </div>
  </section>

  <section style="border-top:1px solid rgba(255,255,255,.06);padding-top:80px">
    <div class="sec-tag">FAQ</div>
    <h2>Questions fréquentes</h2>
    <div class="faq" style="margin-top:32px">
      <details>
        <summary>Combien coûte un site web à ${city.name} ?</summary>
        <p>Nos tarifs démarrent à partir de 490€ pour un site vitrine professionnel. On commence toujours par une maquette gratuite pour que vous sachiez exactement ce que vous obtenez avant de vous engager. Contactez-nous pour un devis personnalisé sans engagement.</p>
      </details>
      <details>
        <summary>Vous intervenez à ${city.name} depuis Reims — est-ce un problème ?</summary>
        <p>Non. On travaille 100% en digital — WhatsApp, Calendly, e-mail. C'est ce qui nous permet d'être réactifs et de livrer en 72h. Nos clients sont à ${city.name}, Reims, Paris, et dans toute la France. La distance n'a aucun impact sur la qualité ni les délais.</p>
      </details>
      <details>
        <summary>Combien de temps pour créer mon site à ${city.name} ?</summary>
        <p>Un site vitrine simple peut être livré en 72h à 5 jours. Un site e-commerce ou plus complexe prend 1 à 2 semaines. Le planning est défini dès le départ et on respecte les délais annoncés.</p>
      </details>
      <details>
        <summary>Mon site sera-t-il bien référencé sur Google à ${city.name} ?</summary>
        <p>Oui, le SEO local est intégré dès la conception : balises optimisées, contenu ciblé sur ${city.name} et le ${city.dept}, schema.org pour Google Maps, conseils pour votre fiche Google Business Profile. Les résultats s'installent sur 2 à 6 mois selon la concurrence dans votre secteur.</p>
      </details>
      <details>
        <summary>À qui appartient le site une fois livré ?</summary>
        <p>Le code source vous appartient à 100% dès la livraison. Aucun abonnement mensuel obligatoire, pas de dépendance à notre plateforme. Hébergez où vous voulez, modifiez avec qui vous voulez.</p>
      </details>
    </div>
  </section>

  <div class="cta-band">
    <h2>Prêt à vous démarquer<br>sur Google à ${city.name} ?</h2>
    <p>Devis gratuit en moins de 24h. Maquette offerte avant paiement. Aucun engagement.</p>
    <div class="cta-btns">
      <a href="https://wa.me/212787489791?text=${encodeWA(city.name)}" class="btn-pink">Démarrer sur WhatsApp →</a>
      <a class="btn-ghost" href="https://wa.me/212787489791?text=Bonjour%2C%20je%20souhaite%20r%C3%A9server%20un%20appel%20gratuit" target="_blank" rel="noopener">Réservez un appel gratuit</a>
    </div>
  </div>

  <div style="padding-bottom:60px">
    <p style="font-size:13px;color:var(--muted);margin-bottom:14px">Autres villes & services :</p>
    <div class="internal-links">
      <a href="agence-web-reims.html" class="int-link">Agence web Reims →</a>
      <a href="agence-web-paris.html" class="int-link">Agence web Paris →</a>
      <a href="creation-site-restaurant.html" class="int-link">Site web restaurant →</a>
      <a href="creation-site-medecin.html" class="int-link">Site web médecin →</a>
      <a href="index.html" class="int-link">Accueil Pixel Studio →</a>
    </div>
  </div>

</div>

<footer>
  <p><a href="index.html">← Retour au site Pixel Studio</a> &nbsp;·&nbsp; <a href="agence-web-reims.html">Agence web Reims</a> &nbsp;·&nbsp; <a href="agence-web-paris.html">Agence web Paris</a> &nbsp;·&nbsp; © 2026 Pixel Studio</p>
</footer>

</body>
</html>`;
}

// Generate pages
let generated = 0;
let skipped = 0;
const newSitemapEntries = [];

cities.forEach(city => {
  if (city.skip) { skipped++; return; }
  const filename = `agence-web-${city.slug}.html`;
  const filepath = path.join(OUT_DIR, filename);
  if (fs.existsSync(filepath)) { skipped++; return; }
  fs.writeFileSync(filepath, applySkin(generatePage(city), path.basename(filepath)), 'utf8');
  newSitemapEntries.push(`  <url><loc>https://pixelstudioo.fr/${filename}</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>`);
  generated++;
  console.log(`✓ ${filename}`);
});

// Append to sitemap
if (newSitemapEntries.length > 0) {
  let sitemap = fs.readFileSync(path.join(OUT_DIR, 'sitemap.xml'), 'utf8');
  sitemap = sitemap.replace('</urlset>', newSitemapEntries.join('\n') + '\n</urlset>');
  fs.writeFileSync(path.join(OUT_DIR, 'sitemap.xml'), sitemap, 'utf8');
  console.log(`\nSitemap updated with ${newSitemapEntries.length} new entries.`);
}

console.log(`\nDone: ${generated} generated, ${skipped} skipped.`);
