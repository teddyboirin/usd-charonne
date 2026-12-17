import { DATE_LIMITE_TEXTE } from '@/helpers/shop';
import Rib from './Rib';

type Point = { icone: string; titre: string; texte: React.ReactNode };

const POINTS = (collectif?: boolean): Point[] => [
  {
    icone: '🏦',
    titre: 'Paiement par virement uniquement',
    texte: (
      <>
        Aucun paiement sur le site : tu passes commande, puis tu fais un <strong>virement du montant indiqué</strong>, dès la
        commande passée.
      </>
    ),
  },
  {
    icone: '📦',
    titre: 'Pas de virement, pas d’envoi',
    texte: <>Sans virement reçu, la commande ne sera pas envoyée.</>,
  },
  {
    icone: '🪪',
    titre: 'Nom identique au compte bancaire',
    texte: (
      <>
        Chaque commande est vérifiée : le nom saisi doit être <strong>celui du titulaire du compte</strong>. Parent ? Mets ton
        nom, puis ajoute le nom de ton ou tes enfants.
      </>
    ),
  },
  ...(collectif
    ? [
        {
          icone: '🛡️',
          titre: 'Remboursé en cas de souci',
          texte: (
            <>
              Si un minimum n’est pas atteint (ou en cas de problème), tu es <strong>remboursé intégralement</strong>.
            </>
          ),
        },
      ]
    : []),
];

/** Conditions de commande et de paiement. */
export default function PaymentNotice({ compact, collectif }: { compact?: boolean; collectif?: boolean }) {
  if (compact) {
    return (
      <div className="rounded-xl border-2 border-red bg-red/5 p-3 text-dark-1">
        <p className="font-display uppercase tracking-wide text-18 text-red mb-1">⚠️ Paiement par virement obligatoire</p>
        <ul className="list-disc pl-3 flex flex-col gap-0.5 text-13">
          <li>
            Aucun paiement sur le site : tu fais un <strong>virement du montant indiqué</strong> dès la commande passée.
          </li>
          <li>
            <strong>Sans virement reçu, la commande ne sera pas envoyée.</strong>
          </li>
          <li>
            Le <strong>nom saisi doit être identique au nom du titulaire du compte</strong> qui fait le virement.
          </li>
        </ul>
        <p className="font-semibold text-14 mt-2 mb-1">Coordonnées pour le virement</p>
        <Rib />
      </div>
    );
  }

  return (
    <section className="h-full rounded-xl bg-white shadow-card overflow-hidden flex flex-col">
      <div className="bg-red text-white px-3 md:px-4 py-2 flex flex-wrap items-center justify-between gap-1">
        <h2 className="font-display uppercase tracking-wide text-20">Comment commander</h2>
        <span className="text-13 bg-white/15 rounded-full px-1.5 py-0.5 font-semibold">
          📅 Jusqu’au {DATE_LIMITE_TEXTE}
        </span>
      </div>
      <ul className="p-3 md:p-4 flex flex-col gap-3 flex-1">
        {POINTS(collectif).map((p) => (
          <li key={p.titre} className="flex gap-2">
            <span
              aria-hidden
              className="shrink-0 w-5 h-5 rounded-full bg-red/10 flex items-center justify-center text-18 leading-none"
            >
              {p.icone}
            </span>
            <div className="text-14 text-gray-2 leading-relaxed">
              <p className="font-semibold text-dark-1">{p.titre}</p>
              <p>{p.texte}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="px-3 md:px-4 pb-3 md:pb-4">
        <p className="font-semibold text-14 text-dark-1 mb-1">🏦 Coordonnées pour le virement</p>
        <Rib />
        <p className="text-12 text-gray-2 mt-1">
          Le montant exact et la référence à indiquer dans le libellé s’affichent à la fin de ta commande.
        </p>
      </div>
    </section>
  );
}
