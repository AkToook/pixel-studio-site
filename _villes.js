/* Pages « service + ville » de Pixeldor (SEO Maroc).
   - node _villes.js → (ré)écrit les 25 pages (5 services × 5 villes), puis ajoute les liens vers ces pages
     sur les pages villes, les pages services générales et le guide Maroc (blocs entre <!--pdsv--> et <!--/pdsv-->).
   Maillage en pyramide : accueil et pied de page → pages villes → pages service + ville ;
   chaque page remonte vers son service général, sa page ville et l'accueil (fil d'Ariane),
   et se relie aux autres services de la même ville et au même service dans les autres villes.
   Relancer ensuite node _skin.js pour le menu et le pied de page communs. */
const fs = require('fs');
const path = require('path');
const ROOT = __dirname;
const SITE = 'https://pixelstudioo.fr';
const WA_NUM = '212787489791';
const TEL = '+212 7 87 48 97 91';

const CITIES = {
  casablanca: { name: 'Casablanca', de: 'de Casablanca', hub: '/agence-web-casablanca.html', langs: 'en français, et en arabe sur demande',
    visit: ' Un rendez-vous en personne est possible quand notre responsable est sur place à Casablanca.' },
  rabat: { name: 'Rabat', de: 'de Rabat', hub: '/agence-web-rabat.html', langs: 'en français et en arabe, en anglais si vos interlocuteurs l\'attendent', visit: '' },
  marrakech: { name: 'Marrakech', de: 'de Marrakech', hub: '/agence-web-marrakech.html', langs: 'en français et en anglais, en arabe sur demande', visit: '' },
  tanger: { name: 'Tanger', de: 'de Tanger', hub: '/agence-web-tanger.html', langs: 'en français et en arabe, en espagnol si vos clients le parlent', visit: '' },
  agadir: { name: 'Agadir', de: 'd\'Agadir', hub: '/agence-web-agadir.html', langs: 'en français, en arabe sur demande, d\'autres langues au devis', visit: '' },
};

const SERVICES = {
  site: {
    what: 'un site web',
    slug: 'creation-site-web', label: 'Création de site web', low: 'création de site web', short: 'Site web',
    h1: (c) => 'Création de site web à <em>' + c + '</em>',
    title: (c) => 'Création de site web à ' + c + ' dès 5 900 DH | Pixeldor',
    desc: (c) => 'Création de site web à ' + c + ' : design sur mesure, textes rédigés, WhatsApp et Google Maps. Site vitrine dès 5 900 DH, maquette en 48 h.',
    lead: (c) => 'Pixeldor crée des sites web sur mesure pour les entreprises ' + c.de + ' : un design créé pour vous, des textes rédigés, un site rapide sur téléphone, relié à WhatsApp et à Google Maps. La maquette de la page d\'accueil arrive en 48 h et vous la validez avant le développement.',
    stat: ['5 900', ' DH', 'Prix de départ d\'un site vitrine'],
    generic: ['/creation-site-vitrine.html', 'Tout sur la création de site vitrine'],
    included: ['Maquette de la page d\'accueil en 48 h, validée avant le développement', 'Design sur mesure, pas de modèle acheté', 'Textes rédigés pour vous', 'Site rapide et adapté au téléphone', 'Bouton WhatsApp, appel en un clic et formulaire de contact', 'Bases du référencement Google : titres, descriptions, vitesse', 'Deux révisions, trois mois de support, le code vous appartient'],
    price: 'Un site vitrine démarre à 5 900 DH (offre Essentiel, jusqu\'à 7 pages). Le nom de domaine et l\'hébergement, enregistrés à votre nom, s\'ajoutent à part.',
    delay: 'La maquette arrive sous 48 h ; le site est ensuite livré entre 72 h et deux semaines selon son ampleur.',
    min: 5900,
    extra: (c) => 'Pour être trouvé ensuite, voyez notre <a href="/referencement-seo.html">agence SEO</a> et l\'optimisation de votre <a href="/fiche-google-maps.html">fiche Google Maps</a>.',
    faq: ['J\'ai déjà Instagram, faut-il quand même un site ?', 'Instagram montre votre travail, mais il ne vous fait pas apparaître quand on cherche votre métier et votre ville sur Google. Le site complète vos réseaux : il répond aux questions, rassure et envoie vers WhatsApp.'],
  },
  mobile: {
    what: 'une application mobile',
    slug: 'creation-application-mobile', label: 'Création d\'application mobile', low: 'création d\'application mobile', short: 'Application mobile',
    h1: (c) => 'Création d\'application mobile à <em>' + c + '</em>',
    title: (c) => 'Création d\'application mobile à ' + c + ' | Pixeldor',
    desc: (c) => 'Création d\'application mobile à ' + c + ' : iPhone et Android, réservation, fidélité, commande ou outil terrain. Dès 24 900 DH, devis gratuit.',
    lead: (c) => 'Pixeldor conçoit des applications mobiles pour les entreprises ' + c.de + ' : réservation, fidélité, commande ou outil pour vos équipes sur le terrain. Une seule application, disponible sur iPhone et Android, simple à utiliser et publiée sur les stores.',
    stat: ['24 900', ' DH', 'Prix de départ d\'une application'],
    generic: ['/creation-application-mobile.html', 'Tout sur la création d\'application mobile'],
    included: ['Cadrage des fonctions et des écrans', 'Design des écrans iPhone et Android', 'Développement de l\'application', 'Comptes utilisateurs et notifications', 'Publication sur l\'App Store et Google Play', 'Trois mois de support, le code vous appartient'],
    price: 'Une application mobile démarre à 24 900 DH pour une première version avec les fonctions essentielles. Les comptes développeur Apple (environ 99 $ par an) et Google (25 $ une fois) et les serveurs restent à votre charge.',
    delay: 'Le planning est fixé dans le devis, après le cadrage. Vous testez les écrans sur votre téléphone avant le développement, puis des versions de test régulières.',
    min: 24900,
    extra: (c) => 'Si vos clients n\'ont pas besoin d\'installer quelque chose, une <a href="/creation-web-app.html">web app</a> coûte souvent moins cher.',
    faq: ['Faut-il vraiment une application, ou un site suffit ?', 'Si vos clients reviennent souvent (commande, fidélité, réservation), l\'application vaut le coup. Sinon, un site ou une web app coûte moins cher. On vous le dit honnêtement pendant le cadrage.'],
  },
  webapp: {
    what: 'une web app',
    slug: 'creation-web-app', label: 'Création de web app', low: 'création de web app', short: 'Web app',
    h1: (c) => 'Création de web app à <em>' + c + '</em>',
    title: (c) => 'Création de web app à ' + c + ' : outil sur mesure | Pixeldor',
    desc: (c) => 'Création de web app à ' + c + ' : espace client, réservation, tableau de bord, outil interne ou SaaS. Dès 24 900 DH, code livré, devis gratuit.',
    lead: (c) => 'Pixeldor développe des web apps pour les entreprises ' + c.de + ' : espace client, prise de rendez-vous, tableau de bord, outil interne ou première version d\'un SaaS. Un outil construit pour votre métier, accessible depuis n\'importe quel navigateur, sur ordinateur comme sur téléphone.',
    stat: ['24 900', ' DH', 'Prix de départ d\'une web app'],
    generic: ['/creation-web-app.html', 'Tout sur la création de web app'],
    included: ['Atelier de cadrage : fonctions indispensables et priorités', 'Maquettes des écrans principaux', 'Développement de l\'application et de sa base de données', 'Comptes utilisateurs et accès sécurisés', 'Hébergement configuré et mise en ligne', 'Formation à l\'utilisation', 'Trois mois de support, le code vous appartient'],
    price: 'Une web app démarre à 24 900 DH pour une première version avec les fonctions essentielles. Le prix final dépend du nombre d\'écrans et de fonctions : vous recevez un devis fixe après le cadrage.',
    delay: 'En général quelques semaines pour une première version, livrée par étapes pour que vous testiez au fur et à mesure. Le planning précis est donné avec le devis.',
    min: 24900,
    extra: (c) => 'Pour un outil qui gère toute l\'entreprise, voyez aussi nos <a href="/creation-crm-erp.html">CRM et ERP sur mesure</a>.',
    faq: ['Web app ou application mobile ?', 'Une web app s\'ouvre dans le navigateur, sur ordinateur comme sur téléphone, sans passer par les stores. Une application mobile s\'installe et peut envoyer des notifications. On vous conseille selon l\'usage pendant le cadrage.'],
  },
  landing: {
    what: 'une landing page',
    slug: 'landing-page', label: 'Landing page', low: 'landing page', short: 'Landing page',
    h1: (c) => 'Landing page à <em>' + c + '</em> : une page, une action',
    title: (c) => 'Création de landing page à ' + c + ' | Pixeldor',
    desc: (c) => 'Création de landing page à ' + c + ' pour vos campagnes Google Ads et Meta Ads : une page rapide, un message, une action. Dès 5 900 DH.',
    lead: (c) => 'Une landing page est une page unique, pensée pour une seule action : demander un devis, réserver, s\'inscrire ou écrire sur WhatsApp. Pixeldor les conçoit pour les entreprises ' + c.de + ' qui lancent une offre ou une campagne publicitaire, avec un texte écrit pour convaincre et une page rapide sur téléphone.',
    stat: ['5 900', ' DH', 'Dans notre offre site vitrine'],
    generic: ['/creation-site-vitrine.html', 'Notre offre site web et landing page'],
    included: ['Maquette en 48 h, validée avant le développement', 'Un message clair et une seule action, écrits pour vous', 'Formulaire ou bouton WhatsApp avec un message déjà rédigé', 'Page rapide et adaptée au téléphone', 'Page prête pour la mesure des conversions de vos campagnes', 'Deux révisions, trois mois de support, le code vous appartient'],
    price: 'Une landing page fait partie de notre offre site vitrine, qui démarre à 5 900 DH. Le devis, gratuit, précise le nombre de sections, les langues et les outils à relier.',
    delay: 'Comme un site vitrine : la maquette sous 48 h, puis une mise en ligne entre 72 h et deux semaines selon son ampleur.',
    min: 5900,
    extra: (c) => 'Pour lui envoyer du trafic, voyez notre <a href="/google-ads.html">agence Google Ads</a> et notre <a href="/meta-ads.html">agence Meta Ads</a>.',
    faq: ['Landing page ou site complet ?', 'Une landing page sert une campagne ou une offre précise ; un site présente toute votre activité et travaille votre référencement. Beaucoup d\'entreprises ont les deux : le site pour Google, les landing pages pour la publicité.'],
  },
  logiciel: {
    what: 'un logiciel interne',
    slug: 'logiciel-interne', label: 'Logiciel interne', low: 'logiciel interne', short: 'Logiciel interne',
    h1: (c) => 'Logiciel interne sur mesure à <em>' + c + '</em>',
    title: (c) => 'Logiciel interne sur mesure à ' + c + ' | Pixeldor',
    desc: (c) => 'Logiciel interne sur mesure à ' + c + ' : clients, devis, commandes, stocks et plannings dans un seul outil. Dès 24 900 DH, CRM et ERP sur devis.',
    lead: (c) => 'Clients, devis, commandes, stocks, plannings, équipes : Pixeldor réunit dans un seul outil ce qui est aujourd\'hui éparpillé entre Excel, WhatsApp et plusieurs logiciels. Un logiciel interne construit autour de la façon de travailler des entreprises ' + c.de + ', pas l\'inverse.',
    stat: ['24 900', ' DH', 'Prix de départ d\'un outil web'],
    generic: ['/creation-crm-erp.html', 'Tout sur nos CRM et ERP sur mesure'],
    included: ['Atelier de cadrage : vos processus actuels et ce qu\'il faut automatiser', 'Maquettes des écrans principaux', 'Modules selon vos besoins : clients, devis, factures, stocks, plannings, équipes', 'Comptes utilisateurs, rôles et accès sécurisés', 'Import de vos données existantes (Excel, ancien logiciel)', 'Connexion à vos outils : site web, e-mail, WhatsApp, comptabilité', 'Formation de l\'équipe, trois mois de support, le code vous appartient'],
    price: 'Un outil interne sous forme de web app démarre à 24 900 DH. Un CRM ou un ERP complet est chiffré sur devis, selon le nombre de modules et d\'utilisateurs, avec un prix fixe découpé par module.',
    delay: 'Livraison module par module : vous testez au fur et à mesure, puis nous importons vos données et formons l\'équipe. Le planning précis est donné avec le devis.',
    min: 24900,
    extra: (c) => 'Le même savoir-faire sert à nos <a href="/creation-web-app.html">web apps sur mesure</a>.',
    faq: ['Pourquoi pas un logiciel du marché ?', 'Si un logiciel existant fait le travail, on vous le dira. Le sur-mesure devient intéressant quand vous payez cher par utilisateur, que vous contournez l\'outil avec Excel, ou que votre métier a des règles particulières.'],
  },
};

// Contexte local, ville par ville (faits repris des pages villes, rien d'inventé).
const CTX = {
  "casablanca": "Casablanca est la capitale économique du pays : sièges sociaux, PME, enseignes et startups s'y concentrent, du Maarif et de Gauthier jusqu'à Sidi Maârouf et Casablanca Finance City. Au Maroc, 35,5 millions de personnes utilisent internet, soit 92,2 % de la population selon DataReportal : vos clients vous cherchent d'abord sur leur téléphone. Pour encaisser en ligne, le CMI ne signe plus de nouveaux contrats depuis fin 2024 (décision 152/D/2024), alors nous choisissons avec vous une autre solution de paiement. Vos formulaires respectent la loi 09-08 et les règles de la CNDP.",
  "rabat": "Rabat est la capitale administrative : gouvernement, ministères et ambassades y sont installés. Une grande partie de l'économie locale tourne autour du conseil, des bureaux d'études, de la formation, des professions libérales et des ONG, des clients qui vérifient votre sérieux en ligne avant d'appeler. D'Agdal à Hay Riad et Souissi, jusqu'à Salé et Témara, les échanges se font en français et en arabe, et souvent en anglais avec les partenaires étrangers.",
  "marrakech": "Marrakech vit du tourisme : sa médina est inscrite au patrimoine mondial de l'UNESCO depuis 1985, et une grande partie de vos clients arrivent de l'étranger. Ils comparent riads, restaurants de Guéliz et de l'Hivernage, spas et excursions vers l'Atlas, l'Ourika ou Agafay depuis leur téléphone, souvent en anglais, avant même d'atterrir. Un outil pensé pour la réservation directe vous rend moins dépendant des plateformes, et les artisans de Sidi Ghanem y trouvent un catalogue pour leurs acheteurs.",
  "tanger": "Tanger est devenue un pôle industriel et logistique autour du port de Tanger Med et des zones franches : automobile et équipementiers, confection, transport et transit. Vos clients sont souvent des acheteurs européens qui travaillent en français ou en espagnol et jugent un fournisseur sur son site avant de le contacter. Côté ville, du boulevard Pasteur à Iberia et Malabata, commerces et riads de la médina accueillent aussi les voyageurs arrivés par ferry depuis l'Espagne.",
  "agadir": "Agadir et la région Souss-Massa vivent de l'hôtellerie de la baie, du surf à Taghazout et Tamraght, du port de pêche et de l'agriculture, argan compris. Vos clients sont à la fois des voyageurs qui réservent depuis l'étranger, souvent pour la vallée du Paradis ou une semaine de surf, et des acheteurs professionnels qui veulent des informations claires sur vos produits, vos volumes et vos certifications."
};

// Cas d'usage, ville par ville (repris du contexte local des pages villes).
const CASES = {
  casablanca: {
    site: [['Commerces et restaurants', 'Du Maarif à Gauthier ou Bourgogne : horaires, carte, bouton WhatsApp et itinéraire Google Maps pour les clients qui cherchent à deux rues de chez vous.'], ['Cliniques et cabinets', 'À Casa Anfa ou au centre : spécialités, informations pratiques et prise de rendez-vous, dans le respect des règles de chaque profession.'], ['PME et distributeurs', 'De Sidi Maârouf à Casablanca Finance City : vos activités et vos références présentées clairement, pour rassurer un acheteur avant le premier rendez-vous.']],
    mobile: [['Restaurants et enseignes', 'Commande, carte de fidélité et notifications pour faire revenir vos clients, sans commission sur chaque commande.'], ['Services et livraison', 'Interventions et tournées suivies par vos équipes, avec photos et signatures prises depuis le téléphone.'], ['Salles de sport, studios et instituts', 'Réservation de créneaux et abonnements, avec des rappels pour réduire les absences.']],
    webapp: [['Distributeurs et grossistes', 'Un espace où vos revendeurs passent commande et suivent leurs livraisons, au lieu des listes envoyées sur WhatsApp.'], ['Cabinets et assureurs', 'Un espace client où chacun suit son dossier et télécharge ses documents.'], ['Startups', 'Une première version de votre SaaS, assez solide pour la montrer à vos premiers clients.']],
    landing: [['Promoteurs immobiliers', 'Une page par programme, avec plans, visuels et formulaire, pour vos campagnes Google et Meta.'], ['Écoles et formations', 'Une page d\'inscription par session ou par rentrée, qui recueille des demandes qualifiées.'], ['Ouvertures et offres', 'Une page pour annoncer une ouverture, un événement ou une promotion, mesurée campagne par campagne.']],
    logiciel: [['Entreprises sur Excel et WhatsApp', 'Clients, devis, commandes et plannings réunis dans un seul outil, à jour pour toute l\'équipe.'], ['Sociétés d\'intervention', 'Planning des équipes, bons d\'intervention et facturation reliés entre eux.'], ['Commerce et distribution', 'Stocks, commandes fournisseurs et tableaux de bord pour la direction.']],
  },
  rabat: {
    site: [['Cabinets de conseil et bureaux d\'études', 'Domaines d\'intervention, méthodologie, équipe et références autorisées, pour l\'acheteur public ou le partenaire étranger qui vérifie avant d\'appeler.'], ['Écoles privées et organismes de formation', 'Programmes, calendrier des sessions, conditions d\'admission et pré-inscription en ligne.'], ['Commerces et professions libérales', 'D\'Agdal à Hay Riad ou Souissi, jusqu\'à Salé et Témara : horaires, prestations, WhatsApp et itinéraire Google Maps.']],
    mobile: [['Écoles privées', 'Informations aux parents, absences et annonces, avec des notifications plutôt que des groupes WhatsApp.'], ['Associations et réseaux d\'adhérents', 'Événements, cotisations et actualités réunis dans une application.'], ['Équipes sur le terrain', 'Rapports de visite, photos et signatures pour les bureaux d\'études et les entreprises d\'intervention.']],
    webapp: [['Organismes de formation', 'Inscriptions aux sessions, suivi des stagiaires et attestations.'], ['Cabinets et bureaux d\'études', 'Un espace client sécurisé pour échanger documents et livrables.'], ['Associations, fondations et ONG', 'Suivi des projets, des bénévoles et des rapports destinés aux bailleurs.']],
    landing: [['Rentrées et sessions de formation', 'Une page par programme, avec un formulaire de pré-inscription.'], ['Appels à partenaires ou à candidatures', 'Une page claire, en français et en arabe, en anglais si vos interlocuteurs l\'attendent.'], ['Lancement d\'un service', 'Une page dédiée à vos campagnes Google Ads ou Meta Ads, avec un seul objectif : la demande de contact.']],
    logiciel: [['Bureaux d\'études et cabinets de conseil', 'Suivi des missions, du temps passé, des livrables et de la facturation.'], ['Écoles et centres de formation', 'Élèves, plannings, paiements et communication avec les familles.'], ['Réponses aux appels d\'offres', 'Dossiers, pièces administratives et échéances centralisés au même endroit.']],
  },
  marrakech: {
    site: [['Riads et maisons d\'hôtes', 'Chambres présentées une à une, réservation directe et page « Comment venir » pour la médina.'], ['Restaurants, cafés et rooftops', 'À Guéliz, à l\'Hivernage ou dans la médina : carte multilingue avec les prix, réservation de table et lien Maps.'], ['Artisans et showrooms', 'Des souks aux ateliers de Sidi Ghanem : catalogue, histoire de l\'atelier et demandes des professionnels.']],
    mobile: [['Hôtels et riads', 'Livret d\'accueil, demandes pendant le séjour et offres pour les clients qui reviennent.'], ['Excursions et activités', 'Réservation des sorties vers l\'Atlas, l\'Ourika ou Agafay, avec rappel du point de prise en charge.'], ['Spas, hammams et studios', 'Réservation de créneaux et carte de fidélité.']],
    webapp: [['Riads et maisons d\'hôtes', 'Une réservation directe reliée à votre planning, pour dépendre moins des plateformes.'], ['Agences d\'excursions', 'Disponibilités, acomptes et listes de participants, sortie par sortie.'], ['Événementiel, mariages et séminaires', 'Demandes de devis détaillées, suivi des prestataires et planning de l\'événement.']],
    landing: [['Offres saisonnières', 'Une page par séjour, menu de fête ou forfait, en français et en anglais.'], ['Séminaires et événements', 'Une page dédiée avec capacités d\'accueil, galerie et demande de devis.'], ['Excursions phares', 'Une page par activité (montgolfière, désert d\'Agafay, vallée de l\'Ourika) pour vos campagnes publicitaires.']],
    logiciel: [['Riads et petits hôtels', 'Réservations, ménage, petits déjeuners et paiements suivis dans un seul outil.'], ['Excursions et transport touristique', 'Affectation des chauffeurs et des guides, planning du jour.'], ['Ateliers et exportateurs', 'Commandes, production et expéditions hors de Marrakech.']],
  },
  tanger: {
    site: [['Industriels et équipementiers', 'Une page par savoir-faire, vos équipements, capacités et certifications, pour l\'acheteur européen qui vous juge en ligne.'], ['Transporteurs et transitaires', 'Une page par prestation et un formulaire de demande de cotation, pour les entreprises qui travaillent avec Tanger Med.'], ['Commerces et cabinets', 'Du boulevard Pasteur à Iberia ou Malabata : fiche Google, horaires à jour et bouton WhatsApp.']],
    mobile: [['Transport et logistique', 'Tournées, photos de livraison et preuves de dépôt depuis le téléphone du chauffeur.'], ['Maintenance et contrôle en usine', 'Rapports d\'intervention et checklists sans papier.'], ['Commerces et restaurants', 'Commande, fidélité et notifications.']],
    webapp: [['Transitaires et transporteurs', 'Suivi des expéditions en ligne pour vos clients et demandes de cotation centralisées.'], ['Sous-traitants industriels', 'Un portail pour partager plans, commandes et documents qualité avec vos donneurs d\'ordre.'], ['Recrutement', 'Une page carrières reliée au suivi des candidatures, pour les entreprises des zones industrielles.']],
    landing: [['Recrutement en zone industrielle', 'Une page par campagne d\'embauche, avec un formulaire de candidature simple.'], ['Prestations logistiques', 'Une page par offre (dédouanement, entreposage, transport routier) pour vos campagnes Google Ads.'], ['Médina et tourisme', 'Une page en français, en arabe ou en espagnol pour les voyageurs arrivés par ferry.']],
    logiciel: [['Ateliers et usines', 'Ordres de fabrication, stocks de matières et traçabilité des lots.'], ['Transport et transit', 'Dossiers d\'expédition, documents et facturation au même endroit.'], ['Équipes en zone industrielle', 'Candidatures, plannings d\'équipe et habilitations.']],
  },
  agadir: {
    site: [['Hôtels, résidences et restaurants', 'De la baie à la marina : photos, formules et demandes de réservation directes.'], ['Écoles de surf', 'À Taghazout et Tamraght : planning lisible, créneaux et confirmation sur WhatsApp.'], ['Pêche et agriculture du Souss', 'Fiches produits, conditionnements et contact commercial, en français et en anglais pour vos acheteurs.']],
    mobile: [['Surf et activités', 'Réservation des cours, location de matériel et rappels.'], ['Hôtels et résidences', 'Services pendant le séjour et offres pour les clients fidèles.'], ['Coopératives et producteurs', 'Commandes des revendeurs et suivi des livraisons.']],
    webapp: [['Coopératives d\'huile d\'argan', 'Vente en ligne au Maroc et espace dédié aux revendeurs.'], ['Stations de conditionnement et exportateurs', 'Portail client avec commandes, documents d\'expédition et certificats.'], ['Hébergements et écoles de surf', 'Réservation directe avec acompte en ligne, à côté des plateformes.']],
    landing: [['Saison touristique', 'Une page par offre (séjour, stage de surf, excursion vers la vallée du Paradis) pour vos campagnes.'], ['Acheteurs professionnels', 'Une page de présentation pour un produit de la mer ou du Souss, en anglais si besoin.'], ['Ouvertures sur la corniche', 'Une page simple pour annoncer un commerce ou un restaurant et recueillir les réservations.']],
    logiciel: [['Producteurs et stations de conditionnement', 'Réceptions, lots, calibrage et expéditions suivis au même endroit.'], ['Armateurs et mareyeurs', 'Apports, ventes et facturation des acheteurs.'], ['Hôtels et résidences', 'Réservations, ménage, maintenance et plannings du personnel.']],
  },
};

const ORDER_S = ['site', 'mobile', 'webapp', 'landing', 'logiciel'];
const ORDER_C = ['casablanca', 'rabat', 'marrakech', 'tanger', 'agadir'];
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const pitch = (s, c) => cap(SERVICES[s].desc(c).split(' : ')[1].split('.')[0]) + '.';
const file = (s, c) => SERVICES[s].slug + '-' + c + '.html';
const esc = (t) => t.replace(/&(?![a-z#0-9]+;)/g, '&amp;').replace(/"/g, '&quot;');
const strip = (t) => t.replace(/<[^>]+>/g, '');
const wa = (t) => 'https://wa.me/' + WA_NUM + '?text=' + encodeURIComponent(t);

// Styles propres aux pages villes : repris de la page Agence web Casablanca (même gabarit).
const BASE_CSS = (() => {
  const h = fs.readFileSync(path.join(ROOT, 'agence-web-casablanca.html'), 'utf8');
  return /<style>([\s\S]*?)<\/style>/.exec(h)[1].trim();
})();

function card(href, strong, span) {
  return '      <li><a href="' + href + '"><strong>' + strong + '</strong><span>' + span + '</span></a></li>\n';
}

function page(s, c) {
  const S = SERVICES[s], C = CITIES[c], name = C.name, url = SITE + '/' + file(s, c);
  const title = S.title(name), desc = S.desc(name), h1txt = strip(S.h1(name));
  const msg = wa('Bonjour, je souhaite un devis : ' + S.low + ' à ' + name);
  const faq = [
    ['Combien coûte ' + S.what + ' à ' + name + ' ?',
      S.price + ' Le paiement se fait en deux fois, 40 % à la commande et 60 % à la livraison, en trois fois au-delà de 20 000 DH. Le devis est gratuit et fixé avant de commencer.'],
    ['En combien de temps est-ce prêt ?', S.delay],
    ['Avez-vous un bureau à ' + name + ' ?', 'Non : Pixeldor n\'a ni bureau ni adresse au Maroc, et nous préférons le dire. Le projet se cadre en visio, puis se suit sur WhatsApp au ' + TEL + ' et par e-mail.' + C.visit],
    ['Dans quelles langues ?', 'Les textes sont rédigés ' + C.langs + '. Nous prévoyons les langues dès la maquette pour ne rien reprendre ensuite.'],
    S.faq,
    ['Le code m\'appartient-il ?', 'Oui. À la fin du projet, vous recevez le code et tous les accès, sans dépendance à notre agence.'],
  ];
  const ld = [
    { '@context': 'https://schema.org', '@type': 'Service', name: h1txt.replace(' : une page, une action', ''), serviceType: S.label, url,
      areaServed: { '@type': 'City', name, containedInPlace: { '@type': 'Country', name: 'Maroc' } },
      provider: { '@type': 'ProfessionalService', name: 'Pixeldor', url: SITE + '/', telephone: '+' + WA_NUM, image: SITE + '/og-cover.jpg' },
      offers: { '@type': 'Offer', priceSpecification: { '@type': 'PriceSpecification', minPrice: S.min, priceCurrency: 'MAD' } } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Agence web ' + name, item: SITE + C.hub },
      { '@type': 'ListItem', position: 3, name: S.short + ' à ' + name, item: url }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) },
  ].map((o) => '<script type="application/ld+json">\n' + JSON.stringify(o) + '\n</script>\n').join('');

  const others = ORDER_S.filter((x) => x !== s).map((x) => card('/' + file(x, c), SERVICES[x].short + ' à ' + name, pitch(x, name))).join('');
  const cities = ORDER_C.filter((x) => x !== c).map((x) => card('/' + file(s, x), S.label + ' à ' + CITIES[x].name, 'Les besoins des entreprises ' + CITIES[x].de + ', les mêmes prix.')).join('');
  const up = card(S.generic[0], S.generic[1], 'Ce qui est inclus, la méthode et les prix, sans ville.') +
    card(C.hub, 'Agence web à ' + name, 'Tous nos services et nos pages métiers à ' + name + '.') +
    card('/creation-site-web-maroc.html', 'Création de site web au Maroc', 'Prix, délais et méthode, ville par ville.');

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og-cover.jpg">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_MA">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${ld}<style>
${BASE_CSS}
</style>
</head>
<body class="pd-skin pd-city">
<!--pdn-->
<div class="pdn"><a class="pdn-cta" href="${msg}" target="_blank" rel="noopener">Démarrer un projet</a></div>
<!--/pdn-->

<div class="wrap">

  <nav class="pd-bc" aria-label="Fil d'Ariane"><a href="/">Accueil</a> <span aria-hidden="true">›</span> <a href="${C.hub}">Agence web ${name}</a> <span aria-hidden="true">›</span> <span aria-current="page">${S.short} à ${name}</span></nav>

  <section class="hero-lp">
    <div class="tag">Agence web · ${S.short} · ${name}</div>
    <h1>${S.h1(name)}</h1>
    <p class="lead">${S.lead(C)}</p>
    <div class="hero-btns">
      <a href="${msg}" class="btn-pink" target="_blank" rel="noopener">Réservez un appel gratuit →</a>
      <a href="/portfolio.html" class="btn-ghost">Voir nos réalisations</a>
    </div>
    <div class="hero-stats">
      <div><div class="stat-n">${S.stat[0]}<span>${S.stat[1]}</span></div><div class="stat-l">${S.stat[2]}</div></div>
      <div><div class="stat-n">24<span>h</span></div><div class="stat-l">Pour une première réponse</div></div>
      <div><div class="stat-n">40<span>/60</span></div><div class="stat-l">Paiement à la commande, puis à la livraison</div></div>
    </div>
  </section>

  <section style="border-top:1px solid rgba(11,11,15,0.042);padding-top:80px">
    <div class="sec-tag">Pour qui</div>
    <h2>${S.short} à ${name} :<br>pour quels besoins ?</h2>
    <p class="sec-lead">Chaque entreprise ${C.de} cherche ses clients à sa façon. Voici ce que nous construisons le plus souvent ici ; le cadrage part toujours de votre activité.</p>
    <ul class="offer-list" style="max-width:760px">
${CASES[c][s].map(([t, d]) => '      <li><span><strong>' + t + '.</strong> ' + d + '</span></li>').join('\n')}
    </ul>
  </section>

  <section style="border-top:1px solid rgba(11,11,15,0.042);padding-top:80px">
    <div class="sec-tag">Inclus</div>
    <h2>Ce que comprend notre offre</h2>
    <p class="sec-lead">${S.extra(name).replace(/<a href/g, '<a style="text-decoration:underline" href')}</p>
    <ul class="offer-list" style="max-width:760px">
${S.included.map((t) => '      <li><span>' + t + '</span></li>').join('\n')}
    </ul>
  </section>

  <section style="border-top:1px solid rgba(11,11,15,0.042);padding-top:80px">
    <div class="sec-tag">${name}</div>
    <h2>${S.short} à ${name} :<br>le contexte local</h2>
    <p class="sec-lead" style="margin-bottom:18px">${CTX[c]}</p>
    <p class="sec-lead" style="margin-bottom:0">Le projet se cadre en visio, puis se suit sur WhatsApp au ${TEL}. Vous validez les maquettes avant toute ligne de code, et vous payez en deux fois : 40 % à la commande, 60 % à la livraison, avec la garantie satisfait ou remboursé.</p>
  </section>

  <section style="border-top:1px solid rgba(11,11,15,0.042);padding-top:80px">
    <div class="sec-tag">Prix</div>
    <h2>Combien coûte ${S.what}<br>à ${name} ?</h2>
    <p class="sec-lead" style="margin-bottom:0">${S.price} Comparez avec les prix du marché dans notre guide sur le <a href="/blog/prix-site-web-maroc.html" style="text-decoration:underline">prix d'un site web au Maroc</a>.</p>
  </section>

  <section style="border-top:1px solid rgba(11,11,15,0.042);padding-top:80px">
    <div class="sec-tag">FAQ</div>
    <h2>Questions fréquentes</h2>
    <div class="faq" style="margin-top:32px">
${faq.map(([q, a]) => '      <details>\n        <summary>' + q + '</summary>\n        <p>' + a + '</p>\n      </details>').join('\n')}
    </div>
  </section>

  <div class="cta-band">
    <h2>Parlez-nous de votre projet à ${name}.</h2>
    <p>Un message WhatsApp au ${TEL} suffit pour démarrer, réponse sous 24 h. Vous pouvez aussi passer par notre <a href="/contact.html" style="text-decoration:underline">formulaire de contact</a>.</p>
    <div class="cta-btns">
      <a href="${msg}" class="btn-pink" target="_blank" rel="noopener">Réservez un appel gratuit →</a>
    </div>
  </div>

</div>

<section class="pd-rel" aria-labelledby="pd-sv1">
  <div class="pd-rel-in">
    <h2 id="pd-sv1">Nos autres services à ${name}</h2>
    <ul>
${others}    </ul>
  </div>
</section>
<section class="pd-rel" aria-labelledby="pd-sv2">
  <div class="pd-rel-in">
    <h2 id="pd-sv2">${S.label} dans d'autres villes du Maroc</h2>
    <ul>
${cities}    </ul>
  </div>
</section>
<section class="pd-rel" aria-labelledby="pd-sv3">
  <div class="pd-rel-in">
    <h2 id="pd-sv3">Pour aller plus loin</h2>
    <ul>
${up}    </ul>
  </div>
</section>
<!--pdf-->
<!--/pdf-->
</body>
</html>
`;
}

// Bloc de liens ajouté aux pages existantes (entre <!--pdsv--> et <!--/pdsv-->).
function svBlock(id, h2, items) {
  return '<!--pdsv-->\n<section class="pd-rel" aria-labelledby="' + id + '">\n  <div class="pd-rel-in">\n    <h2 id="' + id + '">' + h2 + '</h2>\n    <ul>\n' +
    items.map(([h, a, t]) => card(h, a, t)).join('') + '    </ul>\n  </div>\n</section>\n<!--/pdsv-->\n';
}
function putBlock(rel, block, before) {
  const f = path.join(ROOT, rel);
  let h = fs.readFileSync(f, 'utf8');
  h = h.replace(/<!--pdsv-->[\s\S]*?<!--\/pdsv-->\r?\n?/, '');
  if (!h.includes(before)) throw new Error('repère absent dans ' + rel + ' : ' + before);
  h = h.replace(before, block + before);
  fs.writeFileSync(f, h);
}

if (require.main === module) {
for (const c of ORDER_C) for (const s of ORDER_S) {
  fs.writeFileSync(path.join(ROOT, file(s, c)), page(s, c));
}
// Pages villes : les cinq services de la ville, juste avant « Pour aller plus loin ».
for (const c of ORDER_C) {
  const C = CITIES[c];
  putBlock(C.hub.slice(1), svBlock('pd-svc', 'Nos services à ' + C.name,
    ORDER_S.map((s) => ['/' + file(s, c), SERVICES[s].label + ' à ' + C.name, pitch(s, C.name)])), '<!--pdr-->');
}
// Pages services générales et guide Maroc : le service dans chaque ville.
const GENERIC = { 'creation-site-vitrine.html': ['site', 'landing'], 'creation-application-mobile.html': ['mobile'], 'creation-web-app.html': ['webapp', 'logiciel'], 'creation-crm-erp.html': ['logiciel'], 'creation-site-web-maroc.html': ['site'] };
for (const [rel, list] of Object.entries(GENERIC)) {
  const items = [];
  for (const s of list) for (const c of ORDER_C) items.push(['/' + file(s, c), SERVICES[s].label + ' à ' + CITIES[c].name, 'Les besoins des entreprises ' + CITIES[c].de + '.']);
  putBlock(rel, svBlock('pd-svc', list.length > 1 ? 'Au Maroc, ville par ville' : SERVICES[list[0]].label + ' au Maroc, ville par ville', items), '<!--pdr-->');
}
console.log('pages service + ville :', ORDER_C.length * ORDER_S.length, '| blocs ajoutés :', ORDER_C.length + Object.keys(GENERIC).length);
}
module.exports = { CITIES, SERVICES, ORDER_C, ORDER_S, file };
