import type { Objectif, Produit } from '@/helpers/shop';

function Tuile({ o }: { o: Objectif }) {
  const atteint = o.quantite >= o.minimum;
  const pct = Math.min(100, Math.round((o.quantite / o.minimum) * 100));
  const reste = Math.max(0, o.minimum - o.quantite);
  const confondus = /confondus/i.test(o.nom);

  return (
    <li className={`rounded-xl border px-3 py-2 ${atteint ? 'border-green-200 bg-green-50' : 'border-gray-3 bg-gray-0'}`}>
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-semibold text-14 text-dark-1">{o.nom.replace(/\s*\(confondus\)/i, '')}</p>
        <p className="font-display text-20 leading-none text-dark-1 whitespace-nowrap">
          {Math.min(o.quantite, o.minimum)}
          <span className="text-14 text-gray-2"> / {o.minimum}</span>
        </p>
      </div>
      {confondus && <p className="text-12 text-gray-2 mt-0.5">Additionnés, peu importe la répartition</p>}
      <div
        className="h-1 rounded-full bg-gray-3 overflow-hidden mt-1.5"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={o.minimum}
        aria-valuenow={Math.min(o.quantite, o.minimum)}
        aria-label={`${o.nom} : ${o.quantite} pièces commandées sur ${o.minimum} minimum`}
      >
        <div
          className={`h-full rounded-full transition-all ${atteint ? 'bg-green-600' : 'bg-red'}`}
          style={{ width: `${Math.max(pct, 2)}%` }}
        />
      </div>
      <p className={`text-12 mt-1 ${atteint ? 'text-green-800 font-semibold' : 'text-gray-2'}`}>
        {atteint ? '✓ Minimum atteint' : `Encore ${reste} pièce${reste > 1 ? 's' : ''}`}
      </p>
    </li>
  );
}

/** Minimums de production, tous clients confondus. */
export default function CollectiveGoals({ produits }: { produits: Produit[] }) {
  const objectifs = Array.from(
    new Map<number, Objectif>(produits.flatMap((p) => p.objectifs).map((o) => [o.id, o])).values()
  );
  if (!objectifs.length) return null;

  return (
    <section className="h-full rounded-xl bg-white shadow-card overflow-hidden flex flex-col">
      <div className="bg-blue text-white px-3 md:px-4 py-2">
        <h2 className="font-display uppercase tracking-wide text-20">Minimums de production</h2>
      </div>
      <div className="p-3 md:p-4 flex flex-col gap-3 flex-1">
        <p className="text-14 text-gray-2 leading-relaxed">
          La commande groupée est lancée quand ces minimums sont atteints, <strong className="text-dark-1">tous clients
          confondus</strong>, et la production part à réception de la totalité des commandes.
        </p>
        <ul className="flex flex-col gap-1.5">
          {objectifs.map((o) => (
            <Tuile key={o.id} o={o} />
          ))}
        </ul>
        <p className="text-13 text-dark-1 bg-blue/5 rounded-basic px-2 py-1.5 mt-auto">
          <strong>Les packs comptent double :</strong> un « Jogging + veste zip » = 1 veste zip + 1 jogging.
        </p>
      </div>
    </section>
  );
}
