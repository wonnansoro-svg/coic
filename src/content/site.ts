/**
 * Contenu éditorial du site immersif COIC SA.
 * Aucun texte n'est codé en dur dans les composants : tout passe par ce fichier
 * (et par le CMS pour les indicateurs, actualités, appels d'offres et offres d'emploi).
 *
 * Les chiffres de campagne sont injectés via les jetons {producers}, {plants}, {tons}…
 * à partir de store.metrics (éditable dans le back-office).
 *
 * ⚠ À VALIDER par la Direction de la Communication avant mise en ligne :
 *   - EXPORT_MARKETS (destinations et délais de transit indicatifs)
 *   - TESTIMONIALS (exemples : sample: true → remplacer par de vrais témoignages)
 *   - CONTACT.hours (horaires d'accueil)
 */
import type {
  Bilingual,
  DaySlide,
  CottonStep,
  HeroCaption,
  HeroCounter,
  HeroScene,
  NavLink,
  Offer,
  OfferCard,
  OfferCategory,
  OfferClient,
  OfferMarket,
  OfficeContact,
  PartnerProfileOption,
  ResearchProject,
  SiteMapPoint,
  SocialLink,
  Testimonial,
} from '../types/home';

const b = (fr: string, en: string): Bilingual => ({ fr, en });

/* ───────────────────────── Identité ───────────────────────── */

export const BRAND = {
  name: 'COIC SA',
  fullName: b('Compagnie Ivoirienne de Coton', 'Compagnie Ivoirienne de Coton'),
  foundedYear: 2015,
  city: b('Korhogo · Abidjan', 'Korhogo · Abidjan'),
  motto: b('De la graine au textile.', 'From seed to textile.'),
  baseline: b('Korhogo · Depuis 2015', 'Korhogo · Since 2015'),
};

/* ───────────────────────── En-tête & pied de page ───────────────────────── */

export const HEADER = {
  exploreLabel: b('Explorer', 'Explore'),
  locatedLabel: b('Située à', 'Based in'),
  contactLabel: b('Contact', 'Contact'),
  phone: '+225 27 36 86 00 00',
  cta: b('Devenir partenaire', 'Become a partner'),
  menu: b('Menu', 'Menu'),
  close: b('Fermer', 'Close'),
  skip: b('Aller au contenu', 'Skip to content'),
  explore: [
    { label: b('Groupe', 'Group'), page: 'group' },
    { label: b('Chaîne de valeur', 'Value chain'), page: 'valueChain' },
    { label: b('Pôle textile', 'Textile'), page: 'textile' },
    { label: b('Impact RSE', 'ESG impact'), page: 'rse' },
    { label: b('Export', 'Export'), page: 'pro' },
  ] satisfies NavLink[],
  secondary: [
    { label: b('Espace pro', 'Pro portal'), page: 'pro' },
    { label: b('Actualités', 'News'), page: 'news' },
    { label: b('Contact', 'Contact'), page: 'contact' },
    { label: b('Back-office', 'Back-office'), page: 'cms' },
  ] satisfies NavLink[],
};

export const PRELOADER = {
  label: b('Chargement de la campagne', 'Loading the season'),
  skip: b('Passer l’intro', 'Skip intro'),
  tagline: 'COMPAGNIE IVOIRIENNE DE COTON',
};

export const FOOTER = {
  phrase: b('La campagne commence ici.', 'The season starts here.'),
  columns: [
    {
      title: b('Le groupe', 'The group'),
      links: [
        { label: b('Gouvernance & histoire', 'Governance & history'), page: 'group' },
        { label: b('Chaîne de valeur', 'Value chain'), page: 'valueChain' },
        { label: b('Pôle textile Uniwax', 'Uniwax textile'), page: 'textile' },
      ] satisfies NavLink[],
    },
    {
      title: b('Engagements', 'Commitments'),
      links: [
        { label: b('Impact RSE', 'ESG impact'), page: 'rse' },
        { label: b('Actualités', 'News'), page: 'news' },
        { label: b('Documents officiels', 'Official documents'), page: 'news' },
      ] satisfies NavLink[],
    },
    {
      title: b('Partenaires', 'Partners'),
      links: [
        { label: b('Export B2B', 'B2B export'), page: 'pro' },
        { label: b('Appels d’offres', 'Tenders'), page: 'pro' },
        { label: b('Carrières', 'Careers'), page: 'pro' },
        { label: b('Contact', 'Contact'), page: 'contact' },
      ] satisfies NavLink[],
    },
  ],
  legal: b('Mentions légales', 'Legal notice'),
  copyright: b('© {year} COIC SA — Compagnie Ivoirienne de Coton. Tous droits réservés.', '© {year} COIC SA — Compagnie Ivoirienne de Coton. All rights reserved.'),
  /** Renseigner les URL officielles des réseaux sociaux : rien ne s'affiche tant que la liste est vide. */
  socials: [] as SocialLink[],
};

/* ───────────────────────── 1. Hero : plan-séquence ───────────────────────── */

export const HERO = {
  srTitle: b(
    'COIC SA — Compagnie Ivoirienne de Coton, de la graine au textile',
    'COIC SA — Compagnie Ivoirienne de Coton, from seed to textile'
  ),
  titleLeft: 'COIC',
  titleRight: 'SA',
  scrollHint: b('Faites défiler', 'Scroll'),
  scenes: [
    { image: 'hero', start: 0, end: 0.24, focusX: 0.5, focusY: 0.55 },
    { image: 'agronomy', start: 0.2, end: 0.42, focusX: 0.45, focusY: 0.5 },
    { image: 'ginning', start: 0.38, end: 0.62, focusX: 0.55, focusY: 0.5 },
    { image: 'fiber', start: 0.58, end: 0.8, focusX: 0.5, focusY: 0.45 },
    { image: 'uniwax', start: 0.76, end: 1, focusX: 0.5, focusY: 0.5 },
  ] satisfies HeroScene[],
  captions: [
    {
      start: 0.1,
      end: 0.22,
      style: 'impact',
      align: 'left',
      lines: [b('Ici, on ne cultive pas', 'Here, we don’t just'), b('que du coton.', 'grow cotton.')],
    },
    {
      start: 0.24,
      end: 0.36,
      style: 'elegant',
      align: 'right',
      lines: [b('des champs du poro,', 'from the fields of poro,'), b('chaque producteur est accompagné.', 'every grower is supported.')],
    },
    {
      start: 0.42,
      end: 0.54,
      style: 'impact',
      align: 'left',
      lines: [b('{plants} usines.', '{plants} gins.'), b('Une seule exigence.', 'One standard.')],
    },
    {
      start: 0.6,
      end: 0.72,
      style: 'elegant',
      align: 'right',
      lines: [b('au laboratoire,', 'in the lab,'), b('chaque balle est classée.', 'every bale is graded.')],
    },
    {
      start: 0.78,
      end: 0.92,
      style: 'impact',
      align: 'left',
      lines: [b('De la graine', 'From seed'), b('au textile.', 'to textile.')],
    },
  ] satisfies HeroCaption[],
  counters: [
    { token: 'producers', label: b('producteurs partenaires', 'partner growers') },
    { token: 'plants', label: b('usines d’égrenage', 'ginning plants') },
    { token: 'tons', label: b('t de coton-graine', 't seed cotton') },
  ] satisfies HeroCounter[],
};

/* ───────────────────────── 2. Manifeste ───────────────────────── */

export const MANIFESTO = {
  kicker: b('Notre mission', 'Our mission'),
  text: b(
    'Nous transformons le travail de {producers} familles productrices du Nord ivoirien en une fibre reconnue dans le monde, et en tissus fabriqués à Abidjan. Accompagner, égrener, classer, tisser : chaque étape reste ici, au service des femmes et des hommes de la filière.',
    'We turn the work of {producers} farming families in northern Côte d’Ivoire into a fibre recognised worldwide, and into fabrics made in Abidjan. Support, gin, grade, weave: every step stays here, serving the women and men of the cotton chain.'
  ),
  signatureName: 'M. Koffi N’Guessan',
  signatureRole: b('Président du Conseil d’Administration', 'Chairman of the Board'),
  signatureLink: b('Lire le mot du Président', 'Read the Chairman’s message'),
};

/* ───────────────────────── 3. Le chemin du coton (public non lettré) ───────────────────────── */

/**
 * Section pensée pour un public qui lit peu : une photo, une icône, un ou deux mots
 * par étape, et une phrase courte lue à voix haute (bouton « Écouter »).
 */
export const COTTON_PATH = {
  title: b('Le chemin du coton', 'The cotton journey'),
  listenAll: b('Écouter', 'Listen'),
  stop: b('Arrêter', 'Stop'),
  intro: b(
    'Le chemin du coton, en cinq étapes.',
    'The cotton journey, in five steps.'
  ),
  steps: [
    {
      icon: 'field',
      image: 'agronomy',
      word: b('Le champ', 'The field'),
      say: b('Un. Le paysan cultive le coton dans son champ. COIC l’aide avec les semences et les conseils.', 'One. The farmer grows cotton in the field. COIC helps with seeds and advice.'),
    },
    {
      icon: 'truck',
      image: 'hero',
      word: b('La récolte', 'The harvest'),
      say: b('Deux. Le coton récolté est pesé et payé, puis transporté à l’usine.', 'Two. The harvested cotton is weighed, paid for, and carried to the plant.'),
    },
    {
      icon: 'factory',
      image: 'ginning',
      word: b('L’usine', 'The plant'),
      say: b('Trois. À l’usine, les machines séparent la fibre et la graine.', 'Three. At the plant, machines separate the fibre from the seed.'),
    },
    {
      icon: 'bale',
      image: 'fiber',
      word: b('La balle', 'The bale'),
      say: b('Quatre. La fibre est pressée en grosses balles et contrôlée.', 'Four. The fibre is pressed into big bales and checked.'),
    },
    {
      icon: 'cloth',
      image: 'uniwax',
      word: b('Le tissu', 'The cloth'),
      say: b('Cinq. Le coton devient du tissu, ici et partout dans le monde.', 'Five. The cotton becomes cloth, here and all over the world.'),
    },
  ] satisfies CottonStep[],
};


/* ───────────────────────── 6. Produits & services ───────────────────────── */

export const OFFERS = {
  title: b('Trouvez votre filière.', 'Find your line.'),
  intro: b(
    'Fibre, graine, services aux producteurs et textile : ce que COIC SA produit et propose, pour qui, et sur quel marché.',
    'Lint, seed, grower services and textiles: what COIC SA produces and offers, for whom, and in which market.'
  ),
  filterAll: b('Tout', 'All'),
  filterGroups: {
    category: b('Catégorie', 'Category'),
    market: b('Marché', 'Market'),
    client: b('Pour qui', 'For whom'),
  },
  categories: {
    fibre: b('Fibre', 'Lint'),
    graine: b('Graine', 'Seed'),
    services: b('Services producteurs', 'Grower services'),
    textile: b('Textile', 'Textile'),
  } satisfies Record<OfferCategory, Bilingual>,
  markets: {
    export: b('Export', 'Export'),
    local: b('Marché local', 'Local market'),
  } satisfies Record<OfferMarket, Bilingual>,
  clients: {
    mills: b('Filatures & négociants', 'Mills & merchants'),
    industry: b('Industriels locaux', 'Local industry'),
    growers: b('Producteurs', 'Growers'),
    retail: b('Distributeurs', 'Distributors'),
  } satisfies Record<OfferClient, Bilingual>,
  empty: b('Aucune offre ne correspond à ces filtres.', 'No offer matches these filters.'),
  items: [
    { id: 'lint-export', title: b('Fibre de coton égrenée', 'Ginned cotton lint'), category: 'fibre', market: 'export', client: 'mills', spec: b('Balles de 227 kg · classement HVI', '227 kg bales · HVI graded'), outlet: b('Filatures d’Asie et d’Europe', 'Spinning mills in Asia and Europe'), page: 'pro' },
    { id: 'lint-local', title: b('Fibre pour la transformation locale', 'Lint for local processing'), category: 'fibre', market: 'local', client: 'industry', spec: b('Approvisionnement sécurisé', 'Secured supply'), outlet: b('Industrie textile ivoirienne', 'Ivorian textile industry'), page: 'textile' },
    { id: 'hvi', title: b('Certificats de classement HVI', 'HVI classing certificates'), category: 'fibre', market: 'export', client: 'mills', spec: b('Micronaire 3,8 – 4,4', 'Micronaire 3.8 – 4.4'), outlet: b('Négociants internationaux', 'International merchants'), page: 'valueChain' },
    { id: 'seed', title: b('Graine de coton', 'Cottonseed'), category: 'graine', market: 'local', client: 'industry', spec: b('Co-produit de l’égrenage', 'Ginning co-product'), outlet: b('Huileries & alimentation animale', 'Oil mills & animal feed'), page: 'valueChain' },
    { id: 'certified-seed', title: b('Semences délintées certifiées', 'Certified delinted seed'), category: 'services', market: 'local', client: 'growers', spec: b('Traitées, prêtes à semer', 'Treated, ready to sow'), outlet: b('Coopératives partenaires', 'Partner cooperatives'), page: 'rse' },
    { id: 'inputs', title: b('Préfinancement d’intrants', 'Input pre-financing'), category: 'services', market: 'local', client: 'growers', spec: b('Sans majoration', 'No markup'), outlet: b('Producteurs du Poro, Tchologo, Bagoué', 'Growers in Poro, Tchologo, Bagoué'), page: 'rse' },
    { id: 'advice', title: b('Encadrement agronomique', 'Agronomic support'), category: 'services', market: 'local', client: 'growers', spec: b('165 conseillers de terrain', '165 field advisors'), outlet: b('Itinéraires techniques durables', 'Sustainable practices'), page: 'rse' },
    { id: 'wax', title: b('Tissus wax Uniwax', 'Uniwax wax prints'), category: 'textile', market: 'local', client: 'retail', spec: b('Coton ivoirien tracé', 'Traced Ivorian cotton'), outlet: b('Distributeurs CEDEAO', 'ECOWAS distributors'), page: 'textile' },
  ] satisfies Offer[],
  cards: [
    {
      id: 'card-lint',
      tag: b('Export', 'Export'),
      title: b('Fibre', 'Lint'),
      spec: b('Balles de 227 kg · HVI', '227 kg bales · HVI'),
      points: [b('Longueur 1-1/8" à 1-5/32"', 'Staple 1-1/8" to 1-5/32"'), b('Traçabilité usine par usine', 'Plant-by-plant traceability'), b('Embarquement Abidjan / San-Pédro', 'Shipped from Abidjan / San-Pédro')],
      code: 'COIC-FIB-227',
      cta: b('Demander une cotation', 'Request a quote'),
    },
    {
      id: 'card-seed',
      tag: b('Marché local', 'Local market'),
      title: b('Graine', 'Seed'),
      spec: b('Co-produit de l’égrenage', 'Ginning co-product'),
      points: [b('Huileries & tourteaux', 'Oil mills & cake'), b('Livraison depuis les 4 usines', 'Delivered from all 4 gins'), b('Contrats de campagne', 'Seasonal contracts')],
      code: 'COIC-GRN-001',
      cta: b('Nous contacter', 'Contact us'),
    },
    {
      id: 'card-growers',
      tag: b('Producteurs', 'Growers'),
      title: b('Réseau', 'Network'),
      spec: b('Intrants · conseil · achat', 'Inputs · advice · purchase'),
      points: [b('Semences certifiées', 'Certified seed'), b('Préfinancement sans majoration', 'Zero-markup pre-financing'), b('Achat garanti de la récolte', 'Guaranteed crop purchase')],
      code: 'COIC-PRD-NORD',
      cta: b('Rejoindre le réseau', 'Join the network'),
    },
  ] satisfies OfferCard[],
};

/* ───────────────────────── 7. Agronomie & qualité ───────────────────────── */

export const RESEARCH = {
  kicker: b('Agronomie, qualité & innovation', 'Agronomy, quality & innovation'),
  title: b('La science qui répond à nos champs.', 'Science that answers our fields.'),
  leadLabel: b('Pilotage', 'Led by'),
  projects: [
    {
      id: 'hvi-lab',
      image: 'fiber',
      domain: b('Qualité fibre', 'Lint quality'),
      title: b('Laboratoire central de classement HVI', 'Central HVI classing laboratory'),
      lead: b('Direction Commerciale & Export', 'Commercial & Export Directorate'),
      stat: b('91 %', '91%'),
      statLabel: b('de la production en grades supérieurs', 'of output in premium grades'),
    },
    {
      id: 'agroeco',
      image: 'agronomy',
      domain: b('Agro-écologie', 'Agro-ecology'),
      title: b('Programme Agro-Écologie 2026', '2026 Agro-Ecology Programme'),
      lead: b('Direction Agronomique & Développement Durable', 'Agronomy & Sustainability Directorate'),
      stat: b('45 000 ha', '45,000 ha'),
      statLabel: b('sous itinéraire technique durable', 'under sustainable practices'),
    },
    {
      id: 'ipm',
      image: 'hero',
      domain: b('Protection des cultures', 'Crop protection'),
      title: b('Lutte biologique intégrée contre les jassides', 'Integrated pest management against jassids'),
      lead: b('165 conseillers agricoles', '165 field advisors'),
      stat: b('{producers}', '{producers}'),
      statLabel: b('producteurs formés', 'growers trained'),
    },
    {
      id: 'ginning-tech',
      image: 'ginning',
      domain: b('Procédés industriels', 'Industrial processes'),
      title: b('Modernisation des lignes d’égrenage', 'Ginning line upgrade'),
      lead: b('Direction Industrielle', 'Industrial Directorate'),
      stat: b('{outturn}', '{outturn}'),
      statLabel: b('de rendement moyen à l’égrenage', 'average ginning outturn'),
    },
  ] satisfies ResearchProject[],
  partnersLabel: b('Ils travaillent avec la filière', 'Working with the cotton chain'),
  partners: ['Intercoton', 'APROCOT-CI', 'Uniwax', 'Port Autonome d’Abidjan', 'Port de San-Pédro', 'Coopératives du Poro', 'Coopératives du Tchologo', 'Coopératives de la Bagoué'],
};

/* ───────────────────────── 8. Une journée de campagne ───────────────────────── */

export const DAY = {
  title: b('Une journée de campagne.', 'A day in the season.'),
  intro: b('Du champ au tissu, en quelques heures de route.', 'From field to fabric, a few hours’ drive apart.'),
  slides: [
    { time: '05 h 30', image: 'hero', title: b('Cueillette', 'Picking'), caption: b('Les capsules s’ouvrent : la récolte se fait à la main, à la fraîche.', 'Bolls open: picking is done by hand, in the cool of dawn.') },
    { time: '08 h 00', image: 'agronomy', title: b('Conseil au champ', 'Field advice'), caption: b('Le conseiller agricole passe dans les parcelles de la coopérative.', 'The field advisor walks the cooperative’s plots.') },
    { time: '11 h 00', image: 'ginning', title: b('Arrivée à l’usine', 'Arrival at the gin'), caption: b('Les camions déchargent le coton-graine sur l’aire de réception.', 'Trucks unload seed cotton at the intake yard.') },
    { time: '14 h 00', image: 'fiber', title: b('Classement', 'Classing'), caption: b('Au laboratoire, les échantillons passent sur la chaîne HVI.', 'In the lab, samples run through the HVI line.') },
    { time: '18 h 00', image: 'ginning', title: b('Pressage', 'Pressing'), caption: b('Les balles de 227 kg sortent de la presse, prêtes pour la route.', '227 kg bales leave the press, ready for the road.') },
    { time: 'J + 1', image: 'uniwax', title: b('À Abidjan', 'In Abidjan'), caption: b('La fibre ivoirienne devient wax sur les lignes d’Uniwax.', 'Ivorian lint becomes wax print on Uniwax lines.') },
  ] satisfies DaySlide[],
  testimonialsTitle: b('Ils font la filière', 'The people behind it'),
  sampleBadge: b('Exemple — à remplacer', 'Sample — to replace'),
  testimonials: [
    {
      id: 't1',
      quote: b('Avec les semences certifiées et le conseil au champ, ma parcelle produit plus, et je sais que ma récolte sera achetée.', 'With certified seed and field advice, my plot yields more, and I know my crop will be bought.'),
      author: b('Productrice', 'Grower'),
      role: b('Coopérative du Poro', 'Poro cooperative'),
      sample: true,
    },
    {
      id: 't2',
      quote: b('Mon rôle, c’est d’être dans les champs avec les producteurs, du semis à la récolte.', 'My job is to be in the fields with growers, from sowing to harvest.'),
      author: b('Conseiller agricole', 'Field advisor'),
      role: b('Zone de Dikodougou', 'Dikodougou area'),
      sample: true,
    },
    {
      id: 't3',
      quote: b('La régularité du classement HVI nous permet de planifier nos achats sur toute l’année.', 'Consistent HVI grading lets us plan purchases all year round.'),
      author: b('Acheteur', 'Buyer'),
      role: b('Filature partenaire', 'Partner spinning mill'),
      sample: true,
    },
  ] satisfies Testimonial[],
};

/* ───────────────────────── 9. Actualités & agenda ───────────────────────── */

export const NEWS_SECTION = {
  kicker: b('Actualités', 'News'),
  title: b('La filière en mouvement.', 'The cotton chain in motion.'),
  viewAll: b('Toutes les actualités', 'All news'),
  read: b('Lire', 'Read'),
  agendaTitle: b('Prochaines échéances', 'Upcoming deadlines'),
  agendaEmpty: b('Aucune échéance à venir.', 'No upcoming deadline.'),
  addToCalendar: b('Ajouter à mon agenda', 'Add to calendar'),
  tenderPrefix: b('Clôture appel d’offres', 'Tender closes'),
  jobPrefix: b('Clôture recrutement', 'Hiring closes'),
  categories: {
    institutional: b('Institutionnel', 'Corporate'),
    industrial: b('Industriel', 'Industrial'),
    rse: b('Impact RSE', 'ESG impact'),
    press: b('Presse & export', 'Press & export'),
  },
};

/* ───────────────────────── 10. Devenir partenaire ───────────────────────── */

export const PARTNER = {
  bigWord: b('Partenaire', 'Partner'),
  subtitle: b('Dix minutes pour nous écrire. Une réponse de la bonne direction.', 'Ten minutes to reach us. An answer from the right team.'),
  boardTitle: b('Tableau des opportunités', 'Opportunities board'),
  boardCols: {
    reference: b('Référence', 'Reference'),
    subject: b('Objet', 'Subject'),
    opens: b('Publication', 'Published'),
    closes: b('Date limite', 'Deadline'),
    status: b('Statut', 'Status'),
  },
  status: {
    open: b('Ouvert', 'Open'),
    soon: b('Bientôt', 'Soon'),
    closed: b('Clos', 'Closed'),
  },
  form: {
    stepsLabel: b('Étapes du formulaire', 'Form steps'),
    steps: [b('Profil', 'Profile'), b('Objet', 'Subject'), b('Coordonnées', 'Details'), b('Pièces', 'Files'), b('Récapitulatif', 'Summary')],
    profileQuestion: b('Vous êtes…', 'You are…'),
    subjectQuestion: b('Votre demande concerne…', 'Your request is about…'),
    subjectFree: b('Autre demande', 'Other request'),
    name: b('Nom complet', 'Full name'),
    email: b('Adresse e-mail', 'Email address'),
    organization: b('Organisation', 'Organisation'),
    phone: b('Téléphone', 'Phone'),
    country: b('Pays', 'Country'),
    message: b('Message', 'Message'),
    filesLabel: b('Pièces jointes (PDF ou JPG, 5 Mo max., 3 fichiers)', 'Attachments (PDF or JPG, 5 MB max, 3 files)'),
    filesHint: b('Ex. : CV, présentation de la société, attestations, fiche technique.', 'E.g. CV, company profile, certificates, spec sheet.'),
    filesNote: b('Les noms des fichiers sont transmis avec la demande ; la direction concernée vous demandera les originaux.', 'File names are sent with the request; the relevant team will ask you for the originals.'),
    back: b('Retour', 'Back'),
    next: b('Continuer', 'Continue'),
    submit: b('Envoyer ma demande', 'Send my request'),
    sending: b('Envoi…', 'Sending…'),
    draftSaved: b('Brouillon enregistré sur cet appareil', 'Draft saved on this device'),
    successTitle: b('Demande reçue.', 'Request received.'),
    successBody: b('Votre numéro de dossier :', 'Your file number:'),
    successRouted: b('Transmise à', 'Routed to'),
    restart: b('Nouvelle demande', 'New request'),
    error: b('L’envoi a échoué. Vérifiez votre connexion et réessayez.', 'Sending failed. Check your connection and try again.'),
    errors: {
      required: b('Champ obligatoire', 'Required field'),
      email: b('Adresse e-mail invalide', 'Invalid email address'),
      fileType: b('Formats acceptés : PDF, JPG', 'Accepted formats: PDF, JPG'),
      fileSize: b('5 Mo maximum par fichier', '5 MB max per file'),
      fileCount: b('3 fichiers maximum', '3 files max'),
    },
  },
  profiles: [
    { id: 'export', label: b('Acheteur de fibre', 'Lint buyer'), hint: b('Filature, négociant', 'Mill, merchant') },
    { id: 'supplier', label: b('Fournisseur', 'Supplier'), hint: b('Appels d’offres, prestations', 'Tenders, services') },
    { id: 'grower', label: b('Producteur / coopérative', 'Grower / cooperative'), hint: b('Rejoindre le réseau', 'Join the network') },
    { id: 'candidate', label: b('Candidat', 'Job seeker'), hint: b('Offres d’emploi', 'Job offers') },
    { id: 'press', label: b('Presse & institutions', 'Press & institutions'), hint: b('Information, partenariat', 'Information, partnership') },
  ] satisfies PartnerProfileOption[],
  growerSubjects: [b('Adhésion d’une coopérative', 'Cooperative membership'), b('Semences & intrants', 'Seed & inputs'), b('Encadrement agronomique', 'Agronomic support')],
  pressSubjects: [b('Demande presse', 'Press enquiry'), b('Partenariat institutionnel', 'Institutional partnership'), b('Documents officiels', 'Official documents')],
};

/* ───────────────────────── 11. Contact & accès ───────────────────────── */

export const CONTACT = {
  title: b('Venez nous voir.', 'Come and see us.'),
  offices: [
    { label: b('Siège industriel — Korhogo', 'Industrial HQ — Korhogo'), address: b('Zone Industrielle, BP 421 Korhogo, Région du Poro', 'Industrial Zone, PO Box 421 Korhogo, Poro Region'), phone: '+225 27 36 86 00 00' },
    { label: b('Direction générale — Abidjan', 'Head office — Abidjan'), address: b('Plateau, Avenue Franchet d’Esperey, 01 BP 3180 Abidjan 01', 'Plateau, Avenue Franchet d’Esperey, 01 PO Box 3180 Abidjan 01'), phone: '+225 27 20 21 00 00' },
  ] satisfies OfficeContact[],
  emails: [
    { label: b('Export B2B', 'B2B export'), value: 'export@coic-sa.ci' },
    { label: b('Achats', 'Procurement'), value: 'achats@coic-sa.ci' },
    { label: b('Ressources humaines', 'Human resources'), value: 'rh@coic-sa.ci' },
    { label: b('Direction & presse', 'Executive & press'), value: 'info@coic-sa.ci' },
  ],
  hoursLabel: b('Accueil', 'Opening hours'),
  /** ⚠ À valider. */
  hours: b('Lundi – vendredi · 7 h 30 – 17 h 30', 'Monday – Friday · 7:30 am – 5:30 pm'),
  /** Numéro WhatsApp (format international, sans espaces). Vide = non affiché. */
  whatsapp: '',
  whatsappLabel: b('Écrire sur WhatsApp', 'Message on WhatsApp'),
  cta: b('Prendre rendez-vous', 'Book a meeting'),
  mapLabel: b('Carte des implantations COIC SA', 'Map of COIC SA sites'),
  mapPoints: [
    { id: 'mbengue', name: 'M’Bengué', x: 185, y: 52, role: b('Usine d’égrenage', 'Ginning plant') },
    { id: 'korhogo', name: 'Korhogo', x: 158, y: 88, role: b('Siège industriel · usine n° 1', 'Industrial HQ · plant #1') },
    { id: 'kong', name: 'Kong', x: 245, y: 78, role: b('Usine d’égrenage', 'Ginning plant') },
    { id: 'dikodougou', name: 'Dikodougou', x: 142, y: 126, role: b('Usine d’égrenage', 'Ginning plant') },
    { id: 'abidjan', name: 'Abidjan', x: 212, y: 332, role: b('Direction générale · Uniwax · port', 'Head office · Uniwax · port') },
    { id: 'sanpedro', name: 'San-Pédro', x: 92, y: 356, role: b('Port d’export', 'Export port') },
  ] satisfies SiteMapPoint[],
};
