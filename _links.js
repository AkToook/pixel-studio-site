/* Maillage interne Pixeldor.
   Ajoute en bas de chaque page indexable un bloc « Pour aller plus loin » : 6 liens contextuels
   vers les pages services, les pages villes, les études de cas et les guides, avec des ancres descriptives.
   - node _links.js   → (ré)écrit le bloc sur toutes les pages concernées (relançable sans risque)
   Le bloc est placé juste avant le pied de page commun, entre <!--pdr--> et <!--/pdr-->.
   Les pages en « noindex », les pages légales, le contact et la page arabe ne sont pas touchées. */
const fs = require('fs');
const path = require('path');
const { listPages } = require('./_skin.js');

const ROOT = __dirname;

// Catalogue des cibles : [adresse, ancre, phrase d'accroche].
const L = {
  vitrine: ['/creation-site-vitrine.html', 'Création de site vitrine', 'Un site clair et rapide, pensé pour Google et WhatsApp.'],
  refonte: ['/refonte-site-web.html', 'Refonte de site web', 'Votre site existe mais ne rapporte rien : on garde ce qui marche, on refait le reste.'],
  webapp: ['/creation-web-app.html', 'Création de web app sur mesure', 'Espace client, réservation, tableau de bord, SaaS.'],
  mobile: ['/creation-application-mobile.html', "Création d'application mobile", 'Une application iPhone et Android pour vos clients ou vos équipes.'],
  crm: ['/creation-crm-erp.html', 'CRM et ERP sur mesure', 'Clients, devis, factures et stocks dans un seul outil.'],
  seo: ['/referencement-seo.html', 'Agence SEO : référencement local', 'Apparaître sur Google dans votre ville.'],
  maps: ['/fiche-google-maps.html', 'Fiche Google Maps', 'Plus d\'appels grâce à votre fiche Google.'],
  gads: ['/google-ads.html', 'Agence Google Ads', 'Des appels rapidement, avec un budget simulé avant de démarrer.'],
  meta: ['/meta-ads.html', 'Agence Meta Ads', 'Publicité Facebook et Instagram pour remplir votre agenda.'],
  conseil: ['/conseil-strategie-digitale.html', 'Conseil en stratégie digitale', 'Cadrer le bon projet avant de dépenser.'],
  services: ['/services.html', 'Tous nos services', 'Développement, visibilité et conseil : les offres et les prix.'],
  cas: ['/etudes-de-cas.html', 'Études de cas', 'Des résultats vérifiables, secteur par secteur.'],
  portfolio: ['/portfolio.html', 'Nos réalisations', 'Les sites en ligne et les concepts du studio.'],
  agence: ['/agence.html', "L'agence Pixeldor", 'Notre méthode, notre vision, nos engagements.'],
  casa: ['/agence-web-casablanca.html', 'Agence web à Casablanca', 'Sites, web apps et applications pour les PME du Maroc.'],
  sCasa: ['/creation-site-web-casablanca.html', 'Création de site web à Casablanca', 'Site sur mesure, maquette en 48 h, devis gratuit.'],
  mobCasa: ['/creation-application-mobile-casablanca.html', 'Application mobile à Casablanca', 'iPhone et Android, devis gratuit.'],
  webCasa: ['/creation-web-app-casablanca.html', 'Web app à Casablanca', 'Espace client, réservation, outil interne.'],
  lpCasa: ['/landing-page-casablanca.html', 'Landing page à Casablanca', 'Une page, une action, pour vos campagnes.'],
  logCasa: ['/logiciel-interne-casablanca.html', 'Logiciel interne à Casablanca', 'Clients, devis, stocks et plannings dans un seul outil.'],
  paris: ['/agence-web-paris.html', 'Agence web à Paris', 'Des sites pour les indépendants, commerces et artisans.'],
  maroc: ['/creation-site-web-maroc.html', 'Création de site web au Maroc', 'Prix, délais et méthode, ville par ville.'],
  cparis: ['/creation-site-web-paris.html', 'Création de site web à Paris', 'Prix, délais et méthode.'],
  mResto: ['/creation-site-restaurant.html', 'Site web pour restaurant', 'Menu en ligne, réservation et visibilité sur Google Maps.'],
  mMedecin: ['/creation-site-medecin.html', 'Site web pour médecin', 'Prise de rendez-vous en ligne et référencement local.'],
  mAvocat: ['/creation-site-avocat.html', 'Site web pour avocat', 'Domaines de droit, prise de contact et articles juridiques.'],
  mCoiffeur: ['/creation-site-coiffeur.html', 'Site web pour coiffeur', 'Prestations, tarifs, réservation et galerie.'],
  mSport: ['/creation-site-salle-de-sport.html', 'Site web pour salle de sport', 'Abonnements, planning des cours et inscription en ligne.'],
  mImmo: ['/creation-site-immobilier.html', 'Site web pour agence immobilière', "Vitrine de biens et formulaire d'estimation."],
  ecomCasa: ['/agence-web-ecommerce-casablanca.html', 'Site e-commerce à Casablanca', 'Paiement par carte ou à la livraison, commandes sur WhatsApp.'],
  bPrixMaroc: ['/blog/prix-site-web-maroc.html', "Guide : le prix d'un site web au Maroc", 'Les fourchettes en dirhams et les coûts cachés.'],
  bCout: ['/blog/combien-coute-site-web-pme.html', 'Guide : combien coûte un site web pour une PME', 'Ce qui justifie les écarts de prix.'],
  bWix: ['/blog/wix-squarespace-ou-site-sur-mesure-2026.html', 'Guide : Wix, Squarespace ou sur mesure', 'Le comparatif pour choisir sans se tromper.'],
  bTemps: ['/blog/combien-de-temps-premiere-page-google.html', 'Guide : combien de temps pour la première page Google', 'Les délais réalistes selon votre situation.'],
  bGbp: ['/blog/google-business-profile-casablanca.html', 'Guide : Google Business Profile à Casablanca', 'Créer et optimiser sa fiche pas à pas.'],
  bCmi: ['/blog/paiement-en-ligne-cmi-site-web-maroc.html', 'Guide : le paiement en ligne CMI au Maroc', 'Accepter la carte bancaire sur son site, étape par étape.'],
  bResto: ['/blog/restaurant-invisible-google.html', 'Guide : votre restaurant est invisible sur Google', 'Pourquoi, et comment y remédier.'],
  bInsta: ['/blog/site-web-vs-instagram.html', 'Guide : site web ou page Instagram', 'Lequel attire vraiment des clients.'],
  bVilles: ['/blog/villes-france-tpe-investissent-site-web.html', 'Guide : les villes où les TPE investissent dans leur site', 'Bordeaux, Lyon, Nantes, Strasbourg, Toulouse.'],
};

// Page → 6 cibles.
const MAP = {
  // Studio de développement
  'creation-site-vitrine.html': ['refonte', 'seo', 'maps', 'gads', 'cas', 'bCout'],
  'refonte-site-web.html': ['vitrine', 'seo', 'gads', 'webapp', 'cas', 'bTemps'],
  'creation-web-app.html': ['mobile', 'crm', 'vitrine', 'conseil', 'cas', 'portfolio'],
  'creation-application-mobile.html': ['webapp', 'crm', 'vitrine', 'conseil', 'cas', 'portfolio'],
  'creation-crm-erp.html': ['webapp', 'mobile', 'conseil', 'vitrine', 'cas', 'portfolio'],
  // Croissance et visibilité
  'referencement-seo.html': ['maps', 'gads', 'meta', 'vitrine', 'cas', 'bTemps'],
  'fiche-google-maps.html': ['seo', 'gads', 'vitrine', 'bGbp', 'bResto', 'cas'],
  'google-ads.html': ['meta', 'seo', 'maps', 'lpCasa', 'cas', 'conseil'],
  'meta-ads.html': ['gads', 'seo', 'lpCasa', 'bInsta', 'cas', 'conseil'],
  'conseil-strategie-digitale.html': ['vitrine', 'webapp', 'gads', 'seo', 'cas', 'agence'],
  // Pages générales
  'services.html': ['refonte', 'maps', 'sCasa', 'cas', 'casa', 'maroc'],
  'agence.html': ['services', 'casa', 'vitrine', 'gads', 'seo', 'cas'],
  'portfolio.html': ['cas', 'vitrine', 'webapp', 'mobile', 'services', 'agence'],
  'etudes-de-cas.html': ['gads', 'meta', 'seo', 'vitrine', 'portfolio', 'services'],
  'blog.html': ['vitrine', 'seo', 'gads', 'meta', 'cas', 'agence'],
  // Villes, Maroc
  'agence-web-casablanca.html': ['vitrine', 'webapp', 'seo', 'gads', 'meta', 'cas'],
  'agence-web-rabat.html': ['vitrine', 'webapp', 'seo', 'gads', 'meta', 'cas'],
  'agence-web-marrakech.html': ['vitrine', 'seo', 'maps', 'gads', 'meta', 'cas'],
  'agence-web-tanger.html': ['vitrine', 'webapp', 'seo', 'gads', 'meta', 'cas'],
  'agence-web-agadir.html': ['vitrine', 'seo', 'maps', 'gads', 'meta', 'cas'],
  'creation-site-web-maroc.html': ['vitrine', 'webapp', 'seo', 'gads', 'bCmi', 'cas'],
  // Villes, France
  'agence-web-paris.html': ['vitrine', 'refonte', 'seo', 'gads', 'bVilles', 'cas'],
  'creation-site-web-paris.html': ['vitrine', 'refonte', 'seo', 'maps', 'gads', 'cas'],
  // Métiers, Casablanca
  'agence-web-restaurant-casablanca.html': ['sCasa', 'seo', 'maps', 'meta', 'mResto', 'casa'],
  'agence-web-medecin-casablanca.html': ['sCasa', 'seo', 'maps', 'gads', 'mMedecin', 'casa'],
  'agence-web-immobilier-casablanca.html': ['sCasa', 'lpCasa', 'gads', 'meta', 'mImmo', 'casa'],
  'agence-web-ecommerce-casablanca.html': ['sCasa', 'webCasa', 'meta', 'gads', 'bCmi', 'casa'],
  // Métiers, Paris
  'agence-web-restaurant-paris.html': ['vitrine', 'seo', 'maps', 'gads', 'mResto', 'paris'],
  'agence-web-coiffeur-paris.html': ['vitrine', 'seo', 'maps', 'meta', 'mCoiffeur', 'paris'],
  'agence-web-avocat-paris.html': ['vitrine', 'seo', 'maps', 'gads', 'mAvocat', 'paris'],
  'agence-web-osteopathe-paris.html': ['vitrine', 'seo', 'maps', 'gads', 'mMedecin', 'paris'],
  'agence-web-coach-sportif-paris.html': ['vitrine', 'seo', 'maps', 'meta', 'mSport', 'paris'],
  'agence-web-plombier-paris.html': ['vitrine', 'seo', 'maps', 'gads', 'cas', 'paris'],
  'agence-web-electricien-paris.html': ['vitrine', 'seo', 'maps', 'gads', 'cas', 'paris'],
  'agence-web-comptable-paris.html': ['vitrine', 'seo', 'maps', 'gads', 'cas', 'paris'],
  'agence-web-photographe-paris.html': ['vitrine', 'seo', 'maps', 'meta', 'cas', 'paris'],
  'agence-web-auto-ecole-paris.html': ['vitrine', 'seo', 'maps', 'gads', 'cas', 'paris'],
  // Métiers, pages nationales
  'creation-site-restaurant.html': ['vitrine', 'seo', 'maps', 'mCoiffeur', 'mSport', 'cas'],
  'creation-site-medecin.html': ['vitrine', 'seo', 'maps', 'mAvocat', 'mImmo', 'cas'],
  'creation-site-avocat.html': ['vitrine', 'seo', 'gads', 'mMedecin', 'mImmo', 'cas'],
  'creation-site-coiffeur.html': ['vitrine', 'seo', 'maps', 'mSport', 'mResto', 'cas'],
  'creation-site-salle-de-sport.html': ['vitrine', 'seo', 'meta', 'mCoiffeur', 'mResto', 'cas'],
  'creation-site-immobilier.html': ['vitrine', 'seo', 'gads', 'mAvocat', 'mMedecin', 'cas'],
  // Guides
  'blog/prix-site-web-maroc.html': ['sCasa', 'maroc', 'casa', 'webCasa', 'mobCasa', 'seo'],
  'blog/combien-coute-site-web-pme.html': ['vitrine', 'refonte', 'cparis', 'webapp', 'seo', 'cas'],
  'blog/wix-squarespace-ou-site-sur-mesure-2026.html': ['vitrine', 'refonte', 'seo', 'cparis', 'bCout', 'cas'],
  'blog/combien-de-temps-premiere-page-google.html': ['seo', 'maps', 'gads', 'vitrine', 'bGbp', 'cas'],
  'blog/google-business-profile-casablanca.html': ['maps', 'seo', 'gads', 'vitrine', 'casa', 'cas'],
  'blog/paiement-en-ligne-cmi-site-web-maroc.html': ['ecomCasa', 'webapp', 'vitrine', 'maroc', 'casa', 'cas'],
  'blog/restaurant-invisible-google.html': ['maps', 'seo', 'mResto', 'gads', 'vitrine', 'cas'],
  'blog/site-web-vs-instagram.html': ['vitrine', 'meta', 'seo', 'maps', 'bCout', 'cas'],
  'blog/villes-france-tpe-investissent-site-web.html': ['vitrine', 'cparis', 'paris', 'seo', 'gads', 'cas'],
};

function block(keys) {
  const items = keys.map((k) => {
    const [href, anchor, text] = L[k];
    return '      <li><a href="' + href + '"><strong>' + anchor + '</strong><span>' + text + '</span></a></li>\n';
  }).join('');
  return '<!--pdr-->\n<section class="pd-rel" aria-labelledby="pd-rel-t">\n' +
    '  <div class="pd-rel-in">\n    <h2 id="pd-rel-t">Pour aller plus loin</h2>\n    <ul>\n' + items +
    '    </ul>\n  </div>\n</section>\n<!--/pdr-->\n';
}

function applyLinks(html, rel) {
  rel = rel.replace(/\\/g, '/');
  html = html.replace(/<!--pdr-->[\s\S]*?<!--\/pdr-->\r?\n?/, '');
  const keys = MAP[rel];
  if (!keys || /<meta[^>]+name="robots"[^>]+noindex/i.test(html) || !html.includes('<!--pdf-->')) return html;
  const self = '/' + rel;
  for (const k of keys) {
    if (!L[k]) throw new Error(rel + ' : cible inconnue « ' + k + ' »');
    if (L[k][0] === self) throw new Error(rel + ' : la page se cite elle-même');
    if (!fs.existsSync(path.join(ROOT, L[k][0]))) throw new Error(rel + ' : page absente ' + L[k][0]);
  }
  return html.replace('<!--pdf-->', () => block(keys) + '<!--pdf-->');
}

module.exports = { applyLinks, MAP };

if (require.main === module) {
  let changed = 0, with_ = 0; const missing = [];
  for (const rel of listPages()) {
    const file = path.join(ROOT, rel);
    const src = fs.readFileSync(file, 'utf8');
    const out = applyLinks(src, rel);
    if (out.includes('<!--pdr-->')) with_++;
    if (out !== src) { fs.writeFileSync(file, out, 'utf8'); changed++; }
  }
  for (const rel of Object.keys(MAP)) if (!fs.existsSync(path.join(ROOT, rel))) missing.push(rel);
  console.log('pages avec le bloc de liens :', with_, '| modifiées :', changed);
  if (missing.length) console.log('pages du plan introuvables :', missing.join(', '));
}
