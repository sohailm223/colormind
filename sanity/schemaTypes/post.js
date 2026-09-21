import { defineArrayMember, defineField, defineType } from "sanity";
import { LIVE_TOOLS } from "../../data/tools";

const bodyStyles = [
  { title: "Normal", value: "normal" },
  { title: "Heading 2", value: "h2" },
  { title: "Heading 3", value: "h3" },
  { title: "Quote", value: "blockquote" },
];

const toolOptions = LIVE_TOOLS.map((tool) => ({
  title: tool.name,
  value: tool.slug,
}));

export default defineType({
  name: "post",
  title: "Post",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required().min(8).max(120),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 120 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "excerpt",
      title: "Excerpt",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().min(20).max(220),
    }),
    defineField({
      name: "featuredImage",
      title: "Featured Image",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alt text",
          type: "string",
          validation: (Rule) => Rule.required().max(120),
        }),
      ],
      validation: (Rule) =>
        Rule.required().custom((value) => {
          if (!value) return "Featured image is required";
          const ref = value?.asset?._ref || value?.asset?._id;
          return ref ? true : "Please upload a valid image file";
        }),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "category" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "author",
      title: "Author",
      type: "reference",
      to: [{ type: "author" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "publishedAt",
      title: "Published At",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "readingTime",
      title: "Reading Time (minutes)",
      type: "number",
      validation: (Rule) => Rule.required().min(1).max(45),
      initialValue: 5,
    }),
    defineField({
      name: "selectedTool",
      title: "Selected Tool",
      type: "string",
      description: "Choose one live tool. The site will auto-use its name, summary, and link.",
      options: {
        list: toolOptions,
        layout: "dropdown",
      },
      initialValue: "image-optimizer",
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "object",
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({
          name: "canonicalUrl",
          title: "Canonical URL",
          type: "string",
          description: "Use a relative path like /blog/my-post or a full https URL.",
          validation: (Rule) =>
            Rule.custom((value) => {
              if (!value) return true;
              return value.startsWith("/") || value.startsWith("https://") || value.startsWith("http://")
                ? true
                : "Use a relative path starting with / or a full URL.";
            }),
        }),
        defineField({
          name: "tags",
          title: "Tags",
          type: "array",
          of: [{ type: "string" }],
          options: { layout: "tags" },
        }),
        defineField({
          name: "focusKeyword",
          title: "Focus Keyword",
          type: "string",
          validation: (Rule) => Rule.max(80),
        }),
        defineField({
          name: "metaDescription",
          title: "Meta Description",
          type: "text",
          rows: 3,
          validation: (Rule) => Rule.max(220),
        }),
        defineField({
          name: "openGraph",
          title: "Open Graph",
          type: "object",
          options: { collapsible: true, collapsed: true },
          fields: [
            defineField({
              name: "title",
              title: "OG Title",
              type: "string",
              validation: (Rule) => Rule.max(120),
            }),
            defineField({
              name: "description",
              title: "OG Description",
              type: "text",
              rows: 3,
              validation: (Rule) => Rule.max(220),
            }),
            defineField({
              name: "image",
              title: "OG Image",
              type: "image",
              options: { hotspot: true },
              fields: [
                defineField({
                  name: "alt",
                  title: "Alt text",
                  type: "string",
                }),
              ],
            }),
          ],
        }),
        defineField({
          name: "twitter",
          title: "Twitter / X",
          type: "object",
          options: { collapsible: true, collapsed: true },
          fields: [
            defineField({
              name: "title",
              title: "Twitter Title",
              type: "string",
              validation: (Rule) => Rule.max(120),
            }),
            defineField({
              name: "description",
              title: "Twitter Description",
              type: "text",
              rows: 3,
              validation: (Rule) => Rule.max(220),
            }),
            defineField({
              name: "image",
              title: "Twitter Image",
              type: "image",
              options: { hotspot: true },
              fields: [
                defineField({
                  name: "alt",
                  title: "Alt text",
                  type: "string",
                }),
              ],
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "faqs",
      title: "FAQ Schema",
      type: "array",
      description: "Optional FAQ entries used for FAQPage JSON-LD on the blog post.",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "question",
              title: "Question",
              type: "string",
              validation: (Rule) => Rule.required().max(160),
            }),
            defineField({
              name: "answer",
              title: "Answer",
              type: "text",
              rows: 4,
              validation: (Rule) => Rule.required().max(800),
            }),
          ],
          preview: {
            select: {
              title: "question",
              subtitle: "answer",
            },
          },
        }),
      ],
    }),
    defineField({
      name: "contentSource",
      title: "Article Content Source",
      type: "string",
      initialValue: "sanity",
      options: {
        layout: "radio",
        list: [
          { title: "Sanity editor", value: "sanity" },
          { title: "Code component", value: "code" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "body",
      title: "Body Content",
      type: "array",
      hidden: ({ document }) => document?.contentSource === "code",
      of: [
        defineArrayMember({
          type: "block",
          styles: bodyStyles,
          lists: [{ title: "Bullet", value: "bullet" }],
          marks: {
            decorators: [
              { title: "Strong", value: "strong" },
              { title: "Emphasis", value: "em" },
            ],
            annotations: [
              defineField({
                name: "link",
                title: "Link",
                type: "object",
                fields: [
                  defineField({
                    name: "href",
                    title: "URL",
                    type: "url",
                    validation: (Rule) => Rule.uri({ allowRelative: true }),
                  }),
                ],
              }),
            ],
          },
        }),
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Alt text",
              type: "string",
            }),
            defineField({
              name: "caption",
              title: "Caption",
              type: "string",
            }),
          ],
        }),
        defineArrayMember({
          name: "htmlContent",
          title: "Raw HTML",
          type: "object",
          fields: [
            defineField({
              name: "html",
              title: "HTML",
              type: "text",
              rows: 12,
              description: "Paste trusted HTML that should render inside the article body.",
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: {
              html: "html",
            },
            prepare({ html }) {
              const text = html?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
              return {
                title: "Raw HTML",
                subtitle: text || "Custom article markup",
              };
            },
          },
        }),
      ],
      validation: (Rule) =>
        Rule.custom((value, context) => {
          if (context.document?.contentSource === "code") return true;
          return Array.isArray(value) && value.length > 0
            ? true
            : "Add article content or select Code component as the content source.";
        }),
    }),
  ],
  preview: {
    select: {
      title: "title",
      media: "featuredImage",
      category: "category.title",
      author: "author.name",
    },
    prepare(selection) {
      const { title, media, category, author } = selection;
      return {
        title,
        media,
        subtitle: `${category || "Uncategorized"} · ${author || "Unknown author"}`,
      };
    },
  },
});
