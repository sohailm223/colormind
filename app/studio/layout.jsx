export const metadata = {
  title: "Sanity Studio",
  description: "Private ColorMind.space Sanity Studio for content editing.",
  keywords: ["ColorMind Sanity Studio", "ColorMind content editor"],
  alternates: {
    canonical: "/studio",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudioLayout({ children }) {
  return children;
}
