'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { STATUTS, formatPrix, libelleCouleur, type Statut } from '@/helpers/shop';

type Compteur = { id: number; nom: string; minimum: number; quantite: number; produits: number[] };
type Article = { produitId: number; nom: string; taille: string; couleur?: string; quantite: number; prixUnitaire: number; sousTotal: number };
type Commande = {
  id: number;
  reference: string;
  nom: string;
  prenom: string;
  email: string;
  enfants: string[] | null;
  articles: Article[];
  total: number | string;
  statut: Statut;
  note: string | null;
  createdAt: string;
};

const FILTRES: { id: Statut | 'toutes'; label: string }[] = [
  { id: 'toutes', label: 'Toutes' },
  { id: 'en_attente_paiement', label: 'En attente' },
  { id: 'payee', label: 'Payées' },
  { id: 'envoyee', label: 'Envoyées' },
  { id: 'annulee', label: 'Annulées' },
];

const dateFr = (d: string) =>
  new Date(d).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function exporterCsv(commandes: Commande[]) {
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lignes = [
    ['Référence', 'Date', 'Nom', 'Prénom', 'Email', 'Enfants', 'Article', 'Couleur', 'Taille', 'Quantité', 'Prix unitaire', 'Total commande', 'Statut'],
  ];
  commandes.forEach((c) =>
    c.articles.forEach((a) =>
      lignes.push([
        c.reference,
        dateFr(c.createdAt),
        c.nom,
        c.prenom,
        c.email,
        (c.enfants || []).join(', '),
        a.nom,
        libelleCouleur(a.couleur),
        a.taille,
        String(a.quantite),
        String(a.prixUnitaire),
        String(c.total),
        STATUTS[c.statut]?.label || c.statut,
      ])
    )
  );
  const csv = '﻿' + lignes.map((l) => l.map(esc).join(';')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `commandes-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function Login({ onOk }: { onOk: () => void }) {
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');
  const [compteurs, setCompteurs] = useState<Compteur[]>([]);
  const [info, setInfo] = useState('');
  const [envoi, setEnvoi] = useState(false);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setEnvoi(true);
        setErreur('');
        const res = await fetch('/api/commandes/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        });
        setEnvoi(false);
        if (res.ok) onOk();
        else setErreur('Mot de passe incorrect.');
      }}
      className="max-w-sm mx-auto bg-white rounded-xl shadow-card p-4 flex flex-col gap-2"
    >
      <h1 className="font-display uppercase tracking-wide text-26 text-dark-1">Espace commandes</h1>
      <p className="text-14 text-gray-2">Accès réservé au club.</p>
      <input
        type="password"
        required
        autoFocus
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Mot de passe"
        aria-label="Mot de passe"
        className="border border-gray-3 rounded-basic px-2 py-1.5 text-16 focus:outline-none focus:border-blue"
      />
      {erreur && <p className="text-14 text-red">{erreur}</p>}
      <button
        type="submit"
        disabled={envoi}
        className="font-display uppercase tracking-wider text-16 py-1.5 rounded-basic bg-red hover:bg-blue text-white transition-colors disabled:opacity-50"
      >
        {envoi ? '…' : 'Se connecter'}
      </button>
    </form>
  );
}

function CarteCommande({ c, onMaj }: { c: Commande; onMaj: (id: number, data: Partial<Commande>) => Promise<void> }) {
  const [note, setNote] = useState(c.note || '');
  const [ouvert, setOuvert] = useState(c.statut === 'en_attente_paiement' || c.statut === 'payee');

  return (
    <li className="bg-white rounded-xl shadow-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOuvert(!ouvert)}
        className="w-full text-left p-3 flex flex-wrap items-center gap-x-3 gap-y-1"
      >
        <span className="font-display text-18 text-dark-1">{c.reference}</span>
        <span className="text-16 font-semibold">
          {c.prenom} {c.nom.toUpperCase()}
        </span>
        <span className={`text-12 font-semibold px-1.5 py-0.25 rounded-full ${STATUTS[c.statut]?.color}`}>
          {STATUTS[c.statut]?.label}
        </span>
        <span className="ml-auto font-display text-20 text-red">{formatPrix(Number(c.total))}</span>
        <span className="w-full text-12 text-gray-2">{dateFr(c.createdAt)}</span>
      </button>

      {ouvert && (
        <div className="border-t border-gray-3 p-3 grid grid-cols-1 md:grid-cols-2 gap-3 text-14">
          <div className="flex flex-col gap-1">
            <p>
              <span className="text-gray-2">Email : </span>
              <a href={`mailto:${c.email}`} className="text-blue underline break-all">
                {c.email}
              </a>
            </p>
            <p>
              <span className="text-gray-2">Enfant(s) : </span>
              {c.enfants?.length ? c.enfants.join(', ') : '—'}
            </p>
            <ul className="divide-y divide-gray-3 border border-gray-3 rounded-basic">
              {c.articles.map((a, i) => (
                <li key={i} className="px-2 py-1 flex justify-between gap-2">
                  <span>
                    {a.quantite} × {a.nom}{' '}
                    <strong>({[libelleCouleur(a.couleur), a.taille].filter(Boolean).join(', ')})</strong>
                  </span>
                  <span>{formatPrix(a.sousTotal)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-1.5">
            <p className="text-12 text-gray-2 bg-gray-0 rounded-basic p-1.5">
              Vérifier : virement de <strong>{formatPrix(Number(c.total))}</strong> au nom de{' '}
              <strong>
                {c.prenom} {c.nom}
              </strong>
              , libellé <strong>{c.reference}</strong>.
            </p>
            <div className="flex flex-wrap gap-1">
              {(Object.keys(STATUTS) as Statut[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={c.statut === s}
                  onClick={() => onMaj(c.id, { statut: s })}
                  className={`text-13 px-1.5 py-0.5 rounded-basic border transition-colors ${
                    c.statut === s ? 'bg-dark-1 text-white border-dark-1' : 'border-gray-3 hover:border-dark-1'
                  }`}
                >
                  {STATUTS[s].label}
                </button>
              ))}
            </div>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onBlur={() => note !== (c.note || '') && onMaj(c.id, { note })}
              placeholder="Note interne (enregistrée automatiquement)"
              rows={2}
              className="border border-gray-3 rounded-basic px-1.5 py-1 text-14 focus:outline-none focus:border-blue"
            />
          </div>
        </div>
      )}
    </li>
  );
}

export default function CommandesPage() {
  const [etat, setEtat] = useState<'chargement' | 'login' | 'ok'>('chargement');
  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [filtre, setFiltre] = useState<Statut | 'toutes'>('toutes');
  const [recherche, setRecherche] = useState('');
  const [erreur, setErreur] = useState('');
  const [compteurs, setCompteurs] = useState<Compteur[]>([]);
  const [info, setInfo] = useState('');

  const charger = useCallback(async () => {
    const res = await fetch('/api/commandes', { cache: 'no-store' });
    if (res.status === 401) return setEtat('login');
    if (!res.ok) {
      setErreur('Impossible de charger les commandes.');
      return setEtat('ok');
    }
    const json = await res.json();
    setCommandes(json.data || []);
    const rc = await fetch('/api/commandes/compteurs', { cache: 'no-store' }).catch(() => null);
    if (rc?.ok) setCompteurs((await rc.json()).data || []);
    setErreur('');
    setEtat('ok');
  }, []);

  const copierEmails = async (liste: Commande[]) => {
    const emails = Array.from(new Set(liste.map((c) => c.email)));
    await navigator.clipboard?.writeText(emails.join(', ')).catch(() => undefined);
    setInfo(`${emails.length} email(s) copié(s).`);
  };

  useEffect(() => {
    charger();
  }, [charger]);

  const maj = async (id: number, data: Partial<Commande>) => {
    const res = await fetch(`/api/commandes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.status === 401) return setEtat('login');
    if (!res.ok) return setErreur('La mise à jour a échoué.');
    const json = await res.json();
    setCommandes((prev) => prev.map((c) => (c.id === id ? { ...c, ...json.data } : c)));
  };

  const visibles = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return commandes.filter(
      (c) =>
        (filtre === 'toutes' || c.statut === filtre) &&
        (!q ||
          [c.reference, c.nom, c.prenom, c.email, ...(c.enfants || [])].some((v) => v?.toLowerCase().includes(q)))
    );
  }, [commandes, filtre, recherche]);

  const stats = useMemo(() => {
    const actives = commandes.filter((c) => c.statut !== 'annulee');
    return {
      attente: commandes.filter((c) => c.statut === 'en_attente_paiement').length,
      aEnvoyer: commandes.filter((c) => c.statut === 'payee').length,
      encaisse: actives
        .filter((c) => c.statut === 'payee' || c.statut === 'envoyee')
        .reduce((s, c) => s + Number(c.total), 0),
    };
  }, [commandes]);

  return (
    <main className="bg-gray-0 min-h-screen pt-20 md:pt-25 pb-10">
      <div className="w-[90%] max-w-container mx-auto">
        {etat === 'chargement' && <p className="text-center text-gray-2">Chargement…</p>}
        {etat === 'login' && <Login onOk={charger} />}
        {etat === 'ok' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h1 className="font-display uppercase tracking-wide text-32 text-dark-1">Commandes boutique</h1>
              <div className="flex gap-1">
                <button type="button" onClick={charger} className="text-14 px-2 py-1 rounded-basic border border-gray-3 bg-white hover:border-dark-1">
                  ↻ Actualiser
                </button>
                <button
                  type="button"
                  onClick={() => exporterCsv(visibles)}
                  className="text-14 px-2 py-1 rounded-basic border border-gray-3 bg-white hover:border-dark-1"
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => copierEmails(visibles)}
                  className="text-14 px-2 py-1 rounded-basic border border-gray-3 bg-white hover:border-dark-1"
                >
                  Copier les emails
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch('/api/commandes/session', { method: 'DELETE' });
                    setCommandes([]);
                    setEtat('login');
                  }}
                  className="text-14 px-2 py-1 rounded-basic bg-dark-1 text-white hover:bg-red"
                >
                  Déconnexion
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-4">
              <div className="bg-white rounded-xl shadow-card p-3">
                <p className="text-12 uppercase tracking-wider text-gray-2">Virements en attente</p>
                <p className="font-display text-32 text-[#8a5a00]">{stats.attente}</p>
              </div>
              <div className="bg-white rounded-xl shadow-card p-3">
                <p className="text-12 uppercase tracking-wider text-gray-2">Payées, à envoyer</p>
                <p className="font-display text-32 text-blue">{stats.aEnvoyer}</p>
              </div>
              <div className="bg-white rounded-xl shadow-card p-3">
                <p className="text-12 uppercase tracking-wider text-gray-2">Total encaissé</p>
                <p className="font-display text-32 text-dark-1">{formatPrix(stats.encaisse)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1 items-center mb-3">
              {FILTRES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFiltre(f.id)}
                  className={`text-14 px-2 py-0.5 rounded-full border ${
                    filtre === f.id ? 'bg-red text-white border-red' : 'bg-white border-gray-3 hover:border-dark-1'
                  }`}
                >
                  {f.label}
                </button>
              ))}
              <input
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="Rechercher (nom, réf., email…)"
                aria-label="Rechercher une commande"
                className="ml-auto w-full sm:w-auto border border-gray-3 rounded-basic px-2 py-1 text-14 bg-white focus:outline-none focus:border-blue"
              />
            </div>

            {compteurs.length > 0 && (
              <section className="bg-white rounded-xl shadow-card p-3 mb-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h2 className="font-display uppercase tracking-wide text-20 text-dark-1">Minimums collectifs</h2>
                </div>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {compteurs
                    .map((c) => {
                      const ok = c.quantite >= c.minimum;
                      const pct = Math.min(100, Math.round((c.quantite / c.minimum) * 100));
                      return (
                        <li key={c.id} className="text-14">
                          <div className="flex justify-between">
                            <span className="font-semibold">{c.nom}</span>
                            <span className={ok ? 'text-green-700 font-semibold' : 'text-gray-2'}>
                              {c.quantite} / {c.minimum} {ok ? '✓' : ''}
                            </span>
                          </div>
                          <div className="h-1 rounded-full bg-gray-3 overflow-hidden mt-0.5">
                            <div className={`h-full ${ok ? 'bg-green-600' : 'bg-red'}`} style={{ width: `${pct}%` }} />
                          </div>
                        </li>
                      );
                    })}
                </ul>
                <p className="text-12 text-gray-2 mt-2">
                  Les packs comptent pour les deux objectifs (1 haut + 1 jogging). Si un minimum n’est pas atteint à la date
                  limite, rembourse les commandes concernées puis passe-les en « Annulée ». Les seuils se modifient dans Strapi
                  (Boutique - Objectif collectif).
                </p>
              </section>
            )}

            {info && (
              <p className="text-14 mb-2 bg-green-50 text-green-800 rounded-basic px-2 py-1 flex justify-between gap-2">
                {info}
                <button type="button" onClick={() => setInfo('')} aria-label="Fermer">
                  ✕
                </button>
              </p>
            )}
            {erreur && <p className="text-red text-14 mb-2">{erreur}</p>}

            {visibles.length === 0 ? (
              <p className="text-center text-gray-2 py-10">Aucune commande.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {visibles.map((c) => (
                  <CarteCommande key={c.id} c={c} onMaj={maj} />
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </main>
  );
}
