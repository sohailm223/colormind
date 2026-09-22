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
};

export default function AnalysisPage() {
  return <AnalysisDashboard report={report} />;
}
