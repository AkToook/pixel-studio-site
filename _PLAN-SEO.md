# Plan SEO Pixeldor (à partir du 20/12/2026)

Objectif : être dans le top 10 Google sur « création site web Casablanca », « agence web Casablanca » et « agence marketing digital Casablanca », puis sur les mêmes requêtes à Rabat, Marrakech, Tanger et Agadir. Paris et la France restent une vitrine internationale.

## Où on en est (Search Console, données du 14/12/2026)

- 94 pages indexées, 177 non indexées.
- 155 exclues par noindex : c'est voulu (anciennes pages de villes françaises).
- **11 pages importantes « détectées, actuellement non indexées »** : Google les connaît mais n'est pas encore venu les lire. Ce sont services, agence, contact, portfolio, études de cas, web app, application mobile, fiche Google, refonte, conseil et agence web Rabat. C'est le vrai problème.
- 9 pages « explorées, actuellement non indexées » : Google les a lues et ne les a pas jugées utiles pour l'instant (3 articles de blog, creation-site-restaurant, 5 pages de villes françaises).
- 1 page bloquée par robots.txt (recrutement) : corrigé le 20/12.

Pourquoi Google traîne : le site est jeune, il a peu de liens venant d'autres sites, et il compte environ 230 pages en noindex pour 87 pages utiles. Google voit beaucoup de pages faibles, donc il passe moins souvent et indexe moins.

## Ce qui tourne tout seul

| Quoi | Quand | Où |
|---|---|---|
| Demandes d'indexation (≈ 8 par jour, limite Google) | chaque jour à 9 h | file : `_indexation.txt`, historique : `_indexation-faites.txt` |
| Contrôle SEO de la semaine (indexation, clics, requêtes, sitemap) | chaque lundi à 9 h 30 | bilan : `_SEO-suivi.md` ; ajoute les pages non indexées en haut de la file |
| Contrôle avant chaque mise en ligne | à chaque modification | `node _seo-check.js --fix` (sitemap daté, liens cassés, noindex dans le sitemap, title, description, canonical, h1, prix revenus) |

Ces tâches tournent quand l'app Claude est ouverte et que le PC est allumé. Si Google te déconnecte de Search Console, elles s'arrêtent et te demandent de te reconnecter.

## Étape 1 : tout faire indexer (semaines 1 à 2)

- [x] Sitemap propre : 80 pages, aucune en noindex, toutes datées (20/12).
- [x] robots.txt : on ne bloque plus recrutement (le noindex suffit). Outils internes (tracker, scripts WhatsApp, démo Dar Zitoune) en noindex (20/12).
- [ ] Demandes d'indexation quotidiennes jusqu'à vider la file (72 pages, environ 9 jours).
- [ ] **Reda (5 min)** : créer Bing Webmaster Tools et importer le site depuis Search Console (bouton « Importer »). Bing alimente aussi ChatGPT et Copilot.
- [ ] **Reda** : créer ou compléter la **fiche Google Business Profile de Pixeldor à Casablanca** (catégorie « Concepteur de sites Web », lien vers agence-web-casablanca.html, numéro +212 787-489791, photos, premiers avis clients). Pour les recherches locales, c'est le levier le plus fort.

## Étape 2 : moins de pages faibles (décision de Reda)

- [ ] Décider du sort des ~155 pages de villes françaises en noindex. Proposition : les supprimer et rediriger leurs visiteurs vers agence-web-paris.html, en ne gardant que Paris et quelques métiers à Paris. Google lit alors moins de pages faibles et revient plus souvent sur les pages Maroc. À ne faire que si tu es d'accord : la vitrine internationale reste assurée par Paris.
- [ ] Sortir `tracker_prospects_reims.html` du site public : il contient une centaine de numéros et d'emails de prospects lisibles par tout le monde (il est maintenant en noindex, mais toujours en ligne).

## Étape 3 : des pages qui méritent la 1re place (semaines 2 à 6)

- [ ] Casablanca d'abord : sur les 5 pages Casablanca, ajouter 1 à 2 vrais projets clients avec captures, un avis client nommé et une photo de l'équipe. Aujourd'hui, environ la moitié du texte est commun aux pages ville.
- [ ] Puis Rabat, Marrakech, Tanger, Agadir : un exemple local par page (secteur fort de la ville : tourisme à Marrakech, industrie et logistique à Tanger, etc.).
- [ ] Versions en arabe des 3 pages qui comptent le plus (agence web, création de site web, application mobile à Casablanca). Une page arabe existe déjà pour l'agence.
- [ ] Ajouter de vrais avis clients sur le site et sur la fiche Google, avec le balisage d'avis seulement pour des avis vérifiables.

## Étape 4 : l'autorité, c'est-à-dire des liens qui viennent d'ailleurs (en continu)

- [ ] Lien « Site réalisé par Pixeldor » en pied de page de chaque site client (Pizza Reims, etc.), vers la page ville ou la page service. C'est le levier le plus simple et le plus fort.
- [ ] Inscription dans les annuaires d'entreprises marocains sérieux et sur les plateformes d'agences (profil complet, même nom, même adresse, même numéro partout).
- [ ] LinkedIn de Pixeldor et de Reda : lien vers le site, publications qui renvoient vers les guides.
- [ ] Domaines à mots-clés : stratégie de Reda (en cours avec Gemini). Une redirection simple ne transmet presque rien : il faut un vrai mini-site par domaine, avec des liens vers pixelstudioo.fr.
- [ ] 1 article invité ou 1 mention presse par mois (médias tech ou business au Maroc).

## Étape 5 : le blog (2 articles par mois)

Des sujets qui répondent aux recherches au Maroc, chacun avec des liens vers la page ville ou service correspondante :
- Combien coûte une application mobile au Maroc en 2027
- Site e-commerce au Maroc : paiement CMI, livraison, cash on delivery
- Agence web ou freelance à Casablanca : comment choisir
- Google Ads au Maroc : quel budget pour une PME
- Créer une web app pour son entreprise au Maroc : exemples par secteur
- Site web pour un riad ou une agence de voyage à Marrakech

## Ce qu'on mesure

- Pages du sitemap indexées : 100 % visé en 6 semaines (bilan chaque lundi dans `_SEO-suivi.md`).
- Clics et impressions Google par semaine, et les requêtes « Casablanca » qui apparaissent.
- Position moyenne sur « création site web Casablanca » : visée top 20 en 2 à 3 mois, puis top 10. Google ne garantit rien : la vitesse dépend surtout des étapes 3 et 4.

## Règle à chaque modification du site

1. Régénérer si besoin (`node _villes.js` → `node _skin.js` → `node _links.js` → `node _build/build.js`).
2. `node _prix.js` (aucun prix) puis `node _seo-check.js --fix` (doit finir par « OK : aucune erreur »).
3. Commit, push, puis mettre en haut de `_indexation.txt` les pages qui ont vraiment changé.
