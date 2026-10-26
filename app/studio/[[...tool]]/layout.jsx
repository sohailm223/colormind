/* The Sanity Studio is an authoring surface, not a public page. It is 1.58 MB
   of editor UI that search engines had no reason to index (and that took the dev
   server down when compiled). It stays reachable for editors, out of the index,
   and out of the crawl via robots.txt. */

export const metadata = {
  title: "Content studio",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function StudioLayout({ children }) {
  return children;
}
