import { NextResponse } from 'next/server';
import { strapiBoutique } from '@/helpers/shopServer';

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Requête invalide.' }, { status: 400 });
  }
  try {
    const res = await strapiBoutique('/commandes', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      const message =
        res.status === 400 && json?.error?.message
          ? json.error.message
          : 'La commande n’a pas pu être enregistrée. Réessaie dans un instant.';
      return NextResponse.json({ error: message }, { status: res.status === 400 ? 400 : 502 });
    }
    return NextResponse.json(json);
  } catch {
    return NextResponse.json(
      { error: 'Service indisponible. Réessaie dans un instant.' },
      { status: 502 }
    );
  }
}
