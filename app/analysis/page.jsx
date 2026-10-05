import { SITE_URL } from "@/lib/site";
import report from "@/data/analysis/repo-analysis.json";
import AnalysisDashboard from "./AnalysisDashboard";

export const metadata = {
  title: "Engineering Analysis",
  description:
    "Internal engineering audit of the ColorMind.space codebase: security, reliability, performance, dead code and dependency findings.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
  // Without this the page inherited the root canonical of "/", telling search
  // engines this document was the homepage.
  alternates: {
    canonical: `${SITE_URL}/analysis`,
  },
};

export default function AnalysisPage() {
  return <AnalysisDashboard report={report} />;
}
