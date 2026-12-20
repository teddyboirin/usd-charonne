'use client';
import { useEffect, useState } from 'react';
import {
  commandesOuvertes,
  DATE_LIMITE_TEXTE,
  enPrecommande,
  formatPrix,
  photosDe,
  type CommandeConfirmee,
  type Couleur,
  type Produit,
  type Taille,
} from '@/helpers/shop';
import { useCart } from './useCart';
import ProductCard from './ProductCard';
import Cart from './Cart';
import CheckoutForm from './CheckoutForm';
import Confirmation from './Confirmation';
import PaymentNotice from './PaymentNotice';
import CollectiveGoals from './CollectiveGoals';

type Etape = 'catalogue' | 'infos' | 'confirmation';

const ETAPES: { id: Etape; label: string }[] = [
  { id: 'catalogue', label: 'Panier' },
  { id: 'infos', label: 'Informations' },
  { id: 'confirmation', label: 'Confirmation' },
];

export default function Shop({ produits }: { produits: Produit[] }) {
  const cart = useCart();
  const { pret, synchroniser } = cart;
  const [etape, setEtape] = useState<Etape>('catalogue');
  const [commande, setCommande] = useState<CommandeConfirmee | null>(null);

  useEffect(() => {
    if (pret) synchroniser(produits);
  }, [pret, produits, synchroniser]);

  const couleursDe = (id: number) => produits.find((p) => p.id === id)?.couleurs || [];
  const changerVariante = (key: string, v: { taille?: Taille; couleur?: Couleur }) => {
    const ligne = cart.lignes.find((l) => l.key === key);
    const produit = produits.find((p) => p.id === ligne?.produitId);
    const photo = v.couleur && produit ? photosDe(produit, v.couleur)[0] || produit.photo : undefined;
    cart.changerVariante(key, { ...v, photo });
  };

  const aller = (e: Etape) => {
    setEtape(e);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const indexEtape = ETAPES.findIndex((e) => e.id === etape);

  // Articles du panier dont le minimum collectif ne sera pas encore atteint avec cette commande
  const piecesParObjectif: Record<number, number> = {};
  for (const l of cart.lignes) {
    const p = produits.find((x) => x.id === l.produitId);
    for (const o of p?.objectifs || []) piecesParObjectif[o.id] = (piecesParObjectif[o.id] || 0) + l.quantite;
  }
  const articlesEnPrecommande = Array.from(new Set(cart.lignes.map((l) => l.produitId)))
    .map((id) => produits.find((p) => p.id === id))
    .filter((p): p is Produit => !!p && enPrecommande(p, piecesParObjectif))
    .map((p) => p.nom);
  const aDesMinimums = produits.some((p) => p.objectifs.length > 0);

  return (
    <div className="bg-gray-0 py-6 md:py-10 pb-15 lg:pb-10">
      <div className="w-[90%] max-w-container mx-auto">
        <ol className="flex items-center justify-center gap-1 md:gap-2 mb-5 text-13 md:text-14">
          {ETAPES.map((e, i) => (
            <li key={e.id} className="flex items-center gap-1 md:gap-2">
              <span
                className={`flex items-center gap-1 ${i <= indexEtape ? 'text-dark-1 font-semibold' : 'text-gray-4'}`}
              >
                <span
                  className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-12 ${
                    i < indexEtape ? 'bg-blue text-white' : i === indexEtape ? 'bg-red text-white' : 'bg-gray-3 text-gray-2'
                  }`}
                >
                  {i < indexEtape ? '✓' : i + 1}
                </span>
                {e.label}
              </span>
              {i < ETAPES.length - 1 && <span className="w-3 md:w-6 h-px bg-gray-5" />}
            </li>
          ))}
        </ol>

        {etape === 'catalogue' && (
          <>
            {!commandesOuvertes() && (
              <div className="rounded-xl bg-dark-1 text-white p-3 text-center mb-4">
                  <p className="font-display uppercase tracking-wide text-20">Commandes closes</p>
                  <p className="text-14 mt-0.5">
                    La date limite ({DATE_LIMITE_TEXTE}) est passée : il n’est plus possible de commander.
                </p>
              </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-4 mb-6 md:mb-8 items-stretch">
              <PaymentNotice collectif={aDesMinimums} />
              <CollectiveGoals produits={produits} />
            </div>
            {produits.length === 0 ? (
              <p className="text-center text-gray-2 py-10">La boutique est momentanément vide. Reviens bientôt !</p>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 items-start">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                  {produits.map((p) => (
                    <ProductCard key={p.id} produit={p} onAdd={cart.ajouter} />
                  ))}
                </div>
                <aside id="panier" className="lg:sticky lg:top-[170px] scroll-mt-[170px]">
                  <Cart
                    lignes={cart.lignes}
                    total={cart.total}
                    onQuantite={cart.changerQuantite}
                    onVariante={changerVariante}
                    couleursDe={couleursDe}
                    onCommander={() => aller('infos')}
                  />
                </aside>
              </div>
            )}

            {cart.nbArticles > 0 && (
              <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-dark-1 text-white px-3 py-2 flex items-center justify-between gap-2 shadow-card">
                <a href="#panier" className="text-14">
                  🛒 {cart.nbArticles} article{cart.nbArticles > 1 ? 's' : ''} ·{' '}
                  <strong>{formatPrix(cart.total)}</strong>
                </a>
                <button
                  type="button"
                  onClick={() => aller('infos')}
                  className="font-display uppercase tracking-wider text-14 bg-red px-3 py-1 rounded-basic"
                >
                  Commander
                </button>
              </div>
            )}
          </>
        )}

        {etape === 'infos' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 items-start">
            <CheckoutForm
              lignes={cart.lignes}
              precommande={articlesEnPrecommande}
              onRetour={() => aller('catalogue')}
              onSuccess={(c) => {
                setCommande(c);
                cart.vider();
                aller('confirmation');
              }}
            />
            <aside className="lg:sticky lg:top-[170px]">
              <Cart
                readOnly
                lignes={cart.lignes}
                total={cart.total}
                onQuantite={cart.changerQuantite}
                onVariante={changerVariante}
              />
            </aside>
          </div>
        )}

        {etape === 'confirmation' && commande && (
          <Confirmation
            commande={commande}
            onNouvelle={() => {
              setCommande(null);
              aller('catalogue');
            }}
          />
        )}
      </div>
    </div>
  );
}
