import { defineField, defineType } from "sanity";
import { LIVE_TOOLS } from "../../data/tools";

export default defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Name", type: "string", validation: (Rule) => Rule.required().min(2).max(80) }),
    defineField({ name: "role", title: "Role", type: "string", validation: (Rule) => Rule.max(100) }),
    defineField({ name: "company", title: "Company", type: "string", validation: (Rule) => Rule.max(100) }),
    defineField({ name: "email", title: "Email (private)", type: "string", description: "Used for moderation only. Never rendered publicly.", validation: (Rule) => Rule.email() }),
    defineField({ name: "quote", title: "Review", type: "text", rows: 5, validation: (Rule) => Rule.required().min(20).max(700) }),
    defineField({ name: "rating", title: "Rating", type: "number", options: { list: [1, 2, 3, 4, 5] }, validation: (Rule) => Rule.required().integer().min(1).max(5) }),
    defineField({ name: "tool", title: "Tool used", type: "string", options: { list: LIVE_TOOLS.map((tool) => ({ title: tool.name.trim(), value: tool.slug })) } }),
    defineField({ name: "status", title: "Status", type: "string", initialValue: "pending", options: { layout: "radio", list: [{ title: "Pending review", value: "pending" }, { title: "Approved and public", value: "approved" }, { title: "Rejected", value: "rejected" }] }, validation: (Rule) => Rule.required() }),
    defineField({ name: "consent", title: "Permission to publish", type: "boolean", initialValue: false, validation: (Rule) => Rule.required() }),
    defineField({ name: "featured", title: "Featured", type: "boolean", initialValue: false }),
    defineField({ name: "sortOrder", title: "Sort order", type: "number", initialValue: 100 }),
    defineField({ name: "submittedAt", title: "Submitted at", type: "datetime", initialValue: () => new Date().toISOString() }),
  ],
  preview: {
    select: { title: "name", subtitle: "status", quote: "quote" },
    prepare({ title, subtitle, quote }) { return { title: title || "Unnamed testimonial", subtitle: `${subtitle || "pending"} · ${quote || "No review"}` }; },
  },
  orderings: [{ title: "Approval and order", name: "approvalOrder", by: [{ field: "status", direction: "asc" }, { field: "sortOrder", direction: "asc" }, { field: "submittedAt", direction: "desc" }] }],
});
