import type { Objectif, Produit } from '@/helpers/shop';

export function Barre({ o }: { o: Objectif }) {
  const atteint = o.quantite >= o.minimum;
  const pct = Math.min(100, Math.round((o.quantite / o.minimum) * 100));
  return (
    <div>
      <div className="flex items-center justify-between text-12 mb-0.5 gap-1">
        <span className={`font-semibold ${atteint ? 'text-green-800' : 'text-dark-1'}`}>
          {atteint ? '✓ ' : ''}
          {o.nom}
        </span>
        <span className="text-gray-2 whitespace-nowrap">
          {Math.min(o.quantite, o.minimum)} / {o.minimum} min.
        </span>
      </div>
      <div
        className="h-1 rounded-full bg-gray-3 overflow-hidden"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={o.minimum}
        aria-valuenow={Math.min(o.quantite, o.minimum)}
        aria-label={`${o.nom} : ${o.quantite} pièces commandées sur ${o.minimum} minimum`}
      >
        <div className={`h-full rounded-full ${atteint ? 'bg-green-600' : 'bg-red'}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/** Avancement des minimums auxquels le produit contribue (2 barres pour un pack). */
export default function CollectiveGoal({ produit }: { produit: Produit }) {
  const { objectifs } = produit;
  if (!objectifs.length) return null;
  const tousAtteints = objectifs.every((o) => o.quantite >= o.minimum);
  const pack = objectifs.length > 1;

  return (
    <div className={`rounded-basic p-1.5 flex flex-col gap-1 ${tousAtteints ? 'bg-green-50' : 'bg-blue/5'}`}>
      <p className={`text-12 font-semibold ${tousAtteints ? 'text-green-800' : 'text-blue'}`}>
        {tousAtteints ? '✓ Minimum atteint' : 'Minimum de production'}
        {pack && ' · ce pack compte dans les deux'}
      </p>
      {objectifs.map((o) => (
        <Barre key={o.id} o={o} />
      ))}
      <p className="text-11 text-gray-2">
        {tousAtteints
          ? 'Minimum atteint : la production partira à réception de la totalité des commandes.'
          : 'Production lancée à partir d’un minimum de pièces commandées, tous clients confondus, et uniquement à réception de la totalité des commandes. Le virement se fait dès la commande : si le minimum n’est pas atteint, tu es remboursé intégralement.'}
      </p>
    </div>
  );
}
