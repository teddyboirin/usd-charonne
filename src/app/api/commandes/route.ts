import { NextResponse } from 'next/server';
import { estConnecte, strapiBoutique } from '@/helpers/shopServer';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!estConnecte()) return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  const res = await strapiBoutique('/commandes').catch(() => null);
  if (!res?.ok) return NextResponse.json({ error: 'Impossible de charger les commandes.' }, { status: 502 });
  return NextResponse.json(await res.json());
}
