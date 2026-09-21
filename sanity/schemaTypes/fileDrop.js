import { defineField, defineType } from "sanity";

export default defineType({
  name: "fileDrop",
  title: "FileDrop",
  type: "document",
  fields: [
    defineField({
      name: "token",
      title: "Public Token",
      type: "string",
      description: "Random token used in the public download URL.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "ownerToken",
      title: "Owner Token",
      type: "string",
      description: "Private browser owner token used for dashboard/search/delete actions.",
      validation: (Rule) => Rule.required(),
      hidden: true,
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      initialValue: "active",
      options: {
        layout: "radio",
        list: [
          { title: "Active", value: "active" },
          { title: "Expired", value: "expired" },
          { title: "Deleted", value: "deleted" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "files",
      title: "Files",
      type: "array",
      validation: (Rule) => Rule.required().min(1),
      of: [
        {
          type: "object",
          name: "fileDropFile",
          title: "File",
          fields: [
            defineField({
              name: "id",
              title: "File ID",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "name",
              title: "File Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "size",
              title: "Size",
              type: "number",
              validation: (Rule) => Rule.required().min(0),
            }),
            defineField({
              name: "type",
              title: "MIME Type",
              type: "string",
            }),
            defineField({
              name: "r2Key",
              title: "Cloudflare R2 Object Key",
              type: "string",
              description: "Path/key of the uploaded file in the R2 bucket.",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "uploadedAt",
              title: "Uploaded At",
              type: "datetime",
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: {
              title: "name",
              size: "size",
              type: "type",
            },
            prepare({ title, size, type }) {
              const mb = Number.isFinite(size) ? `${(size / 1024 / 1024).toFixed(2)} MB` : "Unknown size";
              return {
                title,
                subtitle: `${type || "Unknown type"} - ${mb}`,
              };
            },
          },
        },
      ],
    }),
    defineField({
      name: "storageBytes",
      title: "Total Storage Bytes",
      type: "number",
      initialValue: 0,
      validation: (Rule) => Rule.min(0),
    }),
    defineField({
      name: "totalDownloads",
      title: "Total Downloads",
      type: "number",
      initialValue: 0,
      validation: (Rule) => Rule.min(0),
    }),
    defineField({
      name: "createdAt",
      title: "Created At",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "expiresAt",
      title: "Expires At",
      type: "datetime",
      description: "FileDrops links are normally valid for five days.",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "deletedAt",
      title: "Deleted At",
      type: "datetime",
      hidden: ({ document }) => document?.status !== "deleted",
    }),
  ],
  preview: {
    select: {
      token: "token",
      status: "status",
      files: "files",
      expiresAt: "expiresAt",
    },
    prepare({ token, status, files, expiresAt }) {
      const count = Array.isArray(files) ? files.length : 0;
      const expiry = expiresAt ? new Date(expiresAt).toLocaleDateString() : "No expiry";
      return {
        title: `${count} file${count === 1 ? "" : "s"} - ${status || "unknown"}`,
        subtitle: `${token || "No token"} - Expires ${expiry}`,
      };
    },
  },
});
