import sanitizeHtml from "sanitize-html";

const ARTICLE_HTML_OPTIONS = {
  allowedTags: [
    "a", "b", "blockquote", "br", "caption", "code", "dd", "del", "div", "dl", "dt",
    "em", "figcaption", "figure", "h2", "h3", "h4", "hr", "i", "img", "ins", "li",
    "ol", "p", "pre", "section", "small", "span", "strong", "sub", "sup", "table",
    "tbody", "td", "th", "thead", "tr", "u", "ul",
  ],
  allowedAttributes: {
    a: ["href", "title", "target", "rel"],
    img: ["src", "alt", "title", "width", "height", "loading"],
    "*": ["class"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowProtocolRelative: false,
  disallowedTagsMode: "discard",
  transformTags: {
    a: (_tagName, attributes) => {
      const safeAttributes = { ...attributes };
      if (safeAttributes.target === "_blank") {
        safeAttributes.rel = "noopener noreferrer";
      } else {
        delete safeAttributes.target;
      }
      return { tagName: "a", attribs: safeAttributes };
    },
  },
};

/** Strip scripts, unsafe URL schemes, event handlers, and unsupported markup from CMS HTML. */
export function sanitizeCmsHtml(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  return sanitizeHtml(value, ARTICLE_HTML_OPTIONS);
}
