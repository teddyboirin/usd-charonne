'use client';
import { useCallback, useEffect, useState } from 'react';
import type { LignePanier, Produit, Taille } from '@/helpers/shop';

const STORAGE_KEY = 'usdc_panier';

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

  const ajouter = useCallback((p: Produit, taille: Taille, quantite = 1) => {
    const key = `${p.id}-${taille}`;
    setLignes((prev) => {
      const existe = prev.find((l) => l.key === key);
      if (existe) {
        return prev.map((l) =>
          l.key === key ? { ...l, quantite: Math.min(l.quantite + quantite, 20) } : l
        );
      }
      return [
        ...prev,
        { key, produitId: p.id, nom: p.nom, prix: p.prix, photo: p.photo, taille, quantite },
      ];
    });
  }, []);

  const changerQuantite = useCallback((key: string, quantite: number) => {
    setLignes((prev) =>
      quantite <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, quantite: Math.min(quantite, 20) } : l))
    );
  }, []);

  const changerTaille = useCallback((key: string, taille: Taille) => {
    setLignes((prev) => {
      const ligne = prev.find((l) => l.key === key);
      if (!ligne) return prev;
      const newKey = `${ligne.produitId}-${taille}`;
      const autre = prev.find((l) => l.key === newKey);
      if (autre && autre.key !== key) {
        return prev
          .filter((l) => l.key !== key)
          .map((l) =>
            l.key === newKey ? { ...l, quantite: Math.min(l.quantite + ligne.quantite, 20) } : l
          );
      }
      return prev.map((l) => (l.key === key ? { ...l, taille, key: newKey } : l));
    });
  }, []);

  const vider = useCallback(() => setLignes([]), []);

  /** Met à jour noms/prix depuis le catalogue et retire les produits supprimés. */
  const synchroniser = useCallback((produits: Produit[]) => {
    setLignes((prev) =>
      prev
        .map((l) => {
          const p = produits.find((x) => x.id === l.produitId);
          return p ? { ...l, nom: p.nom, prix: p.prix, photo: p.photo } : null;
        })
        .filter(Boolean) as LignePanier[]
    );
  }, []);

  const total = lignes.reduce((s, l) => s + l.prix * l.quantite, 0);
  const nbArticles = lignes.reduce((s, l) => s + l.quantite, 0);

  return { lignes, pret, ajouter, changerQuantite, changerTaille, vider, synchroniser, total, nbArticles };
}
