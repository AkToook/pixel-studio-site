/* Habillage commun Pixeldor (refonte 2026).
   Applique à une page HTML : le menu capsule, le pied de page, les polices et /assets/site.css.
   - node _skin.js            → applique l'habillage à toutes les pages du site (relançable sans risque)
   - require('./_skin.js')    → applySkin(html, cheminRelatif) pour les générateurs
   La page d'accueil (index.html) a son propre gabarit et n'est pas touchée ici. */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;

// Pages laissées telles quelles : accueil, fichiers de vérification Google, outils internes,
// maquette client, pages d'atterrissage publicitaires (identité propre, /lp/lp.css).
const SKIP = new Set([
  'index.html', 'googleaadf3f7f348f5c58.html', 'googlec0448f4e358a3aff.html',
  'tracker_prospects_reims.html', 'whatsapp_courte_64.html', 'whatsapp_longue_50.html',
  'restaurant-dar-zitoune.html',
  'gestion-publicite.html', 'offre-site-web.html', 'pub-b2b.html', 'pub-btp.html', 'pub-immobilier.html',
]);
// Pixel Meta (Pixeldor CRM) : même chargeur que sur l'accueil, déclenché une fois les cookies
// « Marketing » acceptés (choix enregistré par le bandeau cookies dans ps_consent_v1).
const META_PIXEL =
  '<!-- Meta Pixel (Pixeldor CRM) : chargé uniquement après consentement « Marketing » -->\n' +
  '<script>function loadMetaPixel(){if(window._metaPixelLoaded)return;window._metaPixelLoaded=true;' +
  '!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};' +
  "if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;" +
  "s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');" +
  "fbq('init','1478661860502688');fbq('track','PageView');}" +
  "(function(){try{var c=JSON.parse(localStorage.getItem('ps_consent_v1'));if(c&&c.marketing)loadMetaPixel()}catch(e){}})();</script>\n";

// Pages dont on garde le menu et le pied de page d'origine (arabe, lecture de droite à gauche).
const KEEP_NAV = (rel) => rel.startsWith('ar/');

const DROPDOWN = '<span class="pdn-dd"><a href="/services.html">Services</a><span class="pdn-dd-menu">' +
  '<span class="pdn-dd-h">Studio de développement</span><a href="/creation-site-vitrine.html">Sites web</a><a href="/creation-application-mobile.html">Applications mobiles</a><a href="/creation-web-app.html">Web apps</a><a href="/creation-crm-erp.html">CRM / ERP</a>' +
  '<span class="pdn-dd-h">Agence de croissance et de visibilité</span><a href="/referencement-seo.html">SEO</a><a href="/google-ads.html">Google Ads</a><a href="/meta-ads.html">Meta Ads</a>' +
  '<span class="pdn-dd-h">Cabinet de conseil en stratégie et en croissance</span><a href="/conseil-strategie-digitale.html">Audits</a><a class="pdn-dd-all" href="/services.html">Tous les services</a></span></span>';

function navHtml(cta) {
  const ext = /^https?:/.test(cta) ? ' target="_blank" rel="noopener"' : '';
  return '<!--pdn-->\n<div class="pdn" id="pdn" role="banner">\n  <div class="pdn-in">\n' +
    '    <a href="/" class="pdn-logo"><i aria-hidden="true">P.</i>Pixeldor<span class="pd-vh">, accueil</span></a>\n' +
    '    <ul class="pdn-menu" id="pdnMenu">\n' +
    '      <li>' + DROPDOWN + '</li>\n' +
    '      <li><a href="/portfolio.html">Réalisations</a></li>\n' +
    '      <li><a href="/recrutement.html">On recrute</a></li>\n' +
    '      <li><a href="/blog.html">Blog</a></li>\n' +
    '      <li><a href="/contact.html">Contact</a></li>\n' +
    '    </ul>\n' +
    '    <a class="pdn-cta" href="' + cta + '"' + ext + '>Démarrer un projet</a>\n' +
    '    <button type="button" class="pdn-burger" id="pdnBurger" aria-label="Ouvrir le menu" aria-expanded="false"><span></span><span></span><span></span></button>\n' +
    '  </div>\n</div>\n<!--/pdn-->';
}

const FOOT_COLS =
  '      <div>\n        <a href="/" class="pdn-logo"><i aria-hidden="true">P.</i>Pixeldor</a>\n' +
  '        <p>Sites web, web apps et applications mobiles sur mesure, à Paris et Casablanca.</p>\n' +
  '        <p>+33 6 20 75 75 17</p>\n      </div>\n' +
  '      <div>\n        <h3>Paris</h3>\n        <ul>\n' +
  [['agence-web-paris', 'Agence web Paris'], ['agence-web-restaurant-paris', 'Site restaurant'], ['agence-web-avocat-paris', 'Site avocat'],
    ['agence-web-coiffeur-paris', 'Site coiffeur'], ['agence-web-plombier-paris', 'Site plombier'], ['agence-web-electricien-paris', 'Site électricien'],
    ['agence-web-osteopathe-paris', 'Site ostéopathe'], ['agence-web-comptable-paris', 'Site expert-comptable'], ['agence-web-coach-sportif-paris', 'Site coach sportif'],
    ['agence-web-photographe-paris', 'Site photographe'], ['agence-web-auto-ecole-paris', 'Site auto-école']]
    .map(([h, t]) => '          <li><a href="/' + h + '.html">' + t + '</a></li>\n').join('') +
  '        </ul>\n      </div>\n' +
  '      <div>\n        <h3>Casablanca</h3>\n        <ul>\n' +
  [['agence-web-casablanca', 'Agence web Casablanca'], ['agence-web-restaurant-casablanca', 'Site restaurant'], ['agence-web-medecin-casablanca', 'Site médecin et clinique'],
    ['agence-web-immobilier-casablanca', 'Site immobilier'], ['agence-web-ecommerce-casablanca', 'Site e-commerce'], ['creation-site-web-maroc', 'Guide Maroc']]
    .map(([h, t]) => '          <li><a href="/' + h + '.html">' + t + '</a></li>\n').join('') +
  '          <li><a href="/agence-web-rabat.html">Rabat</a> · <a href="/agence-web-marrakech.html">Marrakech</a> · <a href="/agence-web-tanger.html">Tanger</a> · <a href="/agence-web-agadir.html">Agadir</a></li>\n' +
  '          <li><a href="/ar/agence-web-casablanca.html" lang="ar">الدار البيضاء بالعربية</a></li>\n' +
  '          <li><a href="https://wa.me/212788330413" target="_blank" rel="noopener">+212 7 88 33 04 13</a></li>\n' +
  '        </ul>\n      </div>\n' +
  '      <div>\n        <h3>Pixeldor</h3>\n        <ul>\n' +
  [['services', 'Services'], ['portfolio', 'Réalisations'], ['recrutement', 'On recrute'], ['agence', "L'agence"], ['blog', 'Blog'], ['contact', 'Contact']]
    .map(([h, t]) => '          <li><a href="/' + h + '.html">' + t + '</a></li>\n').join('') +
  '        </ul>\n      </div>\n';

const FOOT_HREFS = new Set((FOOT_COLS.match(/href="([^"]+)"/g) || []).map((h) => h.slice(6, -1))
  .concat(['/', '/index.html', '/mentions-legales.html', '/confidentialite.html', '/cgv.html', '/cookies.html']));

function footHtml(more) {
  return '<!--pdf-->\n<div class="pdf" role="contentinfo">\n  <div class="pdf-wrap">\n    <div class="pdf-grid">\n' + FOOT_COLS + '    </div>\n' +
    (more ? '    <p class="pdf-more"><span>Voir aussi</span>' + more + '</p>\n' : '') +
    '    <div class="pdf-legal">\n      <span>© 2026 Pixeldor</span>\n' +
    '      <span><a href="/mentions-legales.html">Mentions légales</a><a href="/confidentialite.html">Confidentialité</a><a href="/cgv.html">CGV</a><a href="/cookies.html" id="cnilReopen">Cookies</a></span>\n' +
    '    </div>\n  </div>\n  <div class="pdf-mark" aria-hidden="true">Pixel<span data-t="dor"></span></div>\n</div>\n<!--/pdf-->';
}

// Résout un lien de l'ancien pied de page en chemin absolu du site.
function absHref(href, rel) {
  if (/^(https?:|mailto:|tel:|#)/.test(href)) return href;
  if (href.startsWith('/')) return href;
  const dir = path.posix.dirname(rel);
  return '/' + path.posix.normalize(path.posix.join(dir === '.' ? '' : dir, href));
}

// Garde les liens internes de l'ancien pied de page qui ne sont pas déjà dans le nouveau.
function keepLinks(oldFooter, rel) {
  const out = []; const seen = new Set();
  const re = /<a\b([^>]*)>([\s\S]*?)<\/a>/g; let m;
  while ((m = re.exec(oldFooter))) {
    const hm = /href="([^"]*)"/.exec(m[1]); if (!hm) continue;
    const href = absHref(hm[1], rel);
    const text = m[2].replace(/<[^>]+>/g, '').replace(/[←→]/g, '').replace(/\s+/g, ' ').trim();
    if (!text || /^(#|\/#)/.test(href) || /^(https?:|mailto:|tel:)/.test(href)) continue;
    const key = href.replace(/#.*$/, '');
    if (FOOT_HREFS.has(key) || seen.has(key)) continue;
    seen.add(key);
    out.push('<a href="' + href + '">' + text + '</a>');
  }
  return out.join('');
}

function family(html, rel) {
  if (html.includes('class="hero-lp"')) return 'pd-city';
  if (html.includes('class="hero-kicker"')) return 'pd-niche';
  if (html.includes('class="article-header"')) return 'pd-article';
  // Pages bâties sur /style.css (services, agence, contact, blog, réalisations) et classements.
  if (/href="\/?style\.css/.test(html) || /^classement-/.test(rel)) return 'pd-core';
  return 'pd-misc';
}

function applySkin(html, rel) {
  rel = rel.replace(/\\/g, '/');
  const keepNav = KEEP_NAV(rel);
  const fam = family(html, rel);

  // 1. Polices : on retire Google Fonts, les polices sont servies par /assets/site.css.
  html = html.replace(/[ \t]*<link[^>]+href="https:\/\/fonts\.(googleapis|gstatic)\.com[^"]*"[^>]*>\r?\n?/g, '');

  // 2. Feuille de style commune, une seule fois, en fin de <head>.
  if (!html.includes('/assets/site.css')) {
    html = html.replace(/<\/head>/i, '<link rel="preload" href="/assets/fonts/cabinet-grotesk-var.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="/assets/site.css">\n</head>');
  }

  // 2 bis. Pixel Meta, une seule fois, en fin de <head> (sauf si la page charge déjà un pixel).
  if (!html.includes('fbevents.js')) html = html.replace(/<\/head>/i, () => META_PIXEL + '</head>');

  // 3. Classes sur <body>.
  html = html.replace(/<body([^>]*)>/i, (all, attrs) => {
    const cls = ['pd-skin', fam].concat(keepNav ? ['pd-keepnav'] : []);
    const cm = /class="([^"]*)"/.exec(attrs);
    if (cm) {
      const cur = cm[1].split(/\s+/).filter((c) => c && !/^pd-(skin|city|niche|article|core|misc|keepnav)$/.test(c));
      return '<body' + attrs.replace(cm[0], 'class="' + cur.concat(cls).join(' ') + '"') + '>';
    }
    return '<body class="' + cls.join(' ') + '"' + attrs + '>';
  });

  if (!keepNav) {
    // 4. Menu.
    if (html.includes('<!--pdn-->')) {
      const cm = /class="pdn-cta" href="([^"]*)"/.exec(html);
      html = html.replace(/<!--pdn-->[\s\S]*?<!--\/pdn-->/, navHtml(cm ? cm[1] : '/contact.html'));
    } else {
      let re = null;
      if (html.includes('<header id="header"')) re = /<header id="header"[\s\S]*?<\/header>/;
      else if (/<nav>/.test(html)) re = /<nav>[\s\S]*?<\/nav>/;
      else if (/<header[^>]*>\s*<div class="wrap nav">/.test(html)) re = /<header[^>]*>\s*<div class="wrap nav">[\s\S]*?<\/header>/;
      if (re) {
        const old = re.exec(html)[0];
        const cm = /<a\b[^>]*class="[^"]*(?:nav-cta|btn-blue)[^"]*"[^>]*>/.exec(old);
        const hm = cm && /href="([^"]*)"/.exec(cm[0]);
        html = html.replace(re, () => navHtml(hm ? hm[1] : '/contact.html'));
      }
    }
    // 5. Pied de page.
    if (html.includes('<!--pdf-->')) {
      const mm = /<p class="pdf-more"><span>Voir aussi<\/span>([\s\S]*?)<\/p>/.exec(html);
      html = html.replace(/<!--pdf-->[\s\S]*?<!--\/pdf-->/, () => footHtml(mm ? mm[1] : ''));
    } else {
      const all = html.match(/<footer[\s>][\s\S]*?<\/footer>/g);
      if (all) {
        const old = all[all.length - 1];
        const i = html.lastIndexOf(old);
        html = html.slice(0, i) + footHtml(keepLinks(old, rel)) + html.slice(i + old.length);
      }
    }
    // 6. Script du menu.
    if (!html.includes('/assets/site.js')) html = html.replace(/<\/body>/i, '<script src="/assets/site.js" defer></script>\n</body>');
  }
  // 7. Ordre des titres : un titre ne descend jamais de plus d'un niveau à la fois. Quand la page saute
  //    un niveau (h2 puis h4), on déclare le bon niveau aux lecteurs d'écran sans changer la balise ni le style.
  html = fixHeadingLevels(html);
  return html;
}

function fixHeadingLevels(html) {
  const stack = []; // titres ouverts : { n: niveau de la balise, eff: niveau annoncé }
  return html.replace(/<h([1-6])\b([^>]*)>/g, (all, n, attrs) => {
    n = +n; attrs = attrs.replace(/\s+aria-level="\d"/, '');
    while (stack.length && stack[stack.length - 1].n > n) stack.pop();
    const top = stack[stack.length - 1];
    let eff;
    if (top && top.n === n) eff = top.eff; // même balise que le titre précédent : même niveau
    else { eff = top ? Math.min(n, top.eff + 1) : n; stack.push({ n, eff }); }
    return '<h' + n + attrs + (eff !== n ? ' aria-level="' + eff + '"' : '') + '>';
  });
}

function listPages() {
  const out = [];
  for (const f of fs.readdirSync(ROOT)) if (f.endsWith('.html') && !SKIP.has(f)) out.push(f);
  for (const d of ['blog', 'ar']) {
    const p = path.join(ROOT, d);
    if (fs.existsSync(p)) for (const f of fs.readdirSync(p)) if (f.endsWith('.html')) out.push(d + '/' + f);
  }
  return out;
}

module.exports = { applySkin, listPages, SKIP };

if (require.main === module) {
  const fams = {}; let changed = 0; const noNav = []; const noFoot = [];
  for (const rel of listPages()) {
    const file = path.join(ROOT, rel);
    const src = fs.readFileSync(file, 'utf8');
    const out = applySkin(src, rel);
    const fam = (/pd-(city|niche|article|core|misc)/.exec(out) || [])[0];
    fams[fam] = (fams[fam] || 0) + 1;
    if (!KEEP_NAV(rel)) {
      if (!out.includes('<!--pdn-->')) noNav.push(rel);
      if (!out.includes('<!--pdf-->')) noFoot.push(rel);
    }
    if (out !== src) { fs.writeFileSync(file, out, 'utf8'); changed++; }
  }
  console.log('pages traitées :', listPages().length, '| modifiées :', changed);
  console.log('familles :', JSON.stringify(fams));
  if (noNav.length) console.log('sans menu :', noNav.join(', '));
  if (noFoot.length) console.log('sans pied de page :', noFoot.join(', '));
}
