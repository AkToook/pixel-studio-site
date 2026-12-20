/* Contrôle SEO avant chaque mise en ligne :
   node _seo-check.js        → liste les problèmes (code de sortie 1 s'il y a une erreur)
   node _seo-check.js --fix  → met aussi à jour les dates <lastmod> du sitemap (date du dernier commit, ou aujourd'hui si la page est modifiée)
   Vérifie : pages indexables absentes du sitemap, pages noindex / absentes / bloquées dans le sitemap,
   liens internes cassés, title / description / canonical / h1 manquants, prix Pixeldor revenus sur le site. */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const ROOT = __dirname;
const SITE = 'https://pixelstudioo.fr/';
const fix = process.argv.includes('--fix');
const sh = (c) => execSync(c, { cwd: ROOT }).toString();

const files = sh('git ls-files -co --exclude-standard "*.html"').split('\n').filter(Boolean)
  .filter((f) => !/(^|\/)_/.test(f) && !/^google[0-9a-f]+\.html$/.test(f) && !f.startsWith('.claude/'));
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const urlOf = (f) => (f === 'index.html' ? SITE : SITE + f);
const isNoindex = (h) => /<meta[^>]+name=["']robots["'][^>]*noindex/i.test(h);

const errors = []; const warns = [];
const sitemap = read('sitemap.xml');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const robots = read('robots.txt');
const disallow = [...robots.matchAll(/^Disallow:\s*(\S+)/gim)].map((m) => m[1]);

const pages = new Map(files.map((f) => [urlOf(f), f]));
const { P } = require('./_prix.js');
const prix = new RegExp(P);

for (const f of files) {
  const h = read(f); const u = urlOf(f);
  if (isNoindex(h)) continue;
  if (!locs.includes(u)) errors.push('Indexable mais absente du sitemap : ' + f + ' (ajoutez-la au sitemap ou mettez-la en noindex)');
  if (!/<title>[^<]{10,}<\/title>/.test(h)) errors.push('Title manquant ou trop court : ' + f);
  if (!/<meta[^>]+name=["']description["'][^>]+content=("[^"]{50,}"|'[^']{50,}')/i.test(h)) warns.push('Description manquante ou courte : ' + f);
  const can = (h.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i) || [])[1];
  if (!can) errors.push('Canonical manquant : ' + f);
  else if (can !== u && can !== u.replace(/index\.html$/, '')) warns.push('Canonical différent de l\'URL : ' + f + ' → ' + can);
  const h1 = (h.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) warns.push(h1 + ' balise(s) h1 : ' + f);
  const txt = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
  const m = txt.match(prix);
  if (m && !/restaurant-dar-zitoune|whatsapp_|tracker/.test(f)) warns.push('Montant ressemblant à un prix Pixeldor (« ' + m[0] + ' ») : ' + f + ' → node _prix.js');
}
for (const u of locs) {
  const f = pages.get(u);
  if (!f) { errors.push('Dans le sitemap mais fichier absent : ' + u); continue; }
  if (isNoindex(read(f))) errors.push('Dans le sitemap mais en noindex : ' + f);
  if (disallow.some((d) => ('/' + f).startsWith(d))) errors.push('Dans le sitemap mais bloquée par robots.txt : ' + f);
}
for (const f of files) {
  const h = read(f);
  for (const m of h.matchAll(/href=["']([^"'#?]+\.html)(?:[#?][^"']*)?["']/g)) {
    let l = m[1];
    if (/^(https?:)?\/\//.test(l)) { if (!l.startsWith(SITE)) continue; l = l.slice(SITE.length); }
    else if (l.startsWith('/')) l = l.slice(1);
    else l = path.posix.normalize(path.posix.join(path.posix.dirname(f), l));
    if (!fs.existsSync(path.join(ROOT, l))) errors.push('Lien cassé dans ' + f + ' → ' + m[1]);
  }
}

if (fix) {
  const today = new Date().toISOString().slice(0, 10);
  const dirty = new Set(sh('git status --porcelain').split('\n').map((l) => l.slice(3).trim()).filter(Boolean));
  let s = sitemap; let n = 0;
  s = s.replace(/<url>\s*<loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g, (all, u, rest) => {
    const f = pages.get(u); if (!f) return all;
    const d = dirty.has(f) ? today : (sh('git log -1 --format=%cs -- "' + f + '"').trim() || today);
    const r2 = /<lastmod>/.test(rest) ? rest.replace(/<lastmod>[^<]*<\/lastmod>/, '<lastmod>' + d + '</lastmod>') : '<lastmod>' + d + '</lastmod>' + rest;
    if (r2 !== rest) n++;
    return all.replace(rest, r2);
  });
  if (s !== sitemap) fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), s);
  console.log('sitemap : ' + n + ' date(s) <lastmod> mise(s) à jour');
}

const uniq = (a) => [...new Set(a)];
console.log('pages contrôlées : ' + files.length + ' | dans le sitemap : ' + locs.length);
for (const e of uniq(errors)) console.log('ERREUR  ' + e);
for (const w of uniq(warns)) console.log('à voir  ' + w);
console.log(uniq(errors).length ? uniq(errors).length + ' erreur(s)' : 'OK : aucune erreur');
process.exitCode = uniq(errors).length ? 1 : 0;
