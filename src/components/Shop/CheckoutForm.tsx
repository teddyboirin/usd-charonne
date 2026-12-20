'use client';
import { DATE_LIMITE_TEXTE } from '@/helpers/shop';
import { useState } from 'react';
import type { CommandeConfirmee, LignePanier } from '@/helpers/shop';
import PaymentNotice from './PaymentNotice';

type Props = {
  lignes: LignePanier[];
  /** Noms des articles dont le minimum collectif n'est pas encore atteint. */
  precommande: string[];
  onRetour: () => void;
  onSuccess: (c: CommandeConfirmee) => void;
};

const inputClass =
  'w-full border border-gray-3 rounded-basic px-2 py-1.5 text-16 text-dark-1 bg-white focus:outline-none focus:border-blue focus:ring-2 focus:ring-blue/20';

export default function CheckoutForm({ lignes, precommande, onRetour, onSuccess }: Props) {
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [enfants, setEnfants] = useState<string[]>([]);
  const [accepte, setAccepte] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');

  const soumettre = async (e: React.FormEvent) => {
    e.preventDefault();
    setErreur('');
    if (!accepte) {
      setErreur('Merci de confirmer que tu as bien compris les conditions de paiement.');
      return;
    }
    setEnvoi(true);
    try {
      const res = await fetch('/api/boutique/commande', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nom,
          prenom,
          email,
          enfants: enfants.map((x) => x.trim()).filter(Boolean),
          articles: lignes.map((l) => ({ produitId: l.produitId, taille: l.taille, couleur: l.couleur, quantite: l.quantite })),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || 'Erreur');
      onSuccess(json.data);
    } catch (err) {
      setErreur(err instanceof Error && err.message !== 'Erreur' ? err.message : 'Une erreur est survenue. Réessaie.');
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <form onSubmit={soumettre} className="bg-white rounded-xl shadow-card p-3 md:p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display uppercase tracking-wide text-24 md:text-32 text-dark-1">Mes informations</h2>
        <button type="button" onClick={onRetour} className="text-14 text-gray-2 hover:text-red underline">
          ← Modifier le panier
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        <label className="flex flex-col gap-0.5">
          <span className="text-13 font-semibold">Nom *</span>
          <input required value={nom} onChange={(e) => setNom(e.target.value)} className={inputClass} autoComplete="family-name" maxLength={120} />
        </label>
        <label className="flex flex-col gap-0.5">
          <span className="text-13 font-semibold">Prénom *</span>
          <input required value={prenom} onChange={(e) => setPrenom(e.target.value)} className={inputClass} autoComplete="given-name" maxLength={120} />
        </label>
      </div>
      <p className="text-12 text-gray-2 -mt-2">
        Nom et prénom du <strong>titulaire du compte bancaire</strong> qui fera le virement.
      </p>

      <label className="flex flex-col gap-0.5">
        <span className="text-13 font-semibold">Email *</span>
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} autoComplete="email" maxLength={200} />
      </label>

      <fieldset className="border border-gray-3 rounded-basic p-2">
        <legend className="text-13 font-semibold px-0.5">Enfant(s) (facultatif)</legend>
        <p className="text-12 text-gray-2 mb-1">Tu commandes pour ton enfant ? Indique son nom et prénom.</p>
        <div className="flex flex-col gap-1">
          {enfants.map((enfant, i) => (
            <div key={i} className="flex gap-1">
              <input
                value={enfant}
                onChange={(e) => setEnfants((prev) => prev.map((x, j) => (j === i ? e.target.value : x)))}
                placeholder={`Nom et prénom de l'enfant ${i + 1}`}
                aria-label={`Nom de l'enfant ${i + 1}`}
                className={inputClass}
                maxLength={120}
              />
              <button
                type="button"
                aria-label="Retirer cet enfant"
                onClick={() => setEnfants((prev) => prev.filter((_, j) => j !== i))}
                className="px-2 rounded-basic border border-gray-3 text-gray-2 hover:text-red hover:border-red"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        {enfants.length < 10 && (
          <button
            type="button"
            onClick={() => setEnfants((prev) => [...prev, ''])}
            className="mt-1 text-14 font-semibold text-blue hover:text-red"
          >
            + Ajouter un enfant
          </button>
        )}
      </fieldset>

      <PaymentNotice compact />

      {precommande.length > 0 && (
        <p className="text-14 text-dark-1 bg-blue/5 border border-blue/30 rounded-basic px-2 py-1.5">
          Le minimum collectif n’est pas encore atteint pour : <strong>{precommande.join(', ')}</strong>. Le virement se fait
          quand même <strong>dès la commande passée</strong> ; si le minimum n’est pas atteint, tu seras remboursé
          intégralement.
        </p>
      )}

      <p className="text-14 text-dark-1 bg-gray-0 rounded-basic px-2 py-1.5">
        📅 Commandes ouvertes jusqu’au <strong>{DATE_LIMITE_TEXTE}</strong>. La production ne partira{' '}
        <strong>qu’à réception de la totalité des commandes</strong>.
      </p>

      <p className="flex items-start gap-1 text-14 text-dark-1 bg-green-50 border border-green-200 rounded-basic px-2 py-1.5">
        <span aria-hidden>🛡️</span>
        <span>
          En cas de souci (minimum non atteint, article indisponible, erreur…), ta commande sera{' '}
          <strong>évidemment remboursée intégralement</strong>.
        </span>
      </p>

      <label className="flex items-start gap-1.5 text-14 cursor-pointer">
        <input type="checkbox" checked={accepte} onChange={(e) => setAccepte(e.target.checked)} className="mt-0.5 w-2 h-2 accent-red" />
        <span>
          J’ai compris que je dois faire le virement <strong>dès la commande passée</strong>, que ma commande ne sera envoyée{' '}
          <strong>qu’après réception de mon virement</strong>, et que le nom saisi doit correspondre au titulaire du compte.
        </span>
      </label>

      {erreur && <p className="text-14 text-red font-semibold">{erreur}</p>}

      <button
        type="submit"
        disabled={envoi}
        className="font-display uppercase tracking-wider text-16 py-2 rounded-basic bg-red hover:bg-blue text-white transition-all duration-300 hover:shadow-glow disabled:opacity-50"
      >
        {envoi ? 'Envoi en cours…' : 'Valider ma commande'}
      </button>
    </form>
  );
}
