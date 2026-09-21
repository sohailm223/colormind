import { defineArrayMember, defineField, defineType } from "sanity";

const levels = ["Beginner", "Intermediate", "Advanced"];

export default defineType({
  name: "proTip",
  title: "Pro Tip",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required().min(6).max(120),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 120 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "reference",
      to: [{ type: "proTipCategory" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "level",
      title: "Level",
      type: "string",
      options: {
        list: levels.map((level) => ({ title: level, value: level })),
        layout: "radio",
      },
      initialValue: "Beginner",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "summary",
      title: "Summary",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().min(20).max(240),
    }),
    defineField({
      name: "code",
      title: "Copy-ready Code",
      type: "text",
      rows: 10,
      validation: (Rule) => Rule.max(4000),
    }),
    defineField({
      name: "why",
      title: "Why This Matters",
      type: "array",
      of: [defineArrayMember({ type: "text", rows: 3 })],
      validation: (Rule) => Rule.min(1).max(6),
    }),
    defineField({
      name: "platformTips",
      title: "Platform Notes",
      type: "array",
      of: [defineArrayMember({ type: "text", rows: 3 })],
      validation: (Rule) => Rule.min(1).max(6),
    }),
    defineField({
      name: "sortOrder",
      title: "Sort Order",
      type: "number",
      initialValue: 100,
    }),
    defineField({
      name: "publishedAt",
      title: "Published At",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "object",
      options: { collapsible: true, collapsed: true },
      fields: [
        defineField({
          name: "metaTitle",
          title: "Meta Title",
          type: "string",
          validation: (Rule) => Rule.max(120),
        }),
        defineField({
          name: "metaDescription",
          title: "Meta Description",
          type: "text",
          rows: 3,
          validation: (Rule) => Rule.max(220),
        }),
        defineField({
          name: "focusKeyword",
          title: "Focus Keyword",
          type: "string",
          validation: (Rule) => Rule.max(80),
        }),
        defineField({
          name: "tags",
          title: "Tags",
          type: "array",
          of: [{ type: "string" }],
          options: { layout: "tags" },
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: "title",
      category: "category.name",
      level: "level",
    },
    prepare({ title, category, level }) {
      return {
        title,
        subtitle: `${category || "Uncategorized"} / ${level || "Level not set"}`,
      };
    },
  },
});
