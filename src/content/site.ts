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
  GrowerPromise,
  CottonStep,
  HeroCaption,
  HeroCounter,
  HeroScene,
  NavLink,
  OfficeContact,
  PartnerProfileOption,
  PictoItem,
  SiteMapPoint,
  SocialLink,
} from '../types/home';

const b = (fr: string, en: string): Bilingual => ({ fr, en });

/** Bouton de lecture à voix haute, commun à toutes les sections. */
export const AUDIO = {
  listen: b('Écouter', 'Listen'),
  stop: b('Arrêter', 'Stop'),
};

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
    '{producers} familles du Nord cultivent le coton avec nous. Nous en faisons de la fibre et du tissu, ici, en Côte d’Ivoire.',
    '{producers} families in the North grow cotton with us. We turn it into fibre and cloth, here in Côte d’Ivoire.'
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


/* ───────────────────────── 4. Ce que nous faisons ───────────────────────── */

/** Les produits en images : une photo, une icône, un mot, une phrase lue à voix haute. */
export const OFFERS = {
  title: b('Ce que nous faisons', 'What we make'),
  intro: b('Ce que COIC fait avec le coton.', 'What COIC makes from cotton.'),
  more: b('Espace professionnels', 'Business area'),
  items: [
    {
      icon: 'fibre',
      image: 'fiber',
      word: b('La fibre', 'Fibre'),
      say: b('La fibre de coton. Elle est vendue aux usines de fil, ici et dans le monde.', 'Cotton fibre. It is sold to spinning mills, here and around the world.'),
    },
    {
      icon: 'seed',
      image: 'agronomy',
      word: b('Les graines', 'Seeds'),
      say: b('Les graines. Elles servent à faire de l’huile, à nourrir les animaux, et à semer.', 'Seeds. They are used for oil, for animal feed, and for sowing.'),
    },
    {
      icon: 'help',
      image: 'hero',
      word: b('L’aide aux paysans', 'Help for farmers'),
      say: b('L’aide aux paysans. Des semences, de l’engrais et des conseils dans les champs.', 'Help for farmers. Seeds, fertiliser and advice in the fields.'),
    },
    {
      icon: 'cloth',
      image: 'uniwax',
      word: b('Le pagne', 'Wax cloth'),
      say: b('Le pagne. Notre coton devient du tissu wax, fabriqué à Abidjan.', 'Wax cloth. Our cotton becomes wax print fabric, made in Abidjan.'),
    },
  ] satisfies PictoItem[],
};

/* ───────────────────────── 5. Pour les paysans ───────────────────────── */

/** Trois promesses concrètes aux producteurs, en gros chiffres et pictogrammes. */
export const GROWERS = {
  title: b('Paysan, COIC est avec vous', 'Farmers, COIC stands with you'),
  intro: b('Paysan, voici ce que COIC fait pour vous.', 'Farmers, here is what COIC does for you.'),
  promises: [
    {
      icon: 'seed',
      big: b('Semences', 'Seeds'),
      word: b('Graines et engrais avancés avant la saison', 'Seeds and fertiliser advanced before the season'),
      say: b('Un. COIC vous avance de bonnes graines et l’engrais avant la saison.', 'One. COIC advances you good seeds and fertiliser before the season.'),
    },
    {
      icon: 'advisor',
      big: b('165', '165'),
      word: b('Conseillers dans les champs', 'Advisors in the fields'),
      say: b('Deux. Cent soixante-cinq conseillers viennent vous aider dans vos champs.', 'Two. One hundred and sixty-five advisors come to help you in your fields.'),
    },
    {
      icon: 'money',
      big: b('Achat', 'Purchase'),
      word: b('Votre coton est acheté', 'Your cotton is bought'),
      say: b('Trois. Toute votre récolte de coton est achetée.', 'Three. Your whole cotton harvest is bought.'),
    },
  ] satisfies GrowerPromise[],
  call: b('Appeler COIC', 'Call COIC'),
  /** Numéro affiché pour les producteurs (siège de Korhogo). */
  phone: '+225 27 36 86 00 00',
};

/* ───────────────────────── 9. Actualités & agenda ───────────────────────── */

export const NEWS_SECTION = {
  title: b('Les nouvelles', 'News'),
  viewAll: b('Toutes les nouvelles', 'All news'),
  categories: {
    institutional: b('Institutionnel', 'Corporate'),
    industrial: b('Industriel', 'Industrial'),
    rse: b('Impact RSE', 'ESG impact'),
    press: b('Presse & export', 'Press & export'),
  },
};

/* ───────────────────────── 10. Devenir partenaire ───────────────────────── */

export const PARTNER = {
  title: b('Parlez-nous', 'Talk to us'),
  say: b(
    'Pour parler à COIC, appuyez sur le bouton vert : vous appelez directement. Les entreprises peuvent aussi écrire un message.',
    'To talk to COIC, press the green button: you call us directly. Businesses can also write a message.'
  ),
  call: b('Appeler', 'Call'),
  write: b('Écrire un message', 'Write a message'),
  writeHint: b('Entreprises, fournisseurs, candidats, presse', 'Businesses, suppliers, job seekers, press'),
  closeForm: b('Fermer', 'Close'),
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
  buyerSubjects: [b('Fibre de coton égrenée', 'Ginned cotton lint'), b('Certificats de classement HVI', 'HVI classing certificates'), b('Graine de coton', 'Cottonseed')],
  growerSubjects: [b('Adhésion d’une coopérative', 'Cooperative membership'), b('Semences & intrants', 'Seed & inputs'), b('Encadrement agronomique', 'Agronomic support')],
  pressSubjects: [b('Demande presse', 'Press enquiry'), b('Partenariat institutionnel', 'Institutional partnership'), b('Documents officiels', 'Official documents')],
};

/* ───────────────────────── 11. Contact & accès ───────────────────────── */

export const CONTACT = {
  title: b('Venez nous voir.', 'Come and see us.'),
  say: b(
    'Nos bureaux sont à Korhogo et à Abidjan. Nos usines sont dans le Nord, à Korhogo, M’Bengué, Kong et Dikodougou.',
    'Our offices are in Korhogo and Abidjan. Our plants are in the North: Korhogo, M’Bengué, Kong and Dikodougou.'
  ),
  offices: [
    { city: 'Korhogo', label: b('Siège industriel — Korhogo', 'Industrial HQ — Korhogo'), address: b('Zone Industrielle, BP 421 Korhogo, Région du Poro', 'Industrial Zone, PO Box 421 Korhogo, Poro Region'), phone: '+225 27 36 86 00 00' },
    { city: 'Abidjan', label: b('Direction générale — Abidjan', 'Head office — Abidjan'), address: b('Plateau, Avenue Franchet d’Esperey, 01 BP 3180 Abidjan 01', 'Plateau, Avenue Franchet d’Esperey, 01 PO Box 3180 Abidjan 01'), phone: '+225 27 20 21 00 00' },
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
