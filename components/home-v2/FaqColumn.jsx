/* ------------------------------------------------------------------ *
 * Questions.
 *
 * Native <details> — keyboard and screen-reader support for free, and the
 * answers still work with JavaScript off. What is new: every question is
 * numbered, the marker is a drawn plus that turns into a minus, the accent
 * bar grows down the open row, and the list breaks into two columns on wide
 * screens so seven questions read as a spread rather than a stack.
 * ------------------------------------------------------------------ */

export default function FaqColumn({ faqs = [], columns = 1 }) {
  if (!faqs.length) return null;

  return (
    <div className={columns === 2 ? "grid gap-x-14 gap-y-1 lg:grid-cols-2" : ""}>
      {faqs.map((faq, index) => (
        <details key={faq.question} className="v2-faq group">
          <summary className="v2-faq-summary">
            <span aria-hidden="true" className="v2-faq-index">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="v2-faq-question">{faq.question}</span>
            <span aria-hidden="true" className="v2-faq-marker" />
          </summary>

          <div className="v2-faq-body">
            <p className="v2-faq-answer">{faq.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
