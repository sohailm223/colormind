/* ------------------------------------------------------------------ *
 * Questions — native disclosure, no JavaScript, no borders.
 *
 * <details>/<summary> gives keyboard and screen-reader support for free, and
 * the +/- marker is drawn in CSS so nothing depends on hydration.
 * ------------------------------------------------------------------ */

export default function FaqColumn({ faqs = [] }) {
  if (!faqs.length) return null;

  return (
    <div className="space-y-2">
      {faqs.map((faq) => (
        <details key={faq.question} className="v2-faq group">
          <summary className="v2-faq-summary">
            <span className="v2-faq-question">{faq.question}</span>
            <span aria-hidden="true" className="v2-faq-marker" />
          </summary>
          <p className="v2-faq-answer">{faq.answer}</p>
        </details>
      ))}
    </div>
  );
}
