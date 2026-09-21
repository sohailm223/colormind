// components/FeatureWorkflow.jsx

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, FreeMode } from "swiper/modules";

import "swiper/css";
import "swiper/css/free-mode";

export default function FeatureWorkflow({
  eyebrow = "Conversion workflow",
  title,
  description,
  features = [],
  background = "bg-white/70",
}) {
  if (!features.length) return null;

  const sliderItems =
    features.length > 3 ? [...features, ...features] : features;

  return (
    <div
      className={`relative overflow-hidden rounded-[1.5rem] p-5 ${background}`}
    >
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {eyebrow && (
            <p className="text-[11px] font-black uppercase tracking-[0.18em] text-primary">
              {eyebrow}
            </p>
          )}

          {title && (
            <h2 className="mt-2 text-2xl font-medium text-slate-950">
              {title}
            </h2>
          )}
        </div>

        {description && (
          <p className="max-w-md text-sm leading-6 text-slate-600">
            {description}
          </p>
        )}
      </div>

      <Swiper
        modules={[Autoplay, FreeMode]}
        slidesPerView="auto"
        spaceBetween={18}
        loop={features.length > 3}
        speed={4200}
        allowTouchMove={false}
        freeMode={{
          enabled: true,
          momentum: false,
        }}
        autoplay={
          features.length > 3
            ? {
                delay: 0,
                disableOnInteraction: false,
              }
            : false
        }
        className="converter-feature-swiper !max-w-full !overflow-hidden"
      >
        {sliderItems.map((feature, index) => {
          const { title, description, icon: Icon } = feature;

          return (
            <SwiperSlide
              key={`${title}-${index}`}
              className="converter-feature-slide"
            >
              <div className="flex h-full min-h-36 flex-col justify-between rounded-2xl bg-[#f6f3ee] px-4 py-4">
                {Icon && (
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                )}

                <div>
                  <h3 className="mt-4 text-base font-medium text-slate-950">
                    {title}
                  </h3>

                  {description && (
                    <p className="mt-2 text-sm leading-5 text-slate-600">
                      {description}
                    </p>
                  )}
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
}