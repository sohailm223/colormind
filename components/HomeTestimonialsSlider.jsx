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

  return (
    <div
      className={`relative mt-14 overflow-hidden py-2 ${
        fullBleed ? "w-screen [margin-left:calc(50%_-_50vw)]" : "w-full"
      } ${className}`}
    >
      <div className="space-y-5 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="overflow-hidden">
            <div className="testimonial-marquee-track">
              {row.items.map((item) => (
                <div key={item.name} className="testimonial-marquee-card">
                  <TestimonialCard item={item} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <style jsx>{`
        .testimonial-marquee-track {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }

        .testimonial-marquee-card {
          min-width: 0;
        }

        @media (min-width: 768px) {
          .testimonial-marquee-track {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
      `}</style>
    </div>
  );
}
