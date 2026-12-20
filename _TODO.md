# To-do Pixeldor (pixelstudioo.fr)

Liste vivante : on coche ce qui est fait, on ajoute au fur et à mesure.
Fichier interne (le préfixe « _ » le garde hors du site publié).

Règles fixées par Reda :
- Un seul numéro partout : **+212 787-489791** (WhatsApp). Pas de Calendly pour l'instant : tout rendez-vous passe par WhatsApp.
- Le SEO vise les **villes du Maroc**. Paris et la France servent seulement à montrer qu'on travaille à l'international.
- Pixeldor se présente comme **agence web et marketing digital**.
- Chiffres de preuve en dollars : 2 M$ gérés, 10 M$ générés. Jamais de chiffre inventé.

Mode d'emploi :
- Pages service + ville : modifier `_villes.js`, puis lancer `node _villes.js`, `node _skin.js`, `node _links.js` (dans cet ordre).
- Accueil : modifier `_build/body.html` ou `_build/style.css`, puis `node _build/build.js` (ne jamais toucher `index.html` à la main).

## En cours (20/12/2026)

- [ ] **Demandes d'indexation Search Console (≈ 8 par jour max)** : faites le 20/12 → accueil, agence-web-casablanca, les 5 pages Casablanca, creation-site-web-rabat. À faire ensuite, dans l'ordre : creation-site-web-marrakech, creation-site-web-tanger, creation-site-web-agadir, agence-web-rabat, agence-web-marrakech, agence-web-tanger, agence-web-agadir, creation-site-web-maroc, creation-site-vitrine, creation-application-mobile, creation-web-app, puis les autres pages ville (application, web app, landing, logiciel) de Rabat, Marrakech, Tanger, Agadir. Le reste est couvert par le sitemap.
- [x] **Prix retirés du site (20/12/2026)** : tout est « sur devis ». Script `_prix.js` (réutilisable, appelé aussi par `_build/build.js` pour l'accueil) ; `_villes.js` et `_links.js` corrigés à la source. On garde les fourchettes du marché des guides, les tarifs Wix, l'hébergement, le .ma, les budgets des formulaires et les résultats clients. Pages pub noindex (`pub-*`, `offre-site-web`) : seuls des budgets de formulaire restent. À relancer après toute régénération des anciens générateurs (`_generate-pages.js`, `_generate-niche-pages.js`) : `node _prix.js`.
- [x] Remplacer les deux anciens numéros (+212 7 88 33 04 13, +33 6 20 75 75 17) par +212 787-489791 partout
- [x] Remplacer tous les liens Calendly par « Réservez un appel gratuit » vers WhatsApp
- [x] Retirer LifeOS, Arena Pizza et Imobuycash des pages ; mettre Pizza Reims, Drip Moto, Maison Rivage, Arc de Triomphe Auto
- [x] Supprimer la phrase « pas encore de référence marocaine »
- [x] Retirer « Pixel Studio » du texte visible
- [x] Sortir de Google classement-paris, classement-reims et examples
- [x] Passer les pages services en dirhams par défaut (euros seulement pour les visiteurs de France)
- [x] Créer les pages service + ville : site web, application mobile, web app, landing page, logiciel interne × Casablanca, Rabat, Marrakech, Tanger, Agadir
- [x] Mettre le Maroc en premier : pied de page, titres, descriptions, blocs « Pour aller plus loin »
- [x] Maillage en pyramide : accueil et villes → pages service + ville → service général et ville, ancres précises, aucune page orpheline
- [x] Mettre à jour le sitemap
- [x] Contrôler liens, rendu et accessibilité (100), puis mettre en ligne

## À faire ensuite
- [ ] Prix en dirhams de la landing page et du logiciel interne (à donner par Reda ; « sur devis » en attendant)
- [ ] Pages villes supplémentaires : Fès, Meknès, Kénitra, Oujda, Tétouan, El Jadida, Mohammedia
- [ ] Pages service + ville en arabe (une seule page arabe aujourd'hui : Casablanca)
- [ ] Ajouter une vraie référence marocaine (étude de cas) dès qu'un client marocain est livré
- [ ] Page « Agence marketing digital Casablanca » (Google Ads, Meta Ads, SEO au Maroc)
- [ ] Formulaire de l'accueil : vérifier qu'il envoie bien au nouveau numéro
- [ ] Enrichir les pages service + ville (texte commun à ~50 % d'une ville à l'autre) : photos, avis ou projets réels par ville dès qu'ils existent
- [ ] assets/home.js : le marché par défaut est encore la France (sans effet visible aujourd'hui)
- [ ] Sujet de blog par ville et par service pour nourrir le maillage (ex. prix d'une application mobile au Maroc)
- [x] Données structurées Service + fil d'Ariane + FAQ sur chaque page service + ville

## Hors site (Reda)
- [ ] Search Console : soumettre le sitemap, suivre l'indexation des nouvelles pages et la rubrique « Liens »
- [ ] Fiche Google Business Profile au Maroc, même nom et même numéro que le site
- [ ] Backlinks : lien « Site réalisé par Pixeldor » en pied de page des sites clients (seul pizzareims.fr le fait)
- [ ] Annuaires d'agences : Sortlist, Clutch, Malt, annuaires marocains
- [ ] Lien depuis agendac.fr (partenaire cité sur le site)
- [ ] Renommer la page LinkedIn « pixel-studio-reims » en Pixeldor
- [ ] Autoriser le connecteur Ahrefs (/mcp) pour mesurer les backlinks
- [ ] Connecter Search Console : Reda se connecte dans le navigateur intégré (Claude ne saisit jamais le mot de passe), puis lecture des rapports Liens, Pages, Performances et envoi du sitemap ; ou accès API par compte de service
- [ ] Domaines à mots-clés exacts (stratégie de Reda, modèle pizzareims.fr) : liste en cours avec Gemini ; chaque domaine utile = un vrai mini-site avec des textes différents de pixelstudioo.fr, pas une simple redirection
- [ ] Domaines de marque : pixeldor.ma / pixeldor.com en redirection 301
- [ ] À discuter : passer le site principal sur un .ma ou un .com (le .fr signale la France à Google), avec redirections 301 depuis pixelstudioo.fr

## Fait
- [x] Refonte complète, accessibilité 100 sur les pages mesurées, bloc « Pour aller plus loin » sur 52 pages, titres « agence » (20/12/2026)
