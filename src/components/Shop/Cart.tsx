'use client';
import { COULEURS, TAILLES, formatPrix, libelleCouleur, type Couleur, type LignePanier, type Taille } from '@/helpers/shop';
import ProductVisual from './ProductVisual';

type Props = {
  lignes: LignePanier[];
  total: number;
  onQuantite: (key: string, q: number) => void;
  onVariante: (key: string, v: { taille?: Taille; couleur?: Couleur }) => void;
  /** Coloris proposés par produit (absent ou vide = pas de choix). */
  couleursDe?: (produitId: number) => Couleur[];
  onCommander?: () => void;
  readOnly?: boolean;
};

export default function Cart({ lignes, total, onQuantite, onVariante, couleursDe, onCommander, readOnly }: Props) {
  return (
    <div className="bg-white rounded-xl shadow-card p-3 md:p-4">
      <h2 className="font-display uppercase tracking-wide text-24 text-dark-1 mb-2">
        {readOnly ? 'Récapitulatif' : 'Mon panier'}
      </h2>

      {lignes.length === 0 ? (
        <p className="text-14 text-gray-2 py-4 text-center">
          Ton panier est vide.
          <br />
          Choisis une taille puis ajoute un article.
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-gray-3">
          {lignes.map((l) => (
            <li key={l.key} className="py-2 flex gap-2 items-start">
              <div className="group relative w-7 h-7 shrink-0 rounded-basic overflow-hidden bg-gray-0">
                <ProductVisual photo={l.photo} nom={l.nom} small />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-14 font-semibold text-dark-1 truncate">{l.nom}</p>
                {readOnly ? (
                  <p className="text-13 text-gray-2">
                    {l.couleur && <>{libelleCouleur(l.couleur)} · </>}Taille {l.taille} · Qté {l.quantite}
                  </p>
                ) : (
                  <div className="flex flex-wrap items-center gap-1 mt-0.5">
                    {l.couleur && (couleursDe?.(l.produitId).length || 0) > 0 && (
                      <>
                        <label className="sr-only" htmlFor={`couleur-${l.key}`}>
                          Couleur
                        </label>
                        <select
                          id={`couleur-${l.key}`}
                          value={l.couleur}
                          onChange={(e) => onVariante(l.key, { couleur: e.target.value as Couleur })}
                          className="text-13 border border-gray-3 rounded-basic px-1 py-0.25 bg-white"
                        >
                          {couleursDe!(l.produitId).map((c) => (
                            <option key={c} value={c}>
                              {COULEURS[c].label}
                            </option>
                          ))}
                        </select>
                      </>
                    )}
                    <label className="sr-only" htmlFor={`taille-${l.key}`}>
                      Taille
                    </label>
                    <select
                      id={`taille-${l.key}`}
                      value={l.taille}
                      onChange={(e) => onVariante(l.key, { taille: e.target.value as Taille })}
                      className="text-13 border border-gray-3 rounded-basic px-1 py-0.25 bg-white"
                    >
                      {TAILLES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center border border-gray-3 rounded-basic">
                      <button
                        type="button"
                        aria-label="Retirer un"
                        className="w-3.5 h-3.5 text-dark-1 hover:text-red"
                        onClick={() => onQuantite(l.key, l.quantite - 1)}
                      >
                        −
                      </button>
                      <span className="text-13 w-2.5 text-center">{l.quantite}</span>
                      <button
                        type="button"
                        aria-label="Ajouter un"
                        className="w-3.5 h-3.5 text-dark-1 hover:text-red"
                        onClick={() => onQuantite(l.key, l.quantite + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="text-12 text-gray-2 hover:text-red underline ml-auto"
                      onClick={() => onQuantite(l.key, 0)}
                    >
                      Retirer
                    </button>
                  </div>
                )}
              </div>
              <p className="text-14 font-semibold text-dark-1 whitespace-nowrap">
                {formatPrix(l.prix * l.quantite)}
              </p>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between border-t-2 border-dark-1 mt-2 pt-2">
        <span className="font-display uppercase tracking-wide text-18">Total</span>
        <span className="font-display text-24 text-red">{formatPrix(total)}</span>
      </div>

      {onCommander && (
        <button
          type="button"
          disabled={lignes.length === 0}
          onClick={onCommander}
          className="w-full mt-3 font-display uppercase tracking-wider text-16 py-2 rounded-basic bg-red hover:bg-blue text-white transition-all duration-300 hover:shadow-glow disabled:opacity-40 disabled:pointer-events-none"
        >
          Passer la commande
        </button>
      )}
    </div>
  );
}
