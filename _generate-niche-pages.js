const fs = require('fs');
const path = require('path');
const { applySkin } = require('./_skin.js');

const data = require('./_niche-data.json');
const OUT_DIR = __dirname;

function encodeWA(niche, city) {
  return encodeURIComponent(`Bonjour, je cherche un site web pour mon ${niche.name.toLowerCase()} à ${city.name}`);
}

function generatePage(niche, city) {
  const waMsg = encodeWA(niche, city);
  const cityPageSlug = `agence-web-${city.slug}.html`;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Site web pour ${niche.name} à ${city.name} — Pixel Studio</title>
<meta name="description" content="Pixel Studio crée votre site web de ${niche.name.toLowerCase()} à ${city.name} : design sur mesure, SEO local, livraison en 72h. Maquette gratuite avant paiement. Devis en 24h.">
<link rel="canonical" href="https://pixelstudioo.fr/agence-web-${niche.slug}-${city.slug}.html">
<meta property="og:title" content="Site web ${niche.name} à ${city.name} — Pixel Studio">
<meta property="og:description" content="Créez votre site de ${niche.name.toLowerCase()} à ${city.name} avec Pixel Studio. SEO local inclus, maquette gratuite, livraison en 72h.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://pixelstudioo.fr/agence-web-${niche.slug}-${city.slug}.html">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"ProfessionalService","name":"Pixel Studio","url":"https://pixelstudioo.fr/","description":"Agence web spécialisée dans la création de sites internet pour les ${niche.nameLong}s à ${city.name}. Design sur mesure, SEO local, livraison en 72h.","telephone":"+212 7 87 48 97 91","email":"contact@pixelstudioo.fr","areaServed":["${city.name}","${city.region}","France"],"address":{"@type":"PostalAddress","addressLocality":"Reims","postalCode":"51100","addressCountry":"FR"},"priceRange":"€€"}
</script>
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[${niche.faqs.map(f => `{"@type":"Question","name":${JSON.stringify(f.q)},"acceptedAnswer":{"@type":"Answer","text":${JSON.stringify(f.a)}}}`).join(',')}]}
</script>
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{--accent:#F72585;--muted:rgba(255,255,255,.55);--line:rgba(255,255,255,.08);--display:'Bricolage Grotesque',system-ui,sans-serif;--body:'Inter',system-ui,sans-serif}
html{scroll-behavior:smooth}
body{background:#050810;color:#fff;font-family:var(--body);font-size:16px;line-height:1.7;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
img{max-width:100%;display:block}
.wrap{max-width:1080px;margin:0 auto;padding:0 32px}

/* NAV */
nav{position:sticky;top:0;z-index:100;background:rgba(5,8,16,.95);backdrop-filter:blur(16px);border-bottom:1px solid var(--line);height:64px;display:flex;align-items:center;padding:0 32px;justify-content:space-between}
.nav-logo{font-family:var(--display);font-size:19px;font-weight:800;letter-spacing:-.04em;color:#fff}
.nav-logo span{color:var(--accent)}
.nav-cta{background:var(--accent);color:#fff;font-family:var(--display);font-weight:700;font-size:13px;padding:9px 20px;border-radius:6px;transition:opacity .2s}
.nav-cta:hover{opacity:.85}

/* HERO */
.hero{padding:96px 0 80px;border-bottom:1px solid var(--line)}
.hero-kicker{font-family:var(--display);font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--accent);margin-bottom:22px}
.hero h1{font-family:var(--display);font-size:clamp(38px,6vw,70px);font-weight:800;letter-spacing:-.04em;line-height:1.02;max-width:14ch;margin-bottom:24px}
.hero h1 em{font-style:normal;color:var(--accent)}
.hero-lead{font-size:clamp(16px,1.8vw,18px);color:var(--muted);max-width:50ch;line-height:1.7;margin-bottom:40px}
.hero-actions{display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.btn-main{background:var(--accent);color:#fff;font-family:var(--display);font-weight:700;font-size:15px;padding:14px 26px;border-radius:6px;display:inline-flex;align-items:center;gap:8px;transition:opacity .2s}
.btn-main:hover{opacity:.88}
.btn-sec{color:rgba(255,255,255,.6);font-size:14px;font-family:var(--display);font-weight:600;text-decoration:underline;text-underline-offset:3px;transition:color .2s}
.btn-sec:hover{color:#fff}
.hero-note{margin-top:32px;font-size:13px;color:rgba(255,255,255,.35);display:flex;align-items:center;gap:8px}
.hero-note::before{content:"";display:inline-block;width:20px;height:1px;background:rgba(255,255,255,.2)}

/* PROBLEMS */
.problems{padding:80px 0;border-bottom:1px solid var(--line)}
.problems h2{font-family:var(--display);font-size:clamp(24px,3.5vw,38px);font-weight:800;letter-spacing:-.035em;max-width:22ch;margin-bottom:56px;line-height:1.1}
.prob-list{display:flex;flex-direction:column;gap:0}
.prob-row{display:grid;grid-template-columns:64px 1fr;gap:24px;padding:32px 0;border-top:1px solid var(--line);align-items:start}
.prob-row:last-child{border-bottom:1px solid var(--line)}
.prob-num{font-family:var(--display);font-size:13px;font-weight:700;color:rgba(255,255,255,.2);letter-spacing:.04em;padding-top:4px}
.prob-body h3{font-family:var(--display);font-size:19px;font-weight:700;margin-bottom:8px;letter-spacing:-.02em}
.prob-body p{font-size:15px;color:var(--muted);line-height:1.65;max-width:58ch}

/* FEATURES */
.features{padding:80px 0;border-bottom:1px solid var(--line)}
.features-head{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start;margin-bottom:56px}
.features h2{font-family:var(--display);font-size:clamp(24px,3.5vw,38px);font-weight:800;letter-spacing:-.035em;line-height:1.1}
.features-intro{font-size:16px;color:var(--muted);line-height:1.7;padding-top:6px}
.feat-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:1px;background:var(--line);border:1px solid var(--line)}
.feat-item{background:#050810;padding:22px 24px;font-family:var(--display);font-size:15px;font-weight:600;color:#fff}
.feat-item span{display:block;font-size:12px;font-weight:400;color:var(--muted);margin-top:4px;font-family:var(--body)}

/* OFFER */
.offer-section{padding:80px 0;border-bottom:1px solid var(--line)}
.offer-box{display:grid;grid-template-columns:1fr auto;gap:48px;align-items:center;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.1);padding:44px 48px;border-radius:4px}
.offer-box h2{font-family:var(--display);font-size:clamp(22px,3vw,32px);font-weight:800;letter-spacing:-.035em;margin-bottom:14px}
.offer-box p{font-size:15px;color:var(--muted);max-width:46ch;line-height:1.65;margin-bottom:20px}
.offer-tags{display:flex;gap:8px;flex-wrap:wrap}
.offer-tag{font-size:12px;font-family:var(--display);font-weight:600;color:rgba(255,255,255,.5);border:1px solid rgba(255,255,255,.1);padding:4px 12px;border-radius:3px}
.offer-price{text-align:right;flex-shrink:0}
.offer-price .amount{font-family:var(--display);font-size:54px;font-weight:900;letter-spacing:-.04em;line-height:1}
.offer-price .from{font-size:13px;color:var(--muted);margin-bottom:4px}
.offer-price .free{font-size:12px;color:rgba(74,222,128,.8);margin-top:8px;font-family:var(--display);font-weight:600}

/* FAQ */
.faq-section{padding:80px 0;border-bottom:1px solid var(--line)}
.faq-section h2{font-family:var(--display);font-size:clamp(24px,3.5vw,38px);font-weight:800;letter-spacing:-.035em;margin-bottom:48px}
.faq-item{padding:28px 0;border-top:1px solid var(--line);display:grid;grid-template-columns:1fr 2fr;gap:32px}
.faq-item:last-child{border-bottom:1px solid var(--line)}
.faq-q{font-family:var(--display);font-size:16px;font-weight:700;letter-spacing:-.02em;line-height:1.35;color:rgba(255,255,255,.9)}
.faq-a{font-size:15px;color:var(--muted);line-height:1.7}

/* LINKS */
.links-section{padding:56px 0;border-bottom:1px solid var(--line)}
.links-section p{font-size:14px;color:rgba(255,255,255,.35);margin-bottom:20px;font-family:var(--display);font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.links-row{display:flex;gap:8px;flex-wrap:wrap}
.link-item{font-size:14px;color:rgba(255,255,255,.6);font-family:var(--display);font-weight:500;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.15);transition:color .2s;padding-right:20px}
.link-item:hover{color:#fff}

/* CTA */
.cta-section{padding:96px 0}
.cta-section h2{font-family:var(--display);font-size:clamp(28px,4.5vw,52px);font-weight:800;letter-spacing:-.04em;line-height:1.05;margin-bottom:16px;max-width:18ch}
.cta-section p{font-size:16px;color:var(--muted);margin-bottom:36px;max-width:44ch}

footer{border-top:1px solid var(--line);padding:28px 32px;display:flex;justify-content:space-between;align-items:center}
footer p{font-size:13px;color:rgba(255,255,255,.3)}
footer a{color:rgba(255,255,255,.5);transition:color .2s}
footer a:hover{color:#fff}

@media(max-width:768px){
  .problems h2,.features h2,.faq-section h2,.cta-section h2{max-width:100%}
  .features-head{grid-template-columns:1fr}
  .feat-grid{grid-template-columns:1fr}
  .offer-box{grid-template-columns:1fr;gap:28px}
  .offer-price{text-align:left}
  .faq-item{grid-template-columns:1fr}
  footer{flex-direction:column;gap:12px;text-align:center}
}
</style>
</head>
<body>

<nav>
  <a href="index.html" class="nav-logo">Pixel<span>Studio</span></a>
  <a href="https://wa.me/212787489791?text=${waMsg}" class="nav-cta" target="_blank" rel="noopener">Devis gratuit</a>
</nav>

<!-- HERO -->
<section class="hero">
  <div class="wrap">
    <div class="hero-kicker">${niche.name} · ${city.name}</div>
    <h1>Site web<br><em>${niche.name.toLowerCase()}</em><br>à ${city.name}.</h1>
    <p class="hero-lead">${niche.intro} Pixel Studio crée votre site sur mesure — SEO local ciblé ${city.name}, copywriting inclus, code source à vous dès la livraison.</p>
    <div class="hero-actions">
      <a href="https://wa.me/212787489791?text=${waMsg}" class="btn-main" target="_blank" rel="noopener">Obtenir ma maquette gratuite →</a>
      <a href="index.html#offres" class="btn-sec">Voir les tarifs</a>
    </div>
    <div class="hero-note">Maquette incluse avant paiement · Réponse sous 24h</div>
  </div>
</section>

<!-- PROBLÈMES -->
<section class="problems">
  <div class="wrap">
    <h2>Ce qui coûte des clients à votre ${niche.name.toLowerCase()}.</h2>
    <div class="prob-list">
      ${niche.problems.map((p, i) => `
      <div class="prob-row">
        <div class="prob-num">0${i+1}</div>
        <div class="prob-body">
          <h3>${p.title}</h3>
          <p>${p.text}</p>
        </div>
      </div>`).join('')}
    </div>
  </div>
</section>

<!-- FONCTIONNALITÉS -->
<section class="features">
  <div class="wrap">
    <div class="features-head">
      <h2>Ce qu'on intègre dans votre site.</h2>
      <p class="features-intro">Chaque fonctionnalité est là pour une raison précise — convertir un visiteur en client, pas pour faire joli.</p>
    </div>
    <div class="feat-grid">
      ${niche.features.map(f => `<div class="feat-item">${f}</div>`).join('')}
    </div>
  </div>
</section>

<!-- OFFRE -->
<section class="offer-section">
  <div class="wrap">
    <div class="offer-box">
      <div>
        <h2>Site web ${niche.name} à ${city.name}</h2>
        <p>Design sur mesure, SEO ciblé sur les recherches de ${city.name}, copywriting inclus. Code source à vous à la livraison — vous n'êtes jamais dépendant de nous.</p>
        <div class="offer-tags">
          <span class="offer-tag">Design sur mesure</span>
          <span class="offer-tag">SEO ${city.name}</span>
          <span class="offer-tag">Code source inclus</span>
          <span class="offer-tag">Livraison 72h–2 sem.</span>
        </div>
      </div>
      <div class="offer-price">
        <div class="from">À partir de</div>
        <div class="amount">490€</div>
        <a href="https://wa.me/212787489791?text=${waMsg}" class="btn-main" target="_blank" rel="noopener" style="margin-top:20px;font-size:14px">Démarrer →</a>
        <div class="free">Maquette gratuite avant paiement</div>
      </div>
    </div>
  </div>
</section>

<!-- FAQ -->
<section class="faq-section">
  <div class="wrap">
    <h2>Questions fréquentes.</h2>
    ${niche.faqs.map(f => `
    <div class="faq-item">
      <div class="faq-q">${f.q}</div>
      <div class="faq-a">${f.a}</div>
    </div>`).join('')}
  </div>
</section>

<!-- LIENS INTERNES -->
<section class="links-section">
  <div class="wrap">
    <p>Voir aussi</p>
    <div class="links-row">
      <a href="${cityPageSlug}" class="link-item">Agence web ${city.name}</a>
      <a href="index.html#services" class="link-item">Tous nos services</a>
      <a href="index.html#offres" class="link-item">Tarifs</a>
      <a href="blog.html" class="link-item">Blog</a>
    </div>
  </div>
</section>

<!-- CTA FINAL -->
<section class="cta-section">
  <div class="wrap">
    <h2>Votre site de ${niche.name.toLowerCase()} à ${city.name}.</h2>
    <p>Devis gratuit sous 24h. Maquette incluse. Code source à vous dès la livraison.</p>
    <a href="https://wa.me/212787489791?text=${waMsg}" class="btn-main" target="_blank" rel="noopener">Obtenir mon devis gratuit →</a>
  </div>
</section>

<footer>
  <p>© 2026 Pixel Studio</p>
  <p><a href="index.html">Accueil</a> · <a href="${cityPageSlug}">Agence web ${city.name}</a> · <a href="index.html#contact">Contact</a></p>
</footer>

</body>
</html>`;
}

// Générer toutes les pages
let generated = 0;
const newUrls = [];

for (const niche of data.niches) {
  for (const city of data.cities) {
    const filename = `agence-web-${niche.slug}-${city.slug}.html`;
    const filepath = path.join(OUT_DIR, filename);
    fs.writeFileSync(filepath, applySkin(generatePage(niche, city), path.basename(filepath)), 'utf8');
    newUrls.push(`https://pixelstudioo.fr/${filename}`);
    generated++;
    console.log(`✓ ${filename}`);
  }
}

// Réécrire le sitemap proprement (évite les doublons)
const sitemapPath = path.join(OUT_DIR, 'sitemap.xml');
let sitemap = fs.readFileSync(sitemapPath, 'utf8');

// Supprimer les anciennes entrées niche déjà présentes
sitemap = sitemap.replace(/<url><loc>https:\/\/pixelstudioo\.fr\/agence-web-[a-z-]+-[a-z]+\.html<\/loc>.*?<\/url>\n/g, '');

const today = new Date().toISOString().split('T')[0];
const newEntries = newUrls.map(url =>
  `  <url><loc>${url}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`
).join('\n');

sitemap = sitemap.replace('</urlset>', `${newEntries}\n</urlset>`);
fs.writeFileSync(sitemapPath, sitemap, 'utf8');

console.log(`\n✅ ${generated} pages régénérées`);
console.log(`📍 Sitemap mis à jour`);
