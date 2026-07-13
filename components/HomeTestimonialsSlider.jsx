"use client";

function TestimonialCard({ item }) {
  return (
    <article className="h-full rounded-[1.15rem] border border-slate-200 bg-white/85 p-5 backdrop-blur">
      <p className="text-lg font-medium leading-snug text-slate-950">
        &quot;{item.quote}&quot;
      </p>
      <div className="mt-7 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--brand-primary-ink)] text-xs font-semibold text-white">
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
    { items: firstRow, reverse: false },
    { items: secondRow, reverse: true },
  ];
  const repeatItems = (items) => [...items, ...items, ...items];

  return (
    <div
      className={`relative mt-14 overflow-hidden py-2 ${
        fullBleed ? "w-screen [margin-left:calc(50%_-_50vw)]" : "w-full"
      } ${className}`}
    >
      <div className="space-y-5 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="overflow-hidden">
            <div
              className={`testimonial-marquee-track ${
                row.reverse ? "testimonial-marquee-reverse" : ""
              }`}
            >
              {[0, 1].map((groupIndex) => (
                <div key={groupIndex} className="testimonial-marquee-group">
                  {repeatItems(row.items).map((item, index) => (
                    <div
                      key={`${groupIndex}-${item.name}-${index}`}
                      className="testimonial-marquee-card"
                    >
                      <TestimonialCard item={item} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <style jsx>{`
        .testimonial-marquee-track {
          display: flex;
          width: max-content;
          animation: testimonial-marquee 42s linear infinite;
          will-change: transform;
        }

        .testimonial-marquee-reverse {
          animation-direction: reverse;
        }

        .testimonial-marquee-group {
          display: flex;
          gap: 20px;
          padding-right: 20px;
        }

        .testimonial-marquee-card {
          width: 330px;
          flex: 0 0 auto;
        }

        @media (min-width: 768px) {
          .testimonial-marquee-card {
            width: 420px;
          }
        }

        @keyframes testimonial-marquee {
          from {
            transform: translate3d(0, 0, 0);
          }

          to {
            transform: translate3d(-50%, 0, 0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .testimonial-marquee-track {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}
