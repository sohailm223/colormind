import Image from "next/image";
import Link from "next/link";
import { Kicker, SHELL } from "./EditorialPrimitives";

/* ------------------------------------------------------------------ *
 * From the notebook.
 *
 * The blog, set for the cover: the lead post runs as a plate with its
 * featured image duotoned into the page's accent, the rest sit in a list.
 * Posts come from the same Sanity service the front page uses, so an empty
 * or unreachable CMS just leaves the section linking out to /blog.
 * ------------------------------------------------------------------ */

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
  const [lead, ...rest] = posts.slice(0, 4);

  return (
    <section id="notebook" className="relative z-[1] scroll-mt-28 py-[var(--v2-gutter,2.6rem)]">
      <div className={SHELL}>
        <div className="grid gap-6 pb-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-end lg:gap-20">
          <div>
            <Kicker>From the notebook</Kicker>
            <h2 className="mt-5 font-heading text-[clamp(1.9rem,4.6vw,3.4rem)] font-normal leading-[1.02] tracking-[-0.025em] text-[color:var(--v2-ink)]">
              Notes, guides and{" "}
              <em className="italic text-[color:var(--v2-accent)]">long reads</em>
            </h2>
          </div>
          <p className="v2-muted max-w-[48ch] text-[15.5px] leading-[1.9] lg:pb-2">
            Image weight, colour systems, WordPress fixes and shipping faster pages — written when a job turned up
            something worth keeping.
          </p>
        </div>

        {lead ? (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16">
            <article className="group">
              <Link href={`/blog/${lead.slug}`} className="block">
                <span className="relative block aspect-[16/10] overflow-hidden rounded-[6px] bg-[color-mix(in_srgb,var(--v2-accent)_18%,var(--v2-paper))]">
                  <Image
                    src={resolveImage(lead.featuredImage)}
                    alt={lead.featuredImage?.alt || lead.title}
                    fill
                    sizes="(min-width: 1024px) 560px, 100vw"
                    className="object-cover [filter:grayscale(1)_contrast(1.05)] [mix-blend-mode:multiply] transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </span>
              </Link>

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
                <Kicker tone="sage">{lead.category?.title || "Journal"}</Kicker>
                <span aria-hidden="true" className="h-px w-8 bg-[color-mix(in_srgb,var(--v2-ink)_25%,transparent)]" />
                <span className="v2-muted font-highlight text-sm uppercase tracking-normal">
                  {formatDate(lead.publishedAt)}
                  {lead.readingTime ? ` · ${lead.readingTime} min read` : ""}
                </span>
              </div>

              <h3 className="mt-4 max-w-[26ch] font-heading text-[clamp(1.6rem,3.2vw,2.4rem)] font-normal leading-[1.08] tracking-[-0.02em] text-[color:var(--v2-ink)]">
                <Link href={`/blog/${lead.slug}`} className="transition-colors hover:text-[var(--v2-accent)]">
                  {lead.title}
                </Link>
              </h3>

              {lead.excerpt ? (
                <p className="v2-muted mt-4 max-w-[54ch] text-[15px] leading-[1.9]">{lead.excerpt}</p>
              ) : null}
            </article>

            <div>
              <ol>
                {rest.map((post) => (
                  <li key={post.slug} className="border-t border-[color-mix(in_srgb,var(--v2-ink)_12%,transparent)] first:border-t-0">
                    <Link href={`/blog/${post.slug}`} className="group grid grid-cols-[auto_minmax(0,1fr)_auto] items-baseline gap-4 py-5">
                      <span className="font-highlight text-sm uppercase tracking-normal text-[color-mix(in_srgb,var(--v2-ink)_42%,transparent)]">
                        {formatDate(post.publishedAt)}
                      </span>
                      <span>
                        <span className="block font-heading text-[clamp(1.15rem,2vw,1.5rem)] leading-[1.14] tracking-[-0.015em] text-[color:var(--v2-ink)] transition-colors group-hover:text-[var(--v2-accent)] group-hover:italic">
                          {post.title}
                        </span>
                        <span className="v2-muted mt-2 block text-[13px] leading-[1.7]">
                          {post.category?.title || "Journal"}
                          {post.readingTime ? ` · ${post.readingTime} min read` : ""}
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-[0.9rem] text-[var(--v2-accent)] opacity-0 transition-opacity group-hover:opacity-100">
                        ↗
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>

              <Link
                href="/blog"
                className="mt-6 inline-flex w-fit items-center border-b border-[color-mix(in_srgb,var(--v2-ink)_25%,transparent)] pb-1 font-highlight text-sm uppercase tracking-normal text-[color:var(--v2-ink)] transition-colors hover:border-[var(--v2-accent)] hover:text-[var(--v2-accent)]"
              >
                Read the blog
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 border-t border-[color-mix(in_srgb,var(--v2-ink)_12%,transparent)] pt-8 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <p className="v2-muted max-w-[52ch] text-[15px] leading-[1.9]">
              The blog is where the longer pieces live: image weight, colour systems, WordPress fixes and the odd
              performance teardown. Nothing scheduled, nothing syndicated — just notes worth keeping.
            </p>
            <Link
              href="/blog"
              className="inline-flex w-fit items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--v2-ink)_25%,transparent)] px-5 py-2.5 font-highlight text-sm uppercase tracking-normal text-[color:var(--v2-ink)] transition-colors hover:border-[var(--v2-accent)] hover:text-[var(--v2-accent)]"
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
