import { defineArrayMember, defineField, defineType } from "sanity";

const bodyStyles = [
  { title: "Normal", value: "normal" },
  { title: "Heading 2", value: "h2" },
  { title: "Heading 3", value: "h3" },
  { title: "Quote", value: "blockquote" },
];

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
      name: "toolPromo",
      title: "Tool Promo Card",
      type: "object",
      fields: [
        defineField({
          name: "title",
          title: "Promo Title",
          type: "string",
          validation: (Rule) => Rule.max(60),
        }),
        defineField({
          name: "description",
          title: "Promo Description",
          type: "text",
          rows: 2,
          validation: (Rule) => Rule.max(180),
        }),
        defineField({
          name: "image",
          title: "Promo Image",
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              title: "Alt text",
              type: "string",
            }),
          ],
          validation: (Rule) =>
            Rule.custom((value) => {
              if (!value) return true;
              const ref = value?.asset?._ref || value?.asset?._id;
              return ref ? true : "Promo image must be an uploaded Sanity image";
            }),
        }),
        defineField({
          name: "buttonText",
          title: "Button Text",
          type: "string",
          validation: (Rule) => Rule.max(30),
        }),
        defineField({
          name: "buttonHref",
          title: "Button Link",
          type: "string",
          validation: (Rule) =>
            Rule.custom((value) => {
              if (!value) return true;
              return value.startsWith("/") || value.startsWith("http")
                ? true
                : "Use a relative path (/tools/image-optimizer) or full URL";
            }),
        }),
      ],
    }),
    defineField({
      name: "body",
      title: "Body Content",
      type: "array",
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
      validation: (Rule) => Rule.required().min(1),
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
