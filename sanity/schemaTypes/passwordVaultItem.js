const passwordVaultItem = {
  name: "passwordVaultItem",
  title: "ColorMind Vault Password",
  type: "document",
  fields: [
    {
      name: "userId",
      title: "Clerk User ID",
      type: "string",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "websiteName",
      title: "Website Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "websiteUrl",
      title: "Website URL",
      type: "url",
    },
    {
      name: "username",
      title: "Username / Email",
      type: "string",
    },
    {
      name: "encryptedPassword",
      title: "Encrypted Password",
      type: "text",
      rows: 2,
      validation: (Rule) => Rule.required(),
    },
    {
      name: "iv",
      title: "IV",
      type: "string",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "authTag",
      title: "Auth Tag",
      type: "string",
      validation: (Rule) => Rule.required(),
    },
    {
      name: "notes",
      title: "Notes",
      type: "text",
      rows: 3,
    },
    {
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: ["Work", "Personal", "Finance", "Social", "Developer", "Client", "Other"],
      },
    },
    {
      name: "favorite",
      title: "Favourite",
      type: "boolean",
      initialValue: false,
    },
    {
      name: "lastRevealedAt",
      title: "Last Revealed At",
      type: "datetime",
    },
    {
      name: "lastCopiedAt",
      title: "Last Copied At",
      type: "datetime",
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
      title: "websiteName",
      subtitle: "username",
      favorite: "favorite",
    },
    prepare({ title, subtitle, favorite }) {
      return {
        title: `${favorite ? "Favourite - " : ""}${title || "Vault item"}`,
        subtitle: subtitle || "No username",
      };
    },
  },
};

export default passwordVaultItem;
