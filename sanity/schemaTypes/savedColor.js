const savedColor = {
  name: "savedColor",
  title: "Saved Color",
  type: "document",
  fields: [
    { name: "userId", title: "Clerk User ID", type: "string", validation: (Rule) => Rule.required() },
    { name: "hex", title: "HEX", type: "string", validation: (Rule) => Rule.required() },
    { name: "websiteHost", title: "Website Host", type: "string" },
    { name: "websiteUrl", title: "Website URL", type: "url" },
    { name: "favorite", title: "Favourite", type: "boolean", initialValue: false },
    { name: "source", title: "Source", type: "string", initialValue: "Extension" },
    { name: "createdAt", title: "Created At", type: "datetime" },
    { name: "updatedAt", title: "Updated At", type: "datetime" },
  ],
  preview: {
    select: { title: "hex", subtitle: "websiteHost", favorite: "favorite" },
    prepare({ title, subtitle, favorite }) {
      return {
        title: `${favorite ? "Favourite - " : ""}${title || "Saved color"}`,
        subtitle: subtitle || "No website",
      };
    },
  },
};

export default savedColor;
