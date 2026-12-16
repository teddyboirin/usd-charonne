'use client';
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Keyboard, Pagination } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';
import 'swiper/css';
import 'swiper/css/pagination';
import ProductVisual from './ProductVisual';

type Props = {
  nom: string;
  photos: string[];
  badge?: React.ReactNode;
};

const fleche =
  'absolute top-1/2 -translate-y-1/2 z-10 w-4.5 h-4.5 rounded-full bg-white/95 shadow-card text-dark-1 text-20 leading-none flex items-center justify-center transition-all hover:bg-red hover:text-white disabled:opacity-0 disabled:pointer-events-none md:opacity-0 group-hover:opacity-100';

/** Slider des photos d'un produit (glisser au doigt, flèches, vignettes). */
export default function ProductGallery({ nom, photos, badge }: Props) {
  const [swiper, setSwiper] = useState<SwiperType | null>(null);
  const [index, setIndex] = useState(0);
  const total = photos.length;

  if (total <= 1) {
    return (
      <div className="relative aspect-square bg-gray-0 overflow-hidden">
        <ProductVisual photo={photos[0] || null} nom={nom} />
        {badge}
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-square bg-gray-0 overflow-hidden boutique-slider">
        <Swiper
          modules={[Pagination, Keyboard]}
          onSwiper={setSwiper}
          onSlideChange={(s) => setIndex(s.activeIndex)}
          pagination={{ clickable: true }}
          keyboard={{ enabled: true, onlyInViewport: true }}
          grabCursor
          speed={450}
          className="w-full h-full"
        >
          {photos.map((src, i) => (
            <SwiperSlide key={src}>
              <img
                src={src}
                alt={`${nom} — vue ${i + 1} sur ${total}`}
                loading={i === 0 ? 'eager' : 'lazy'}
                draggable={false}
                className="w-full h-full object-cover select-none"
              />
            </SwiperSlide>
          ))}
        </Swiper>
        {badge && <div className="absolute inset-0 z-10 pointer-events-none">{badge}</div>}
        <button
          type="button"
          aria-label="Photo précédente"
          disabled={index === 0}
          onClick={() => swiper?.slidePrev()}
          className={`${fleche} left-1.5`}
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="Photo suivante"
          disabled={index === total - 1}
          onClick={() => swiper?.slideNext()}
          className={`${fleche} right-1.5`}
        >
          ›
        </button>
      </div>

      <div className="flex gap-1 px-3 pt-2" role="tablist" aria-label={`Photos de ${nom}`}>
        {photos.map((src, i) => (
          <button
            key={src}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Photo ${i + 1} sur ${total}`}
            onClick={() => swiper?.slideTo(i)}
            className={`relative w-7 h-7 rounded-basic overflow-hidden bg-gray-0 border-2 transition-colors ${
              i === index ? 'border-red' : 'border-transparent hover:border-gray-5'
            }`}
          >
            <img src={src} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
