/* Retire les prix de Pixeldor du site : chaque prix devient « sur devis ».
   node _prix.js            → réécrit les pages (dry-run : node _prix.js --dry)
   require('./_prix.js').sansPrix(html) → utilisé par _build/build.js pour l'accueil.
   Ne touche pas aux chiffres qui ne sont pas des prix Pixeldor : fourchettes du marché dans les guides,
   tarifs de Wix, budgets publicitaires, budgets des formulaires, résultats clients, menus de démonstration. */
const fs = require('fs');
const path = require('path');

const SP = '[\\s\\u00a0\\u202f]';
// Montants des offres Pixeldor (anciens et actuels), en euros ou en dirhams.
const OWN = ['24 900', '10 900', '7 900', '5 900', '3 900', '2 990', '2 900', '1 890', '1 800', '1 490', '1 200',
  '990', '900', '790', '750', '745', '690', '590', '490', '395', '390', '290', '145', '139', '79', '69']
  .map((n) => n.replace(/ /g, SP + '?')).join('|');
const N = '(?<![\\d][\\s\\u00a0\\u202f]?)(?<!\\d)(?:' + OWN + ')(?:,00)?';
const C = SP + '?(?:€|DH|MAD|dirhams)(?:' + SP + '?(?:\\/' + SP + '?mois|par mois|HT))?';
const P = N + C;
const rx = (s, f = 'g') => new RegExp(s, f);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

const GENERIC = 'Chaque projet est chiffré sur devis, gratuit et fixé avant de commencer.';

function sansPrix(html) {
  let h = html;
  // 0. Données structurées : offres chiffrées retirées.
  h = h.replace(/,\s*"offers":\s*\[\{"@type":\s*"Offer",\s*"price"[^\]]*\]/g, '');
  h = h.replace(/,\s*"makesOffer":\s*\[[^\[\]]*\]/g, '');
  h = h.replace(/,\s*"offers":\s*\[(?:\{"@type":"Offer"[^\[\]]*?"priceSpecification"[^\[\]]*?)\]/g, '');
  h = h.replace(/data-fr="1 780 €"/g, 'data-fr="Sur devis"');
  h = h.replace(/,\s*"makesOffer":\[(\{"@type":"Offer","name":"[^"]*","priceSpecification":\{[^}]*\}\},?)+\]/g, '');
  h = h.replace(/,\s*"offers":\s*\{"@type":\s*"Offer",\s*"priceSpecification":\s*\{[^}]*\}\}/g, '');
  h = h.replace(/"priceRange":\s*"(?:À partir de|ابتداءً من)[^"]*"/g, '"priceRange":"Sur devis"');

  // 1. Phrases connues, réécrites en entier.
  h = h.replace(rx('En France, un site vitrine démarre à ' + P + '\\. Au Maroc, à ' + P + '\\.', 'g'), 'Un site vitrine est sur devis, en France comme au Maroc.');
  h = h.replace(/En France, un site vitrine est sur devis\. Au Maroc, à sur devis\./g, 'Un site vitrine est sur devis, en France comme au Maroc.');
  h = h.replace(rx('(Remise à niveau à ' + P + ' au lieu de ' + P + ', ou accompagnement annuel à ' + P + ' au lieu de ' + P + '\\.)'),
    'Remise à niveau ou accompagnement annuel de votre fiche Google, à moitié prix.');
  h = h.replace(rx('<div class="price-was">Valeur normale' + SP + '?:' + SP + '?' + P + '</div>\\s*', 'g'), '');
  h = h.replace(rx('remise à niveau ' + P + ' ou accompagnement annuel à ' + P + ' au Maroc, ' + P + ' et ' + P + ' en France', 'g'), 'remise à niveau ou accompagnement annuel, sur devis');
  h = h.replace(rx('démarrent toutes deux à ' + P, 'g'), 'sont toutes deux sur devis');
  h = h.replace(/Prix de départ publiés par Pixeldor(?: \(2026\))?/g, 'Devis gratuit, fixé avant de commencer');
  h = h.replace(rx('(?:Pour le Maroc|Au Maroc|pour le Maroc|au Maroc), nos prix de départ sont (?:publiés )?en dirhams : [^.<"]*\\.'), 'Au Maroc, nos devis sont établis en dirhams, gratuitement, après un premier appel.');
  h = h.replace(rx('Nos tarifs démarrent à partir de ' + P + ' pour un site vitrine professionnel'), 'Nos tarifs sont fixés sur devis, gratuit, pour chaque site vitrine professionnel');
  h = h.replace(rx('(En 3 fois|en 3 fois|en trois fois|En trois fois) au-delà de (?:20 000 DH|2 000 €)', 'g'), '$1 possible pour les projets importants');
  h = h.replace(/Au-delà de (?:20 000 DH|2 000 €), /g, 'Pour les projets importants, ');
  h = h.replace(rx('formules de ' + N + ' à ' + P), 'formules sur devis');
  h = h.replace(rx('comptez entre ' + P + ' et ' + P), 'le prix est fixé sur devis');
  h = h.replace(rx(',? jusqu\'à ' + P + ' pour'), ', et un devis précis pour');
  h = h.replace(rx(SP + '?\\((?:valeur|Valeur) ' + P + '\\)'), '');
  h = h.replace(rx('Valeur normale' + SP + '?:' + SP + '?' + P), 'Offert');
  h = h.replace(rx(SP + '?\\(' + P + ' en France\\)'), '');
  h = h.replace(rx(', ' + P + ' en France'), '');
  h = h.replace(rx(' au Maroc, ' + P + ' en France'), ' au Maroc');
  h = h.replace(rx(' au lieu de ' + P), '');
  h = h.replace(rx('(Dès|À partir de) ' + P + ' / (?:dès|à partir de) ' + P), 'Sur devis');

  // 2. Phrases qui citent plusieurs de nos prix (texte des pages, réponses de FAQ) : une phrase neutre.
  //    Les titres, descriptions et balises meta gardent leur début (mots-clés) : on ne remplace que le prix.
  h = h.replace(rx('(>|"|[.!?]\\s)([A-ZÀ-Ý][^.!?<>"]{0,260}?' + P + '[^.!?<>"]*?' + P + '[^.!?<>"]*[.!?])', 'g'), (m, pre, s, off, all) => {
    const before = all.slice(Math.max(0, off - 40), off + 1);
    if (/(content="|"description":\s*"|<title>)$/.test(before) || /content="[^"]*$/.test(before)) return m;
    return pre + GENERIC;
  });

  // 3. Titres : « … dès 5 900 DH | Pixeldor » → « … : devis gratuit | Pixeldor ».
  h = h.replace(rx(SP + '(?:dès|Dès|à partir de)' + SP + P + '(?=' + SP + '?\\|' + SP + 'Pixeldor)', 'g'), ' : devis gratuit');
  h = h.replace(rx('(Site|Site vitrine) dès ' + P + ', devis gratuit', 'g'), 'Devis gratuit');
  h = h.replace(rx('(?:Dès|À partir de) ' + P + '(?: au Maroc)?[.,]' + SP + '?(?:Devis gratuit|devis gratuit)\\.?', 'g'), 'Devis gratuit.');
  h = h.replace(rx('(?:Dès|À partir de) ' + P + '(?: au Maroc)?[.,]' + SP + '?([a-zà-ý])', 'g'), (m, l) => l.toUpperCase());
  h = h.replace(rx(', (?:dès|à partir de) ' + P + ', ', 'g'), ', sur devis, ');

  // 4. Tournures courantes.
  h = h.replace(rx('(démarrent|démarre)' + SP + '(?:à partir de|à)' + SP + P, 'g'), (m, v) => (v === 'démarrent' ? 'sont sur devis' : 'est sur devis'));
  h = h.replace(rx('(Dès|dès|À partir de|à partir de|Visibilité, dès|Vitrine, dès)' + SP + P, 'g'), (m, w) => (/^[A-ZÀ]/.test(w) && !/,/.test(w) ? 'Sur devis' : w.includes(',') ? w.split(',')[0] + ', sur devis' : 'sur devis'));
  h = h.replace(rx('(?<=[>"])' + SP + '*' + P + SP + '*(?=[<"])', 'g'), 'Sur devis');
  h = h.replace(rx('(?<=[\\p{L}])' + SP + 'à' + SP + P, 'gu'), ', sur devis,');
  h = h.replace(rx(P, 'g'), 'sur devis');

  h = h.replace(/comptez entre [^.<]*?sur devis[^.<]*?(?=\.)/g, 'le prix est fixé sur devis');
  h = h.replace(/<div class="from">[^<]*?(?:À partir de|à partir de|dès)<\/div>(\s*<div class="amount">Sur devis<\/div>)/g, (m, a) => { const l = m.match(/>([^<]*?),? ?(?:À partir de|à partir de|dès)</)[1]; return '<div class="from">' + (l || 'Tarif') + '</div>' + a; });
  h = h.replace(/ Au Maroc, les deux (?:sont sur devis|démarrent à sur devis)\./g, '');
  h = h.replace(/(class="(?:pr|amount|price)"[^>]*>(?:<[^>]+>)*)sur devis/g, '$1Sur devis');
  h = h.replace(/>Voir les (?:prix|tarifs)</g, '>Voir les offres<');
  // 5. Nettoyage.
  h = h.replace(/sur devis, sur devis/g, 'sur devis').replace(/, sur devis,([.;:)])/g, ', sur devis$1').replace(/,, /g, ', ')
    .replace(/sur devis : sur devis/g, 'sur devis').replace(/(Sur devis|sur devis)\s*\/\s*(sur devis|Sur devis)/g, 'Sur devis')
    .replace(/est sur devis, ([^.<"]*?) sur devis\./g, 'est sur devis, $1 aussi.')
    .replace(/ sur devis, ([^.<"]{3,60}?) sur devis([.,])/g, ', $1 sur devis$2');
  return h;
}

module.exports = { sansPrix, P };

if (require.main === module) {
  const dry = process.argv.includes('--dry');
  const { execSync } = require('child_process');
  const SKIP = /(^|\/)_|data\.js$|restaurant-dar-zitoune|whatsapp_|tracker|^index\.html$|\.(css|xml|json)$/;
  const files = execSync('git ls-files', { cwd: __dirname }).toString().split('\n')
    .filter((f) => /\.(html|txt|js)$/.test(f) && !SKIP.test(f));
  let n = 0;
  for (const f of files) {
    const p = path.join(__dirname, f);
    const src = fs.readFileSync(p, 'utf8');
    const out = sansPrix(src);
    if (out !== src) { n++; if (!dry) fs.writeFileSync(p, out); }
  }
  console.log((dry ? '[essai] ' : '') + 'fichiers modifiés : ' + n);
}
