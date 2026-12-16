import { timingSafeEqual } from 'crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { STRAPI_CACHE_TAG } from '@/helpers/utils';

/**
 * Appelé par le webhook Strapi (Paramètres → Webhooks) à chaque création, modification,
 * publication ou suppression : vide le cache pour que le site affiche tout de suite les changements.
 * Le webhook doit envoyer l'en-tête « x-revalidate-secret » avec la valeur ci-dessous.
 */
const REVALIDATE_SECRET = 'ec67de4b5ef4d72e62ef48f013eeb059bc4b898911d01478';

const egal = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-revalidate-secret') || req.nextUrl.searchParams.get('secret') || '';
  if (!egal(secret, REVALIDATE_SECRET)) {
    return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 });
  }
  revalidateTag(STRAPI_CACHE_TAG);
  revalidatePath('/', 'layout');
  return NextResponse.json({ revalidated: true, at: new Date().toISOString() });
}
