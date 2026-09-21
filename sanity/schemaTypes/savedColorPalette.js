const savedColorPalette = {
  name: "savedColorPalette",
  title: "Saved Color Palette",
  type: "document",
  fields: [
    {
      name: "userId",
      title: "Clerk User ID",
      type: "string",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "name",
      title: "Palette Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "websiteHost",
      title: "Website Host",
      type: "string",
    },
    {
      name: "websiteUrl",
      title: "Website URL",
      type: "url",
    },
    {
      name: "colors",
      title: "Colors",
      type: "array",
      of: [{ type: "string" }],
      validation: (Rule) => Rule.required().min(1).max(12),
    },
    {
      name: "roles",
      title: "Color Roles",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            { name: "hex", title: "HEX", type: "string" },
            { name: "label", title: "Label", type: "string" },
          ],
        },
      ],
    },
    {
      name: "source",
      title: "Source",
      type: "string",
      options: {
        list: ["Extension", "Palette Studio", "ColorLens", "Manual"],
      },
      initialValue: "Extension",
    },
    {
      name: "createdAt",
      title: "Created At",
      type: "datetime",
    },
    {
      name: "updatedAt",
      title: "Updated At",
      type: "datetime",
    },
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "websiteHost",
      colors: "colors",
    },
    prepare({ title, subtitle, colors }) {
      const count = Array.isArray(colors) ? colors.length : 0;
      return {
        title: title || "Saved palette",
        subtitle: `${subtitle || "No website"} - ${count} colors`,
      };
    },
  },
};

export default savedColorPalette;
