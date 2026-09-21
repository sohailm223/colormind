"use client";

import { Quote, ShieldCheck, Star } from "lucide-react";
import SectionHeading from "@/components/ui/section-heading";

function TestimonialCard({ item, featured = false }) {
  return (
    <article
      className={`group relative h-full overflow-hidden rounded-xl bg-white/76 p-5 transition duration-300 hover:-translate-y-1 hover:bg-white ${
        featured ? "md:p-7" : ""
      }`}
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#eef2e8] text-primary">
          <Quote className="h-4 w-4" />
        </span>
        <span className="flex items-center gap-1 text-primary">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star key={index} className="h-3.5 w-3.5 fill-current" />
          ))}
        </span>
      </div>
      <p className={`${featured ? "text-xl md:text-2xl" : "text-base"} font-medium leading-relaxed text-slate-950`}>
        &quot;{item.quote}&quot;
      </p>
      <div className="mt-7 flex items-center gap-3 pt-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--brand-primary-ink)] text-xs font-semibold text-white">
          {item.initials}
        </span>
        <span>
          <span className="block text-sm font-semibold text-slate-950">{item.name}</span>
          <span className="mt-0.5 block text-xs text-slate-500">{item.role}</span>
        </span>
      </div>
    </article>
  );
}

export default function HomeTestimonialsSlider({
  testimonials,
  fullBleed = false,
  className = "",
}) {
  const firstRow = testimonials.filter((_, index) => index % 2 === 0);
  const secondRow = testimonials.filter((_, index) => index % 2 === 1);
  const rows = [
    { items: firstRow, direction: "ltr" },
    { items: secondRow, direction: "rtl" },
  ];

  return (
    <section
      className={`relative overflow-hidden py-20 md:py-28 ${
        fullBleed ? "w-screen [margin-left:calc(50%_-_50vw)]" : "w-full"
      } ${className}`}
    >
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Verified Community Feedback"
            icon={ShieldCheck}
            title="Useful enough {{to keep open.}}"
          />
          <p className="max-w-md text-base leading-relaxed text-slate-600 md:text-right">
            Practical feedback from developers, designers, and creators who rely on ColorMind for daily asset, color, and security tasks.
          </p>
        </div>
      </div>

      <div className="mt-12 space-y-5 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="testimonial-marquee-row">
            <div className={`testimonial-marquee-track ${row.direction === "ltr" ? "is-ltr" : "is-rtl"}`}>
              {[...row.items, ...row.items].map((item, itemIndex) => (
                <div
                  key={`${item.name}-${itemIndex}`}
                  className="testimonial-marquee-card"
                >
                  <TestimonialCard item={item} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <style jsx>{`
        .testimonial-marquee-row {
          overflow: hidden;
        }

        .testimonial-marquee-track {
          display: flex;
          width: max-content;
          gap: 1.25rem;
          will-change: transform;
          animation-duration: 42s;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }

        .testimonial-marquee-row:hover .testimonial-marquee-track {
          animation-play-state: paused;
        }

        .testimonial-marquee-track.is-rtl {
          animation-name: testimonial-rtl;
        }

        .testimonial-marquee-track.is-ltr {
          animation-name: testimonial-ltr;
        }

        .testimonial-marquee-card {
          width: min(82vw, 390px);
          flex: 0 0 auto;
        }

        @keyframes testimonial-rtl {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(calc(-50% - 0.625rem));
          }
        }

        @keyframes testimonial-ltr {
          from {
            transform: translateX(calc(-50% - 0.625rem));
          }
          to {
            transform: translateX(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .testimonial-marquee-track {
            animation: none;
            transform: none;
          }
        }
      `}</style>
    </section>
  );
}
