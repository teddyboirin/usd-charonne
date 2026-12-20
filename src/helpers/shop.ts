/** Date butoir : commandes acceptées jusqu'au 1er janvier 2027 inclus (heure de Paris). */
export const DATE_LIMITE = new Date('2027-01-01T23:59:59+01:00');
export const DATE_LIMITE_TEXTE = '1er janvier 2027 inclus';
export const commandesOuvertes = (maintenant = new Date()) => maintenant <= DATE_LIMITE;

export const TAILLES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'] as const;
export type Taille = (typeof TAILLES)[number];

/** Coloris disponibles (miroir de back/src/api/commande/controllers/commande.js). */
export const COULEURS = {
  noir: { label: 'Noir', hex: '#141414' },
  gris: { label: 'Gris chiné', hex: '#c8c8c8' },
  marine: { label: 'Marine', hex: '#1f2b4d' },
} as const;
export type Couleur = keyof typeof COULEURS;
export const LISTE_COULEURS = Object.keys(COULEURS) as Couleur[];
export const libelleCouleur = (c?: string | null) => (c && COULEURS[c as Couleur]?.label) || c || '';

export const IBAN = 'FR76 2823 3000 0116 8201 1149 546';
export const BIC = 'REVOFRP2';
export const TITULAIRE = 'Teddy Boirin';

export type Produit = {
  id: number;
  nom: string;
  prix: number;
  /** Photo principale (celle du panier). */
  photo: string | null;
  /** Toutes les photos du produit, la principale en premier. */
  photos: string[];
  /** Objectifs collectifs auxquels ce produit contribue (un pack en a deux). */
  objectifs: Objectif[];
  /** Coloris au choix (vide = un seul coloris, pas de choix). */
  couleurs: Couleur[];
  /** Photos propres à chaque coloris. */
  photosParCouleur: Partial<Record<Couleur, string[]>>;
};

/** Minimum de pièces à atteindre, tous clients confondus, avant de lancer la production. */
export type Objectif = { id: number; nom: string; minimum: number; quantite: number };

/** Le produit reste en précommande si l'un de ses objectifs n'est pas atteint,
 *  en comptant ce qui est dans le panier (pieces = quantités du panier par objectif). */
export const enPrecommande = (p: Pick<Produit, 'objectifs'>, pieces: Record<number, number> = {}) =>
  p.objectifs.some((o) => o.quantite + (pieces[o.id] || 0) < o.minimum);

export type LignePanier = {
  key: string;
  produitId: number;
  nom: string;
  prix: number;
  photo: string | null;
  taille: Taille;
  couleur?: Couleur;
  quantite: number;
};

export type CommandeConfirmee = {
  reference: string;
  statut: 'precommande' | 'en_attente_paiement';
  total: number;
  nom: string;
  prenom: string;
  articles: {
    nom: string;
    taille: string;
    couleur?: string;
    quantite: number;
    prixUnitaire: number;
    sousTotal: number;
  }[];
};

export const STATUTS = {
  precommande: { label: 'Précommande', color: 'bg-blue/10 text-blue' },
  en_attente_paiement: { label: 'En attente du virement', color: 'bg-accent/20 text-[#8a5a00]' },
  payee: { label: 'Payée', color: 'bg-green-100 text-green-800' },
  envoyee: { label: 'Envoyée', color: 'bg-dark-1 text-white' },
  annulee: { label: 'Annulée', color: 'bg-gray-3 text-gray-2' },
} as const;
export type Statut = keyof typeof STATUTS;

export const formatPrix = (n: number) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(n);

/** Visuels fournis avec le site, utilisés tant qu'aucune photo n'est ajoutée dans Strapi.
 *  Pour les packs : le visuel du pack, puis chaque pièce séparément. */
const B = '/assets/boutique';
const VISUELS: Record<string, string[]> = {
  'jogging + veste zip': [`${B}/couleurs/veste-zip-noir.webp`, `${B}/couleurs/jogging-noir.webp`],
  'jogging + sweat': [`${B}/couleurs/hoodie-noir.webp`, `${B}/couleurs/jogging-noir.webp`],
  sweat: [`${B}/couleurs/hoodie-noir.webp`],
  'veste zip': [`${B}/couleurs/veste-zip-noir.webp`],
  "sweatshirt d'entrainement": [1, 2, 3, 4].map((i) => `${B}/sweatshirt-${i}.webp`),
  jogging: [`${B}/couleurs/jogging-noir.webp`],
};

/** Visuels par coloris (vestes zip, hoodies, joggings et packs).
 *  Pour un pack, chaque pièce est montrée séparément dans le coloris choisi. */
const C = `${B}/couleurs`;
const details = (c: Couleur, haut?: boolean) => [
  ...(c === 'marine' && haut ? [`${C}/poitrine-marine.webp`] : []),
  ...(c !== 'noir' ? [`${C}/broderie-${c}.webp`] : []),
];
const parCouleur = (f: (c: Couleur) => string[]) =>
  Object.fromEntries(LISTE_COULEURS.map((c) => [c, f(c)])) as Record<Couleur, string[]>;
const VISUELS_COULEUR: Record<string, Record<Couleur, string[]>> = {
  'jogging + veste zip': parCouleur((c) => [`${C}/veste-zip-${c}.webp`, `${C}/jogging-${c}.webp`, ...details(c, true)]),
  'jogging + sweat': parCouleur((c) => [`${C}/hoodie-${c}.webp`, `${C}/jogging-${c}.webp`, ...details(c, true)]),
  sweat: parCouleur((c) => [`${C}/hoodie-${c}.webp`, ...details(c, true)]),
  'veste zip': parCouleur((c) => [`${C}/veste-zip-${c}.webp`, ...details(c, true)]),
  jogging: parCouleur((c) => [`${C}/jogging-${c}.webp`, ...details(c)]),
};

/** Nom normalisé : minuscules, sans accents, apostrophes et espaces uniformisés. */
const normaliser = (nom: string) =>
  nom
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’`´]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

export const visuelsParDefaut = (nom: string): string[] => VISUELS[normaliser(nom)] || [];

/** Coloris et photos par coloris d'un produit (d'après son nom). */
export const variantesParDefaut = (nom: string): Pick<Produit, 'couleurs' | 'photosParCouleur'> => {
  const photosParCouleur = VISUELS_COULEUR[normaliser(nom)];
  return photosParCouleur
    ? { couleurs: LISTE_COULEURS, photosParCouleur }
    : { couleurs: [], photosParCouleur: {} };
};

/** Photos à afficher pour un coloris donné (ou les photos générales). */
export const photosDe = (p: Pick<Produit, 'photos' | 'photosParCouleur'>, couleur?: Couleur | null) =>
  (couleur && p.photosParCouleur[couleur]) || p.photos;

/** Objectifs de secours (miroir de back/src/index.js), compteurs à 0. */
const OBJ = {
  sweatshirt: { id: 1, nom: 'Sweatshirts d’entraînement', minimum: 30, quantite: 0 },
  hauts: { id: 2, nom: 'Vestes zip + hoodies (confondus)', minimum: 50, quantite: 0 },
  jogging: { id: 3, nom: 'Joggings', minimum: 50, quantite: 0 },
};
const OBJECTIFS_PAR_DEFAUT = (nom: string): Objectif[] =>
  ({
    'jogging + veste zip': [OBJ.hauts, OBJ.jogging],
    'jogging + sweat': [OBJ.hauts, OBJ.jogging],
    sweat: [OBJ.hauts],
    'veste zip': [OBJ.hauts],
    "sweatshirt d'entrainement": [OBJ.sweatshirt],
    jogging: [OBJ.jogging],
  })[normaliser(nom)] || [];

/** Catalogue de secours : affiché quand Strapi ne renvoie aucun produit (ex. collection pas encore
 *  déployée). Les identifiants correspondent à l'ordre de création dans Strapi (back/src/index.js). */
export const CATALOGUE_PAR_DEFAUT: Produit[] = [
  { id: 1, nom: 'Jogging + veste zip', prix: 75 },
  { id: 2, nom: 'Jogging + sweat', prix: 70 },
  { id: 3, nom: 'Sweat', prix: 40 },
  { id: 4, nom: 'Veste zip', prix: 45 },
  { id: 5, nom: 'Sweatshirt d’entraînement', prix: 35 },
  { id: 6, nom: 'Jogging', prix: 40 },
].map((p) => {
  const photos = visuelsParDefaut(p.nom);
  return { ...p, photo: photos[0] || null, photos, objectifs: OBJECTIFS_PAR_DEFAUT(p.nom), ...variantesParDefaut(p.nom) };
});
