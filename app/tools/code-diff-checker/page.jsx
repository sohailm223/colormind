import CodeDiffChecker from "@/components/CodeDiffChecker";
import { TOOL_SEO } from "@/data/toolSeo";

export default function CodeDiffCheckerPage() {
  const seo = TOOL_SEO["code-diff-checker"];

  return (
    <>
      <CodeDiffChecker />
      <section className="sr-only" aria-label="Code Diff Checker guide">
        <h1>{seo.title}</h1>
        <p>{seo.intro}</p>
        {seo.sections.map((section) => (
          <article key={section.heading}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </article>
        ))}
        {seo.faqs.map((faq) => (
          <article key={faq.question}>
            <h2>{faq.question}</h2>
            <p>{faq.answer}</p>
          </article>
        ))}
      </section>
    </>
  );
}
