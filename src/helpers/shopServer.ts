import { createHash } from 'crypto';
import { cookies } from 'next/headers';

export const ORDERS_COOKIE = 'usdc_commandes';

/** Mot de passe de la page /commandes. */
export const ORDERS_PASSWORD = 'teddy-console';

/** Clé partagée avec Strapi (back/config/boutique.js) : doit être identique des deux côtés. */
const SHOP_SECRET = 'a2f92b8216a0d4d7977714175b194131f87488e3f534acaddfcb60ccfb54ad29';

const backend = () => (process.env.NEXT_PUBLIC_BACKEND_API || '').replace(/\/$/, '');

/** Appel serveur -> Strapi avec le secret partagé (jamais exposé au navigateur). */
export async function strapiBoutique(path: string, init: RequestInit = {}) {
  return fetch(`${backend()}/boutique${path}`, {
    ...init,
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      'x-shop-secret': SHOP_SECRET,
      ...(init.headers || {}),
    },
  });
}

/** Jeton de session dérivé du mot de passe : change si le mot de passe change. */
export function jetonSession() {
  return createHash('sha256')
    .update(`${ORDERS_PASSWORD}|${SHOP_SECRET}`)
    .digest('hex');
}

export function estConnecte() {
  return cookies().get(ORDERS_COOKIE)?.value === jetonSession();
}
