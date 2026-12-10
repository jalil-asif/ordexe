"use client";

import { Children, type ReactNode } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, FreeMode } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/free-mode";

/** The sliding row. The cards in it are rendered by the server and passed in. */
export function RelatedCarousel({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      <Swiper
        modules={[Navigation, FreeMode]}
        spaceBetween={16}
        slidesPerView={2}
        freeMode={true}
        navigation={true}
        breakpoints={{
          640: { slidesPerView: 3, spaceBetween: 16 },
          768: { slidesPerView: 4, spaceBetween: 16 },
        }}
        className="pb-4 px-0.5!"
      >
        {Children.map(children, (card) => (
          <SwiperSlide className="h-auto! flex">
            <div className="w-full">{card}</div>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
