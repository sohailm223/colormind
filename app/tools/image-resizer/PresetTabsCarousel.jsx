"use client";

import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

/**
 * PresetTabsCarousel
 * Props:
 * - size: { width, height }           // current selected size
 * - setSize: fn                       // setter to change size
 * - presets?: array (optional)        // optional custom presets
 *
 * Drop this file into your project and import where needed.
 */

const DEFAULT_PRESETS = [
  // Social
  { name: "Instagram Post", width: 1080, height: 1080, category: "Social" },
  { name: "Instagram Story", width: 1080, height: 1920, category: "Social" },
  { name: "Instagram Portrait", width: 1080, height: 1350, category: "Social" },
  { name: "FB Cover", width: 1640, height: 664, category: "Social" },
  { name: "FB Event", width: 1920, height: 1080, category: "Social" },
  { name: "FB Group", width: 1640, height: 856, category: "Social" },
  { name: "YouTube Thumbnail", width: 1280, height: 720, category: "Social" },
  { name: "Twitter Header", width: 1500, height: 500, category: "Social" },
  { name: "Twitter Profile", width: 400, height: 400, category: "Social" },

  // Screens
  { name: "YouTube Cover", width: 2560, height: 1440, category: "Screens" },
  { name: "HD (1280×720)", width: 1280, height: 720, category: "Screens" },
  { name: "Full HD (1920×1080)", width: 1920, height: 1080, category: "Screens" },
  { name: "2K (2048×1080)", width: 2048, height: 1080, category: "Screens" },
  { name: "UHD (3840×2160)", width: 3840, height: 2160, category: "Screens" },

  // Ads
  { name: "Mobile Leaderboard", width: 320, height: 50, category: "Ads" },
  { name: "Large Mobile", width: 320, height: 100, category: "Ads" },
  { name: "Banner", width: 468, height: 60, category: "Ads" },
  { name: "Leaderboard", width: 728, height: 90, category: "Ads" },
  { name: "Billboard", width: 970, height: 250, category: "Ads" },
];

export default function PresetTabsCarousel({
  size,
  setSize,
  presets = DEFAULT_PRESETS,
}) {
  const categories = ["Social", "Screens", "Ads"];
  const grouped = categories.reduce((acc, cat) => {
    acc[cat] = presets.filter((p) => p.category === cat);
    return acc;
  }, {});

  const [active, setActive] = React.useState(categories[0] || "");

  return (
    <div className="w-full">
      {/* Tabs */}
      <div className="flex items-center gap-2 mb-4">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActive(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              active === cat
                ? "bg-[#314B6E] text-slate-950 shadow-lg"
                : "text-gray-300 hover:bg-gray-700/40 bg-gray-800/30"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Carousel */}
      <div className="relative preset-carousel">
        <Swiper
          modules={[Navigation, Pagination]}
        //   navigation
        //   pagination={{ clickable: true }}
          spaceBetween={7}
          loop
          slidesPerView={2.5}
          breakpoints={{
            320: { slidesPerView: 1.2 },
            640: { slidesPerView: 2.2 },
            1024: { slidesPerView: 2.2 },
            1280: { slidesPerView: 2.2 },
          }}
          className="pb-10"
        >
          {(grouped[active] || []).map((preset) => {
            const maxPreviewSize = 100;
            const ratio = preset.width / preset.height;

            const scaledWidth =
              ratio >= 1 ? maxPreviewSize : Math.round(maxPreviewSize * ratio);

            const scaledHeight =
              ratio >= 1 ? Math.round(maxPreviewSize / ratio) : maxPreviewSize;

            const isActive =
              size?.width === preset.width && size?.height === preset.height;

            return (
              <SwiperSlide key={preset.name}>
                <button
                  onClick={() => setSize({ width: preset.width, height: preset.height })}
                  className={`group w-full text-center p-2 rounded-xl transition-all  ${
                    isActive
                      ? "bg-[#314B6E] text-slate-950"
                      : "text-gray-300 hover:bg-gray-700/60 "
                  }`}
                >
                  <div className="mb-3 flex items-center justify-center rounded-md h-[100px]">
                    <span
                      className={`block rounded transition-all ${
                        isActive ? "bg-[#8197AC]" : "bg-[#8197AC]"
                      }`}
                      style={{
                        width: `${scaledWidth}px`,
                        height: `${scaledHeight}px`,
                      }}
                    />
                  </div>

                  <div>
                    <div className="font-semibold text-sm text-[#B2DAD4] mb-1">
                      {preset.name}
                    </div>
                    <div className="text-xs opacity-60">
                      {preset.width} × {preset.height}
                    </div>
                  </div>
                </button>
              </SwiperSlide>
            );
          })}

          {/* Keep layout stable when empty */}
          {(grouped[active] || []).length === 0 && (
            <SwiperSlide>
              <div className="p-4 text-sm text-gray-400 bg-gray-800/30 rounded-xl border border-gray-700/50">
                No templates available
              </div>
            </SwiperSlide>
          )}
        </Swiper>
      </div>

      {/* Custom CSS for Swiper Navigation & Pagination */}
      <style jsx global>{`
        .preset-carousel .swiper-button-next,
        .preset-carousel .swiper-button-prev {
          color: #B2DAD4;
          background: rgba(13, 20, 28, 0.8);
          width: 36px;
          height: 36px;
          border-radius: 8px;
          border: 1px solid rgba(129, 151, 172, 0.3);
          backdrop-filter: blur(8px);
        }

        .preset-carousel .swiper-button-next:after,
        .preset-carousel .swiper-button-prev:after {
          font-size: 16px;
          font-weight: bold;
        }

        .preset-carousel .swiper-button-next:hover,
        .preset-carousel .swiper-button-prev:hover {
          background: rgba(49, 75, 110, 0.9);
          border-color: #314B6E;
        }

        .preset-carousel .swiper-button-disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }

        .preset-carousel .swiper-pagination-bullet {
          background: #8197AC;
          opacity: 0.4;
          width: 8px;
          height: 8px;
        }

        .preset-carousel .swiper-pagination-bullet-active {
          background: #B2DAD4;
          opacity: 1;
          width: 24px;
          border-radius: 4px;
        }
      `}</style>
    </div>
  );
}