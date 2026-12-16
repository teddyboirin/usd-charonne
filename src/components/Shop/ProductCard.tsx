'use client';
import { useState } from 'react';
import { TAILLES, formatPrix, type Produit, type Taille } from '@/helpers/shop';
import ProductGallery from './ProductGallery';
import CollectiveGoal from './CollectiveGoal';

type Props = {
  produit: Produit;
  onAdd: (p: Produit, taille: Taille) => void;
};

export default function ProductCard({ produit, onAdd }: Props) {
  const [taille, setTaille] = useState<Taille | null>(null);
  const [erreur, setErreur] = useState(false);
  const [ajoute, setAjoute] = useState(false);

  const ajouter = () => {
    if (!taille) {
      setErreur(true);
      return;
    }
    onAdd(produit, taille);
    setAjoute(true);
    setTimeout(() => setAjoute(false), 1600);
  };

  return (
    <article className="group bg-white rounded-xl shadow-card hover:shadow-card-hover transition-shadow duration-300 overflow-hidden flex flex-col">
      <ProductGallery
        nom={produit.nom}
        photos={produit.photos}
        badge={
          <span className="absolute top-2 left-2 bg-dark-1 text-white font-display text-16 px-2 py-0.5 rounded-basic">
            {formatPrix(produit.prix)}
          </span>
        }
      />

      <div className="p-3 flex flex-col gap-2 flex-1">
        <h3 className="font-display uppercase tracking-wide text-20 text-dark-1">{produit.nom}</h3>
        <CollectiveGoal produit={produit} />

        <div>
          <p className={`text-12 mb-1 ${erreur && !taille ? 'text-red font-semibold' : 'text-gray-2'}`}>
            {erreur && !taille ? 'Choisis une taille pour continuer' : 'Taille'}
          </p>
          <div className="grid grid-cols-4 gap-1" role="radiogroup" aria-label={`Taille pour ${produit.nom}`}>
            {TAILLES.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={taille === t}
                onClick={() => {
                  setTaille(t);
                  setErreur(false);
                }}
                className={`text-13 font-semibold py-1 rounded-basic border transition-colors ${
                  taille === t
                    ? 'bg-dark-1 border-dark-1 text-white'
                    : 'border-gray-3 text-dark-1 hover:border-dark-1'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={ajouter}
          className={`mt-auto font-display uppercase tracking-wider text-14 py-1.5 rounded-basic transition-all duration-300 ${
            ajoute ? 'bg-blue text-white' : 'bg-red hover:bg-blue text-white hover:shadow-glow'
          }`}
        >
          {ajoute ? `✓ Ajouté (${taille})` : 'Ajouter au panier'}
        </button>
      </div>
    </article>
  );
}
