"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Kicker, SHELL } from "./EditorialPrimitives";

/* ------------------------------------------------------------------ *
 * From the notebook — a carousel with real controls.
 *
 * Arrows and dots move the rail; swipe and trackpad still work, because
 * the movement is applied to the scroller rather than by re-rendering a
 * subset.
 *
 * That last part is the important one. Every post stays in the DOM at all
 * times and is never unmounted to show another card, so a crawler reads
 * all five titles, excerpts and featured images from the HTML. A carousel
 * that renders only the active slide would hide four fifths of this
 * section from search.
 *
 * Deliberately not Swiper, even though it is already a dependency. Swiper
 * is reachable from the converter pages but not from the homepage, and
 * pulling it in would add roughly 264 KB of shared chunks to a page whose
 * whole argument is being fast. This is about fifty lines.
 *
 * Posts come from the same service the front page uses, so an empty or
 * unreachable CMS just leaves the section linking out to /blog.
 * ------------------------------------------------------------------ */

const MAX_POSTS = 5;

const resolveImage = (image) => image?.asset?.url || image?.url || "/og-main.png";

const formatDate = (value) => {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
  } catch {
    return "";
  }
};

export default function BlogSection({ posts = [] }) {
  const items = posts.slice(0, MAX_POSTS);

  const railRef = useRef(null);
  const slideRefs = useRef([]);
  const [index, setIndex] = useState(0);
  const [perView, setPerView] = useState(3);

  const reduceMotion = () =>
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  /* How many cards are on screen, so the dots know where the end is. */
  const measure = useCallback(() => {
    const rail = railRef.current;
    if (!rail || !items.length) return;
    const first = slideRefs.current[0];
    if (!first) return;
    const slideWidth = first.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 24;
    const visible = Math.max(1, Math.round((rail.clientWidth + gap) / (slideWidth + gap)));
    setPerView(Math.min(visible, items.length));
  }, [items.length]);

  useEffect(() => {
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(measure);
    if (railRef.current) observer.observe(railRef.current);
    return () => observer.disconnect();
  }, [measure]);

  /* Keep the dots in step with a swipe or a wheel, not just the buttons. */
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return undefined;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const first = slideRefs.current[0];
        if (first) {
          const slideWidth = first.getBoundingClientRect().width;
          const gap = parseFloat(getComputedStyle(rail).columnGap) || 24;
          const step = slideWidth + gap;
          const next = Math.round(rail.scrollLeft / step);
          setIndex(Math.max(0, Math.min(next, Math.max(0, items.length - perView))));
        }
        ticking = false;
      });
    };
    rail.addEventListener("scroll", onScroll, { passive: true });
    return () => rail.removeEventListener("scroll", onScroll);
  }, [items.length, perView]);

  const goTo = useCallback(
    (next) => {
      const rail = railRef.current;
      const target = slideRefs.current[next];
      if (!rail || !target) return;
      const clamp = Math.max(0, items.length - perView);
      const safe = Math.max(0, Math.min(next, clamp));
      rail.scrollTo({
        left: target.offsetLeft - rail.offsetLeft,
        behavior: reduceMotion() ? "auto" : "smooth",
      });
      setIndex(safe);
    },
    [items.length, perView],
  );

  const lastIndex = Math.max(0, items.length - perView);
  const pageCount = lastIndex + 1;
  const atStart = index <= 0;
  const atEnd = index >= lastIndex;

  const onKeyDown = (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(Math.min(index + 1, lastIndex));
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(Math.max(index - 1, 0));
    }
  };

  const arrowClass =
    "grid h-10 w-10 place-items-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-30 border-[color-mix(in_srgb,var(--v2-ink)_20%,transparent)] text-[color:var(--v2-ink)] enabled:hover:border-[var(--v2-accent)] enabled:hover:text-[var(--v2-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--v2-accent)]";

  return (
    <section id="notebook" className="relative z-[1] scroll-mt-28 py-[var(--v2-gutter,2.6rem)]">
      <div className={SHELL}>
        <div className="grid gap-6 pb-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-20">
          <div>
            <Kicker>From the notebook</Kicker>
            <h2 className="mt-5 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[color:var(--v2-ink)]">
              Guides on image weight,{" "}
              <em className="italic text-[var(--v2-accent)]">colour and faster pages</em>
            </h2>
          </div>
          <p className="v2-muted max-w-[48ch] text-[15.5px] leading-[1.9] lg:pb-2">
            The long-form half of the site: why image weight costs you rankings, how colour systems hold together, and
            the odd performance teardown. Written when a job turned up something worth keeping.
          </p>
        </div>

        {items.length ? (
          <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Latest articles"
            onKeyDown={onKeyDown}
            tabIndex={0}
            className="rounded-[1.25rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--v2-accent)]"
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <p className="font-highlight text-[15px] uppercase tracking-[0.2em] text-[color-mix(in_srgb,var(--v2-ink)_45%,transparent)]">
                Latest articles
              </p>

              <div className="flex items-center gap-2">
                <Link
                  href="/blog"
                  className="mr-2 hidden border-b border-[color-mix(in_srgb,var(--v2-ink)_25%,transparent)] pb-0.5 font-highlight text-[15px] uppercase tracking-[0.2em] transition-colors hover:border-[var(--v2-accent)] hover:text-[var(--v2-accent)] sm:inline-block"
                >
                  All articles ↗
                </Link>
                <button type="button" className={arrowClass} onClick={() => goTo(index - 1)} disabled={atStart} aria-label="Previous articles">
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button type="button" className={arrowClass} onClick={() => goTo(index + 1)} disabled={atEnd} aria-label="Next articles">
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <ul
              ref={railRef}
              className="blog-post-rail -mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto px-5 pb-5 sm:-mx-8 sm:px-8"
              aria-live="polite"
              aria-label="Recent articles — use arrow keys to navigate"
              aria-keyshortcuts="ArrowLeft ArrowRight"
            >
              {items.map((post, i) => (
                <li
                  key={post.slug}
                  ref={(node) => {
                    slideRefs.current[i] = node;
                  }}
                  className="w-[min(340px,82vw)] shrink-0 snap-start sm:w-[min(360px,45vw)] lg:w-[calc((100%-3rem)/3)]"
                >
                  <article className="group flex h-full flex-col">
                    <Link href={`/blog/${post.slug}`} className="block" tabIndex={-1} aria-hidden="true">
                      <span className="relative block aspect-[16/10] overflow-hidden rounded-[6px] bg-[color-mix(in_srgb,var(--v2-ink)_8%,transparent)]">
                        <Image
                          src={resolveImage(post.featuredImage)}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 82vw"
                          className="object-cover transition-all duration-500 [filter:grayscale(1)_contrast(1.05)] group-hover:[filter:grayscale(0)_contrast(1)] group-hover:scale-[1.03]"
                          priority={i === 0}
                        />
                      </span>
                    </Link>

                    <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <Kicker tone="sage">{post.category?.title || "Journal"}</Kicker>
                      <span aria-hidden="true" className="h-px w-6 bg-[color-mix(in_srgb,var(--v2-ink)_25%,transparent)]" />
                      <span className="v2-muted font-highlight text-[15px] uppercase tracking-normal">
                        {formatDate(post.publishedAt)}
                        {post.readingTime ? ` · ${post.readingTime} min` : ""}
                      </span>
                    </div>

                    <h3 className="mt-3 font-heading text-[clamp(1.2rem,1.7vw,1.5rem)] font-normal leading-[1.14] tracking-[-0.015em] text-[color:var(--v2-ink)]">
                      <Link href={`/blog/${post.slug}`} className="transition-colors hover:text-[var(--v2-accent)]">
                        {post.title}
                      </Link>
                    </h3>

                    {post.excerpt ? (
                      <p className="v2-muted mt-3 line-clamp-3 text-[15px] leading-[1.75]">{post.excerpt}</p>
                    ) : null}
                  </article>
                </li>
              ))}
            </ul>

            {pageCount > 1 ? (
              <div className="mt-1 flex items-center gap-2.5">
                {Array.from({ length: pageCount }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Go to article group ${i + 1} of ${pageCount}`}
                    aria-current={i === index ? "true" : undefined}
                    className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--v2-accent)] ${
                      i === index
                        ? "w-8 bg-[var(--v2-accent)]"
                        : "w-3 bg-[color-mix(in_srgb,var(--v2-ink)_22%,transparent)] hover:bg-[color-mix(in_srgb,var(--v2-ink)_40%,transparent)]"
                    }`}
                  />
                ))}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="grid gap-6 border-t border-[color-mix(in_srgb,var(--v2-ink)_12%,transparent)] pt-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <p className="v2-muted max-w-[52ch] text-[15px] leading-[1.9]">
              The blog is where the longer pieces live: image weight, colour systems, WordPress fixes and the odd
              performance teardown. Nothing scheduled, nothing syndicated — just notes worth keeping.
            </p>
            <Link
              href="/blog"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--v2-ink)_20%,transparent)] px-5 py-3 font-highlight text-[15px] uppercase tracking-[0.2em] transition-colors hover:border-[var(--v2-accent)] hover:text-[var(--v2-accent)]"
            >
              Open the blog
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
