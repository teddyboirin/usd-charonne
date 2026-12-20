import BasicHead from '@/components/BasicHead';
import Shop from '@/components/Shop';
import { fetcher, resolveMediaUrl } from '@/helpers/utils';
import { strapiBoutique } from '@/helpers/shopServer';
import { CATALOGUE_PAR_DEFAUT, variantesParDefaut, visuelsParDefaut, type Objectif, type Produit } from '@/helpers/shop';

export const metadata = {
  title: 'Boutique | USD Charonne',
  description: 'Commande les tenues officielles du club USD Charonne.',
};

export default async function Boutique() {
  const data = await fetcher('/produits?sort[0]=ordre:asc&sort[1]=id:asc&populate[0]=photo&populate[1]=galerie&pagination[pageSize]=100', {
    next: { revalidate: 60 },
  });

  // Objectifs collectifs et leur avancement (un pack compte pour deux objectifs)
  let objectifs: (Objectif & { produits: number[] })[] = [];
  try {
    const res = await strapiBoutique('/compteurs');
    if (res.ok) objectifs = (await res.json()).data || [];
  } catch {
    /* Strapi indisponible : pas d'objectifs */
  }
  const objectifsDe = (id: number): Objectif[] =>
    objectifs
      .filter((o) => o.produits.includes(id))
      .map(({ id: oid, nom, minimum, quantite }) => ({ id: oid, nom, minimum, quantite }));

  const urlMedia = (m) => {
    const a = m?.attributes;
    const url = a?.formats?.large?.url || a?.formats?.medium?.url || a?.url;
    return url ? resolveMediaUrl(url) : null;
  };

  const depuisStrapi: Produit[] = (data?.data || []).map((item) => {
    const principale = urlMedia(item.attributes.photo?.data);
    const galerie = (item.attributes.galerie?.data || []).map(urlMedia).filter(Boolean) as string[];
    const strapi = [principale, ...galerie].filter(Boolean) as string[];
    // Photos Strapi en priorité ; sinon les visuels fournis avec le site
    const photos = strapi.length ? strapi : visuelsParDefaut(item.attributes.nom);
    return {
      id: item.id,
      nom: item.attributes.nom,
      prix: Number(item.attributes.prix),
      photo: photos[0] || null,
      photos,
      objectifs: objectifsDe(item.id),
      ...variantesParDefaut(item.attributes.nom),
    };
  });
  const produits = depuisStrapi.length ? depuisStrapi : CATALOGUE_PAR_DEFAUT;

  return (
    <>
      <BasicHead
        title="Boutique"
        image="https://images.unsplash.com/photo-1546519638-68fb1504f6cf?q=80&w=2090&auto=format&fit=crop"
      />
      <Shop produits={produits} />
    </>
  );
}
