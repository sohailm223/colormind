import { defineField, defineType } from "sanity";

export default defineType({
  name: "colorPaletteCategory",
  title: "Color Palette Category",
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
      name: "kind",
      title: "Category Kind",
      type: "string",
      initialValue: "style",
      options: {
        list: [
          { title: "System", value: "system" },
          { title: "Style", value: "style" },
          { title: "Season", value: "season" },
          { title: "Mood", value: "mood" },
          { title: "Use Case", value: "useCase" },
        ],
      },
    }),
    defineField({
      name: "sortOrder",
      title: "Sort Order",
      type: "number",
      initialValue: 100,
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "kind" },
  },
});
