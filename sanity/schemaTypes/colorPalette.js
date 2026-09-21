import { defineField, defineType } from "sanity";

export default defineType({
  name: "colorPalette",
  title: "Color Palette",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "title", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "colors",
      title: "Colors",
      type: "array",
      of: [{ type: "string" }],
      description: "Add HEX colors like #87ae73. The display order is top to bottom.",
      validation: (Rule) => Rule.required().min(2).max(8),
    }),
    defineField({
      name: "categories",
      title: "Categories",
      type: "array",
      of: [{ type: "reference", to: [{ type: "colorPaletteCategory" }] }],
    }),
    defineField({
      name: "likes",
      title: "Likes",
      type: "number",
      initialValue: 0,
    }),
    defineField({
      name: "publishedAt",
      title: "Published At",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
    }),
  ],
  preview: {
    select: {
      title: "title",
      colors: "colors",
    },
    prepare({ title, colors }) {
      return {
        title,
        subtitle: Array.isArray(colors) ? colors.join(" / ") : "No colours",
      };
    },
  },
});
