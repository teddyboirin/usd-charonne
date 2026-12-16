'use client';
import { useState } from 'react';
import { IBAN, formatPrix, type CommandeConfirmee } from '@/helpers/shop';

function CopyField({ label, value, big }: { label: string; value: string; big?: boolean }) {
  const [copie, setCopie] = useState(false);
  return (
    <div className="flex items-center justify-between gap-2 bg-gray-0 rounded-basic px-2 py-1.5">
      <div className="min-w-0">
        <p className="text-12 uppercase tracking-wider text-gray-2">{label}</p>
        <p className={`font-semibold text-dark-1 break-all ${big ? 'text-20 md:text-24 font-display' : 'text-16'}`}>{value}</p>
      </div>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(value.replace(/\s/g, label === 'IBAN' ? '' : ' '));
          setCopie(true);
          setTimeout(() => setCopie(false), 1500);
        }}
        className="shrink-0 text-13 font-semibold text-blue hover:text-red"
      >
        {copie ? 'Copié ✓' : 'Copier'}
      </button>
    </div>
  );
}

export default function Confirmation({ commande, onNouvelle }: { commande: CommandeConfirmee; onNouvelle: () => void }) {
  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-card p-3 md:p-6 flex flex-col gap-3">
      <div className="text-center">
        <div className="w-8 h-8 mx-auto rounded-full bg-accent/20 flex items-center justify-center text-32 mb-2">⏳</div>
        <h2 className="font-display uppercase tracking-wide text-26 md:text-32 text-dark-1">Commande enregistrée</h2>
        <p className="text-16 text-gray-2 mt-1">
          Merci {commande.prenom} ! Ta commande <strong className="text-dark-1">{commande.reference}</strong> est en attente de
          paiement.
        </p>
      </div>

      <div className="rounded-xl border-2 border-red bg-red/5 p-3 text-center">
        <p className="font-display uppercase tracking-wide text-18 text-red">Dernière étape : fais ton virement</p>
        <p className="text-14 mt-0.5">
          <strong>Sans virement, ta commande ne partira pas.</strong> Elle sera vérifiée à réception du paiement.
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <CopyField label="Montant à virer" value={formatPrix(commande.total)} big />
        <CopyField label="IBAN" value={IBAN} />
        <CopyField label="Libellé / référence du virement" value={commande.reference} />
      </div>

      <ul className="text-14 text-dark-1 list-disc pl-3 flex flex-col gap-0.5">
        <li>
          Le virement doit être fait depuis le compte de <strong>{commande.prenom} {commande.nom}</strong> (nom identique à celui de la
          commande).
        </li>
        <li>
          Indique la référence <strong>{commande.reference}</strong> dans le libellé du virement.
        </li>
        <li>
          La production partira uniquement à réception de la totalité des commandes. En cas de souci (minimum collectif non
          atteint, article indisponible…), le montant te sera <strong>remboursé intégralement</strong>.
        </li>
        <li>Pense à faire une capture de cet écran pour garder ces informations.</li>
      </ul>

      <details className="text-14">
        <summary className="cursor-pointer font-semibold">Détail de la commande</summary>
        <ul className="mt-1 divide-y divide-gray-3">
          {commande.articles.map((a, i) => (
            <li key={i} className="py-1 flex justify-between gap-2">
              <span>
                {a.quantite} × {a.nom} — taille {a.taille}
              </span>
              <span className="font-semibold">{formatPrix(a.sousTotal)}</span>
            </li>
          ))}
        </ul>
      </details>

      <button type="button" onClick={onNouvelle} className="text-14 text-gray-2 hover:text-red underline self-center">
        Retour à la boutique
      </button>
    </div>
  );
}
