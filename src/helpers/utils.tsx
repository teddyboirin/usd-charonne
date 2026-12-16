type FetcherOptions = {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  headers: HeadersInit;
  body?: string;
};

/** Tag de cache commun à toutes les données Strapi : /api/revalidate le vide d'un coup. */
export const STRAPI_CACHE_TAG = 'strapi';

/**
 * Requête vers l'API Strapi. Par défaut, la réponse est gardée en cache 60 s au maximum
 * et taguée « strapi » pour pouvoir être invalidée instantanément depuis le webhook Strapi.
 */
export const fetcher = (url: string, options?) =>
  fetch(`${process.env.NEXT_PUBLIC_BACKEND_API}${url}`, {
    ...options,
    next: {
      revalidate: 60,
      ...options?.next,
      tags: [STRAPI_CACHE_TAG, ...(options?.next?.tags || [])],
    },
  })
  .then((res) => {
    if (res.ok && res.status !== 204) return res.json();
    if (res.ok && res.status === 204) return null;
    throw new Error('Something went wrong.');
  })
  .catch((err) => {
    console.log(err);
  }).finally(() => {
  });


  export const isDesktop = (width) => {
    if (width > 768) return true;
    return false
  };

type StrapiPhoto = {
  data?: {
    attributes?: {
      url?: string;
      formats?: {
        large?: { url?: string };
      };
    };
  } | null;
};

export const DEFAULT_HERO_IMAGE = '/assets/bg-head.jpg';
export const DEFAULT_TEAM_IMAGE =
  'https://images.unsplash.com/photo-1546519638-68fb1504f6cf?q=80&w=2090&auto=format&fit=crop';

/** Resolve relative Strapi media URLs and reject empty/invalid values. */
export function resolveMediaUrl(url?: string | null, fallback?: string): string {
  const value = typeof url === 'string' ? url.trim() : '';
  if (!value || value === 'undefined' || value === 'null') {
    return fallback || '';
  }
  if (value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/')) {
    return value;
  }
  const mediaBase = (process.env.NEXT_PUBLIC_MEDIA_URL || '').replace(/\/$/, '');
  if (mediaBase) {
    return `${mediaBase}/${value.replace(/^\//, '')}`;
  }
  return value;
}

export function getTeamPhotoUrl(photo?: StrapiPhoto): string {
  const attrs = photo?.data?.attributes;
  return resolveMediaUrl(
    attrs?.formats?.large?.url || attrs?.url,
    DEFAULT_TEAM_IMAGE
  );
}

export function getSliderPhotoUrl(photo?: StrapiPhoto): string {
  return resolveMediaUrl(photo?.data?.attributes?.url, DEFAULT_HERO_IMAGE);
}