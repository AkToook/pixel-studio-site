// Assemble index.html : parties conservées de la version en ligne (SEO, suivi, cookies, formulaire)
// + nouveau style, nouveau corps de page, nouveaux scripts.
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const root = path.resolve(__dirname, '..');
const old = execSync('git show 3ddb3a9:index.html', { cwd: root, maxBuffer: 1 << 26 }).toString('utf8').replace(/\r\n/g, '\n');
const part = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n');
const between = (a, b, from = 0) => { const i = old.indexOf(a, from); if (i < 0) throw new Error('introuvable : ' + a); const j = old.indexOf(b, i + a.length); if (j < 0) throw new Error('introuvable : ' + b); return old.slice(i, j); };

// Second pixel Meta (Pixeldor CRM), ajouté à côté du premier dans le même chargeur.
const headTop = old.slice(0, old.indexOf('<link rel="preconnect" href="https://fonts.googleapis.com">'))
  .replace("fbq('init','2430569001081411');", "fbq('init','2430569001081411');fbq('init','1478661860502688');")
  // Titre et descriptions : « agence web et marketing digital » (mots-clés visés), Casablanca et Paris.
  .split('Agence web & Google Ads à Casablanca | Pixeldor').join('Agence web et marketing digital à Casablanca | Pixeldor')
  .replace('content="Pixeldor crée vos sites web, web apps et applications mobiles à Paris et Casablanca. Devis gratuit, livraison en 72 h à 2 semaines."', 'content="Pixeldor, agence web et marketing digital à Casablanca et partout au Maroc : sites web, web apps, applications mobiles, Google Ads, Meta Ads et SEO. Devis gratuit."')
  .replace('content="Sites web, web apps et applications mobiles sur mesure. Devis gratuit."', 'content="Agence web et marketing digital : sites web, web apps, applications mobiles, Google Ads, Meta Ads et SEO. Devis gratuit."')
  .replace('content="Sites web, web apps et applications mobiles sur mesure à Paris et Casablanca."', 'content="Agence web et marketing digital à Casablanca et partout au Maroc : sites, applications, Google Ads, Meta Ads et SEO."');
const jsonld = between('<script type="application/ld+json">', '<style>');
const lgCss = old.split('\n').filter(l => /^\.lg[{\-. ]/.test(l)).join('\n');
const legacyCss = between('/* Cookies */', '/* Responsive */');
const ddJs = between('<script id="pd-dd-js">', '</head>');
const cnilHtml = between('<!-- Cookies -->', '<!-- Navigation -->');
const modalHtml = between('<!-- Modal maquette gratuite (3 étapes) -->', '<script>\n/* Menu mobile */');
const jsMenu = between('/* Menu mobile */', '/* Tarifs France / Maroc */');
const jsGeo = between('/* Tarifs France / Maroc */', '/* Mot qui change dans le titre */');
const jsModal = between('/* Modal maquette */\nvar _intakeType', '</script>\n<script src="leads.js">');

const fixFont = s => s.replace(/'Poppins',\s*sans-serif/g, 'var(--body)').replace(/Poppins,sans-serif/g, 'var(--body)');
const css = part('style.css').replace('/*LG*/', fixFont(lgCss)).replace('/*LEGACY*/', fixFont(legacyCss).trim());

const html0 = `${headTop}<link rel="preload" href="/assets/fonts/cabinet-grotesk-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/general-sans-var.woff2" as="font" type="font/woff2" crossorigin>
<script>(function(){var r=document.documentElement,c=r.classList;c.add('js');if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)){c.add('fx');if(matchMedia('(min-width:1000px) and (min-height:640px)').matches)c.add('pin');setTimeout(function(){if(!window.__pd)c.remove('fx','pin')},3500)}})();</script>

${jsonld}<style>
${css}</style>
${ddJs}</head>
<body id="top">

${cnilHtml}${part('body.html')}
${modalHtml}<script>
${jsMenu}${jsGeo}${jsModal}</script>
<script src="leads.js"></script>
<script src="/assets/vendor/lenis.min.js" defer></script>
<script src="/assets/home.js" defer></script>
</body>
</html>
`;
// Numéro unique de Pixeldor (+212 787-489791) : la base figée contient encore les anciens numéros.
const html = html0.replace(/\+?(212788330413|33620757517)/g, (m) => (m[0] === '+' ? '+' : '') + '212787489791')
  .replace(/https:\/\/calendly\.com\/[A-Za-z0-9_\/-]*/g, 'https://wa.me/212787489791?text=Bonjour%2C%20je%20souhaite%20r%C3%A9server%20un%20appel%20gratuit')
  // Logo officiel (carré bleu « P. ») dans les données lues par Google, et siège à Casablanca.
  .replace('"logo":"https://pixelstudioo.fr/og-cover.jpg"', '"logo":"https://pixelstudioo.fr/logo.png","address":{"@type":"PostalAddress","addressLocality":"Casablanca","addressCountry":"MA"}');
// Marché par défaut : le Maroc ; la France seulement pour les visiteurs détectés en France (et pays voisins francophones).
const htmlMa = [
  ["try{mk=(Intl.DateTimeFormat().resolvedOptions().timeZone==='Africa/Casablanca')?'ma':'fr'}catch(e){}", "try{mk=/^Europe\\/(Paris|Brussels|Luxembourg|Zurich|Monaco)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)?'fr':'ma'}catch(e){}"],
  ["var mk='fr',cached=null;", "var mk='ma',cached=null;"],
  ["var m=(d&&d.country==='MA')?'ma':'fr'", "var m=(d&&/^(FR|BE|CH|LU|MC)$/.test(d.country))?'fr':'ma'"],
  // Fenêtre « Demander un devis » : même formulation que le QCM du haut de page.
  ['<h3>Où vous envoyer le devis ?</h3>', '<h3>Où vous recontacter ?</h3>']
].reduce((h, [a, c]) => h.split(a).join(c), html);
// Aucun prix sur le site : tout est sur devis (voir _prix.js).
fs.writeFileSync(path.join(root, 'index.html'), require('../_prix.js').sansPrix(htmlMa));
console.log('index.html', (html.length / 1024).toFixed(1), 'Ko |', 'css', (css.length / 1024).toFixed(1), 'Ko | lg', lgCss.split('\n').length, 'lignes');
for (const k of ['Poppins', 'rotWord', 'class="wa"', 'fonts.googleapis']) console.log(' reste «' + k + '» :', html.split(k).length - 1);
