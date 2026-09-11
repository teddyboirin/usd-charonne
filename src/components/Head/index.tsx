'use client';
import { Autoplay, Keyboard, Pagination, Navigation } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/effect-fade';
import 'swiper/css/pagination';
import SliderItem from './item';
import { getSliderPhotoUrl } from '@/helpers/utils';

const FALLBACK_SLIDE = {
  title: 'USD Charonne',
  desc: 'Club de basket — Paris 20e · Pré-National',
  img: '/assets/bg-head.jpg',
  button: {
    value: 'Nous rejoindre',
    link: '/nous-rejoindre',
  } as const,
};

export default function Head({ data }) {
  const slides =
    data?.data?.length > 0
      ? data.data.map((item) => ({
          title: item.attributes.titre || FALLBACK_SLIDE.title,
          desc: item.attributes.sous_titre || FALLBACK_SLIDE.desc,
          img: getSliderPhotoUrl(item.attributes.photo),
          button: item.attributes.button
            ? {
                value: item.attributes.button_content || 'En savoir plus',
                link: item.attributes.lien || '/nous-rejoindre',
              }
            : ({
                value: 'Nous rejoindre',
                link: '/nous-rejoindre',
              } as const),
        }))
      : [FALLBACK_SLIDE];

  const hasMultiple = slides.length > 1;

  return (
    <Swiper
      slidesPerView={1}
      spaceBetween={0}
      effect={'fade'}
      keyboard={{
        enabled: true,
      }}
      pagination={hasMultiple ? { clickable: true } : false}
      autoplay={
        hasMultiple
          ? {
              delay: 5000,
              disableOnInteraction: false,
            }
          : false
      }
      modules={[EffectFade, Autoplay, Keyboard, Pagination, Navigation]}
    >
      {slides.map((slide, index) => (
        <SwiperSlide key={index}>
          <SliderItem
            title={slide.title}
            desc={slide.desc}
            img={slide.img}
            button={slide.button}
          />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
