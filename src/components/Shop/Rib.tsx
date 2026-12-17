'use client';
import { useState } from 'react';
import { BIC, IBAN, TITULAIRE } from '@/helpers/shop';

export function CopyField({ label, value, big, copie: aCopier }: { label: string; value: string; big?: boolean; copie?: string }) {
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
          navigator.clipboard?.writeText(aCopier ?? value);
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

/** Coordonnées bancaires complètes (bénéficiaire, IBAN, BIC), copiables. */
export default function Rib() {
  return (
    <div className="flex flex-col gap-1">
      <CopyField label="Bénéficiaire" value={TITULAIRE} />
      <CopyField label="IBAN" value={IBAN} copie={IBAN.replace(/\s/g, '')} />
      <CopyField label="BIC" value={BIC} />
    </div>
  );
}
