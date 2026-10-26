import { sanityFetch } from "@/lib/sanity/client";

export async function getApprovedTestimonials() {
  const result = await sanityFetch({
    query: `*[_type == "testimonial" && status == "approved" && consent == true] | order(featured desc, sortOrder asc, submittedAt desc) {
      _id, name, role, company, quote, rating, tool, featured, submittedAt
    }`,
    tags: ["testimonials"],
    revalidate: 300,
  });
  return Array.isArray(result) ? result : [];
}
