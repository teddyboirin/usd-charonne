import { NextResponse } from 'next/server';
import { estConnecte, strapiBoutique } from '@/helpers/shopServer';

export async function POST() {
  if (!estConnecte()) return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  const res = await strapiBoutique('/demander-paiement', { method: 'POST', body: '{}' }).catch(() => null);
  if (!res?.ok) return NextResponse.json({ error: 'Action impossible.' }, { status: 502 });
  return NextResponse.json(await res.json());
}
