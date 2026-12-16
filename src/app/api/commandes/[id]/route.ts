import { NextResponse } from 'next/server';
import { estConnecte, strapiBoutique } from '@/helpers/shopServer';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  if (!estConnecte()) return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  if (!/^\d+$/.test(params.id)) return NextResponse.json({ error: 'Commande inconnue.' }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const res = await strapiBoutique(`/commandes/${params.id}`, {
    method: 'PUT',
    body: JSON.stringify({ statut: body.statut, note: body.note }),
  }).catch(() => null);
  if (!res?.ok) return NextResponse.json({ error: 'Mise à jour impossible.' }, { status: 502 });
  return NextResponse.json(await res.json());
}
