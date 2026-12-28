# Suivi SEO Pixeldor

## Semaine du 2026-12-28

**Statut : contrôle fait par l'API Search Console (lecture seule), pas par le navigateur.** Dans le navigateur intégré, Search Console répond « vous n'avez pas accès à cette propriété » : la session Google ouverte est celle d'un compte qui n'est pas utilisateur de `https://pixelstudioo.fr/`. Les chiffres ci-dessous viennent donc du compte de service du plugin claude-seo. Conséquence : le rapport « Indexation des pages » global (total indexées / non indexées, nombre de noindex, 404, erreurs serveur) n'a pas pu être lu ; à la place, chacune des 81 URL du sitemap a été inspectée une par une.

### Contrôle technique (`node _seo-check.js`)
- 311 pages contrôlées, 81 dans le sitemap.
- Aucune erreur, aucun point « à voir ». Identique à la semaine dernière.

### Indexation (inspection des 81 URL du sitemap, le 28/12)
| État | Nombre |
|---|---|
| Indexée | 59 |
| Inconnue de Google (« URL is unknown to Google ») | 16 |
| Détectée, actuellement non indexée | 3 |
| Explorée, actuellement non indexée | 3 |

- **Évolution :** pas de chiffre la semaine dernière (Search Console déconnectée). Par rapport au relevé du 14/12 noté dans `_PLAN-SEO.md` (11 pages importantes « détectées, non indexées ») : 5 sont maintenant indexées (portfolio, études de cas, création web app, création application mobile, agence web Rabat), contact est toujours « détectée », et 5 ressortent « inconnues de Google » à l'inspection (services, agence, fiche Google Maps, refonte, conseil). Les totaux du 14/12 (94 indexées / 177 non indexées) portaient sur tout le site et ne se comparent pas aux 59 / 81 du sitemap.
- **Casablanca : les 11 pages sont indexées** (agence web, création site web, application mobile, web app, landing page, logiciel interne, restaurant, médecin, immobilier, e-commerce, version arabe). Marrakech : 6 sur 6. Rabat : 2 sur 6. Tanger : 3 sur 6. Agadir : 2 sur 6.
- **Détectée, actuellement non indexée (3) :** contact.html, creation-application-mobile-rabat.html, creation-application-mobile-agadir.html.
- **Explorée, actuellement non indexée (3) :** creation-site-restaurant.html (dernière exploration 17/11), blog/restaurant-invisible-google.html (29/08), blog/wix-squarespace-ou-site-sur-mesure-2026.html (29/08).
- **Inconnue de Google (16), motif nouveau :** services.html, agence.html, mentions-legales.html, fiche-google-maps.html, refonte-site-web.html, conseil-strategie-digitale.html, blog/site-web-vs-instagram.html, creation-web-app-rabat.html, landing-page-rabat.html, logiciel-interne-rabat.html, creation-application-mobile-tanger.html, landing-page-tanger.html, logiciel-interne-tanger.html, creation-web-app-agadir.html, landing-page-agadir.html, logiciel-interne-agadir.html. services.html répond bien (code 200) et avait fait l'objet d'une demande d'indexation le 21/12.
- Exclues par noindex, 404, erreurs serveur : non lus (rapport global inaccessible).

### Performances (21/12 au 27/12 ; données disponibles jusqu'au 26/12)
- **1 clic, 17 impressions, CTR 5,88 %, position moyenne 17,9.** Semaine précédente (14/12 au 20/12) : 2 clics, 13 impressions, CTR 15,38 %, position 23,9.
- Aucune impression du 24 au 26/12.
- Requêtes (Google n'en donne que 3, les autres sont masquées) :
  | Requête | Clics | Impressions | Position |
  |---|---|---|---|
  | "cndp train réunion" | 0 | 12 | 5,5 |
  | agence web casablanca | 0 | 1 | 115 |
  | agence web tanger | 0 | 1 | 114 |
- Pages :
  | Page | Clics | Impressions | Position |
  |---|---|---|---|
  | / | 1 | 2 | 1,5 |
  | agence-web-rabat.html | 0 | 12 | 5,5 |
  | agence-web-casablanca.html | 0 | 1 | 115 |
  | agence-web-tanger.html | 0 | 1 | 114 |
  | blog/paiement-en-ligne-cmi-site-web-maroc.html | 0 | 1 | 6 |
  | logiciel-interne-casablanca.html | 0 | 1 | 9 |
- **Ce qui monte :** première apparition de « agence web casablanca » et « agence web tanger » (très loin, positions 114 et 115), et de logiciel-interne-casablanca.html (position 9, 1 impression). Les 12 impressions de agence-web-rabat.html viennent d'une requête hors sujet (« cndp train réunion ») : à ne pas compter comme un progrès.
- **Ce qui disparaît :** « création site web maroc » et « pixel studio », vues la semaine précédente, n'apparaissent plus.
- Volumes trop faibles pour parler de tendance : le site n'a quasiment aucune visibilité pour l'instant.

### Sitemaps
- /sitemap.xml : envoyé le 20/12/2026, 0 erreur, 0 avertissement, 80 URL lues par Google (le fichier en contient 81 aujourd'hui).
- Date de dernière lecture par Google : non lue (l'API ne l'a pas renvoyée).

### File d'indexation
- `_indexation.txt` inchangé : les 6 URL « détectées » ou « explorées, non indexées » y sont déjà. Aucune URL hors sitemap relevée.
- **La tâche quotidienne n'a rien demandé depuis le 21/12** (15 demandes faites les 20 et 21/12, puis plus rien). Cause probable : la même session Google sans accès.
- Sur les 65 URL en attente, 45 sont déjà indexées et 20 ne le sont pas. Parmi les non indexées, services.html (demandée le 21/12, toujours inconnue) et mentions-legales.html ne sont pas dans la file.

### Problèmes trouvés
1. Navigateur intégré connecté à un compte Google qui n'a pas accès à la propriété : bloque les demandes d'indexation quotidiennes depuis une semaine et la lecture du rapport global.
2. 22 pages du sitemap sur 81 ne sont pas indexées, dont 16 que Google déclare ne pas connaître alors qu'elles sont dans le sitemap depuis le 20/12. Rabat, Tanger et Agadir sont les plus touchées.
3. 3 pages lues par Google puis écartées (page restaurant et 2 articles), sans nouvelle visite depuis août et novembre.

### Actions de la semaine
1. **Reda :** dans le navigateur intégré, ouvrir Search Console avec le compte Google propriétaire de pixelstudioo.fr (ou ajouter le compte actuellement connecté comme utilisateur de la propriété). Sans ça, aucune demande d'indexation ne part.
2. Réordonner `_indexation.txt` pour passer d'abord les 20 pages non indexées, plus services.html, et retirer les 45 déjà indexées : à 8 demandes par jour, c'est 3 jours au lieu de 9.
3. Étoffer creation-site-restaurant.html et les 2 articles écartés (exemple client réel, contenu propre à la page) avant de redemander leur indexation.

## Semaine du 2026-12-21

**Statut : contrôle incomplet.** Search Console a affiché la page de connexion Google (accounts.google.com) dans le navigateur intégré : la session n'est plus active. Aucune donnée Search Console n'a pu être lue cette semaine.

### Contrôle technique (`node _seo-check.js`)
- 311 pages contrôlées, 81 dans le sitemap.
- Aucune erreur, aucun point « à voir ».

### Indexation
- Non lue (connexion Search Console requise). Pas de semaine précédente dans ce fichier : c'est le premier bilan, pas d'évolution calculable.

### Performances (7 derniers jours)
- Non lues (connexion Search Console requise).

### Sitemaps
- Statut et date de dernière lecture de /sitemap.xml : non lus.

### File d'indexation
- `_indexation.txt` inchangé (pas de liste « Détectée / Explorée, actuellement non indexée » disponible).

### Problèmes trouvés
- Session Search Console déconnectée dans le navigateur intégré : bloque ce contrôle et probablement aussi la tâche quotidienne « demandes d'indexation ».

### Actions de la semaine
1. Reda : se reconnecter à Google Search Console dans le navigateur intégré de l'app Claude, puis relancer ce contrôle.
2. Vérifier que la tâche quotidienne des demandes d'indexation a bien tourné (elle dépend de la même session).
