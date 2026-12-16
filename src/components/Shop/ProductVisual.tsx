/* eslint-disable @next/next/no-img-element */

/** Photo du produit, ou visuel de remplacement aux couleurs du club si aucune photo n'est fournie. */
export default function ProductVisual({
  photo,
  nom,
  small,
}: {
  photo: string | null;
  nom: string;
  small?: boolean;
}) {
  if (photo) {
    return (
      <img
        src={photo}
        alt={nom}
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        decoding="async"
      />
    );
  }
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue to-dark-1">
      <svg
        viewBox="0 0 64 64"
        className={small ? 'w-6 h-6' : 'w-1/2 h-1/2 opacity-90'}
        fill="none"
        stroke="white"
        strokeWidth={2}
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M24 8c2 4 5 6 8 6s6-2 8-6l12 5 8 14-9 5-4-6v30H17V26l-4 6-9-5 8-14z" />
        <path d="M32 14v12" stroke="#E10600" strokeWidth={3} strokeLinecap="round" />
      </svg>
      {!small && (
        <span className="absolute bottom-2 left-0 right-0 text-center font-display uppercase tracking-widest text-11 text-white/60">
          USD Charonne
        </span>
      )}
    </div>
  );
}
