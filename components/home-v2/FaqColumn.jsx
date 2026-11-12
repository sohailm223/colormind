"use client";

import { useMemo, useState } from "react";

const FALLBACK_CATEGORY = "General";

export default function FaqColumn({ faqs = [], columns = 1 }) {
  const categories = useMemo(
    () => [...new Set(faqs.map((faq) => faq.category || FALLBACK_CATEGORY))],
    [faqs],
  );
  const [activeCategory, setActiveCategory] = useState(categories[0] || FALLBACK_CATEGORY);
  const [openQuestion, setOpenQuestion] = useState("");
  const visibleFaqs = faqs.filter(
    (faq) => (faq.category || FALLBACK_CATEGORY) === activeCategory,
  );

  if (!faqs.length) return null;

  return (
    <div className="v2-faq-shell">
      <div className="v2-faq-tabs" role="tablist" aria-label="FAQ topics">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={activeCategory === category}
            aria-controls="homepage-faq-panel"
            onClick={() => {
              setActiveCategory(category);
              setOpenQuestion("");
            }}
            className="v2-faq-tab"
          >
            {category}
          </button>
        ))}
      </div>

      <div id="homepage-faq-panel" role="tabpanel" aria-label={`${activeCategory} questions`} className={columns === 2 ? "v2-faq-grid" : ""}>
        {visibleFaqs.map((faq) => (
          <details
            key={faq.question}
            className="v2-faq group"
            open={openQuestion === faq.question}
            onToggle={(event) => {
              if (event.currentTarget.open) setOpenQuestion(faq.question);
              else if (openQuestion === faq.question) setOpenQuestion("");
            }}
          >
            <summary className="v2-faq-summary">
              <span className="v2-faq-question">{faq.question}</span>
              <span aria-hidden="true" className="v2-faq-marker" />
            </summary>

            <div className="v2-faq-body">
              <p className="v2-faq-answer">{faq.answer}</p>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
