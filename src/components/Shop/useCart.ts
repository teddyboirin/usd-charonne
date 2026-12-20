'use client';
import { useCallback, useEffect, useState } from 'react';
import { photosDe, type Couleur, type LignePanier, type Produit, type Taille } from '@/helpers/shop';

const STORAGE_KEY = 'usdc_panier';

const cle = (produitId: number, taille: Taille, couleur?: Couleur) => [produitId, couleur, taille].filter(Boolean).join('-');

export function useCart() {
  const [lignes, setLignes] = useState<LignePanier[]>([]);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      if (Array.isArray(saved)) setLignes(saved);
    } catch {
      /* panier corrompu : on repart de zéro */
    }
    setPret(true);
  }, []);

  useEffect(() => {
    if (pret) localStorage.setItem(STORAGE_KEY, JSON.stringify(lignes));
  }, [lignes, pret]);

  const ajouter = useCallback((p: Produit, taille: Taille, couleur?: Couleur, quantite = 1) => {
    const key = cle(p.id, taille, couleur);
    setLignes((prev) => {
      const existe = prev.find((l) => l.key === key);
      if (existe) {
        return prev.map((l) =>
          l.key === key ? { ...l, quantite: Math.min(l.quantite + quantite, 20) } : l
        );
      }
      const photo = photosDe(p, couleur)[0] || p.photo;
      return [...prev, { key, produitId: p.id, nom: p.nom, prix: p.prix, photo, taille, couleur, quantite }];
    });
  }, []);

  const changerQuantite = useCallback((key: string, quantite: number) => {
    setLignes((prev) =>
      quantite <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, quantite: Math.min(quantite, 20) } : l))
    );
  }, []);

  /** Change la taille et/ou le coloris d'une ligne (fusionne avec une ligne identique). */
  const changerVariante = useCallback(
    (key: string, { taille, couleur, photo }: { taille?: Taille; couleur?: Couleur; photo?: string | null }) => {
      setLignes((prev) => {
        const ligne = prev.find((l) => l.key === key);
        if (!ligne) return prev;
        const maj = {
          ...ligne,
          taille: taille ?? ligne.taille,
          couleur: couleur ?? ligne.couleur,
          photo: photo !== undefined ? photo : ligne.photo,
        };
        const newKey = cle(maj.produitId, maj.taille, maj.couleur);
        const autre = prev.find((l) => l.key === newKey);
        if (autre && autre.key !== key) {
          return prev
            .filter((l) => l.key !== key)
            .map((l) => (l.key === newKey ? { ...l, quantite: Math.min(l.quantite + ligne.quantite, 20) } : l));
        }
        return prev.map((l) => (l.key === key ? { ...maj, key: newKey } : l));
      });
    },
    []
  );

  const vider = useCallback(() => setLignes([]), []);

  /** Met à jour noms/prix depuis le catalogue et retire les produits supprimés. */
  const synchroniser = useCallback((produits: Produit[]) => {
    setLignes((prev) =>
      prev
        .map((l) => {
          const p = produits.find((x) => x.id === l.produitId);
          if (!p) return null;
          // Coloris : les paniers d'avant le choix de couleur passent en noir (anciens visuels)
          const couleur = p.couleurs.length ? (l.couleur && p.couleurs.includes(l.couleur) ? l.couleur : p.couleurs[0]) : undefined;
          return {
            ...l,
            nom: p.nom,
            prix: p.prix,
            couleur,
            key: cle(p.id, l.taille, couleur),
            photo: photosDe(p, couleur)[0] || p.photo,
          };
        })
        .filter(Boolean) as LignePanier[]
    );
  }, []);

  const total = lignes.reduce((s, l) => s + l.prix * l.quantite, 0);
  const nbArticles = lignes.reduce((s, l) => s + l.quantite, 0);

  return { lignes, pret, ajouter, changerQuantite, changerVariante, vider, synchroniser, total, nbArticles };
}
