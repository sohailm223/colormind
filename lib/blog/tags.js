export const tagToSlug = (value = "") =>
  String(value)
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const getPostTags = (post) =>
  [
    post?.seo?.focusKeyword,
    ...(Array.isArray(post?.seo?.tags) ? post.seo.tags : []),
    post?.category?.title,
  ]
    .filter(Boolean)
    .map((value) => String(value).trim())
    .filter((value, index, values) => value && values.indexOf(value) === index);

export const getBlogTags = (posts = []) => {
  const tags = new Map();

  posts.forEach((post) => {
    getPostTags(post).forEach((label) => {
      const slug = tagToSlug(label);
      if (!slug) return;
      const existing = tags.get(slug);
      tags.set(slug, { slug, label: existing?.label || label, count: (existing?.count || 0) + 1 });
    });
  });

  return [...tags.values()].sort((a, b) => a.label.localeCompare(b.label));
};
