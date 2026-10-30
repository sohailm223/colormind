# Repository analysis

The current source of truth is the generated report at
[`data/analysis/repo-analysis.json`](../data/analysis/repo-analysis.json). Refresh
it with `npm run analyze:repo`; the analyzer checks repository health, unused
dependencies, unreachable files, API duplication, and curated security and
architecture findings.

As of 26 October 2026, the report scores **99/100**: 19 findings are resolved,
one low-severity finding remains open, and the scan reports no unreachable files
or unused direct dependencies. The remaining `home-payload` note records a
homepage document of approximately 308 KB against the analyzer's 250 KB target.

This document replaces an obsolete audit snapshot whose route, framework,
privacy, and advisory details no longer match the repository. The public
`/analysis` page and its site links were intentionally removed; analysis remains
a developer-only script and generated data artifact.

For product architecture, tool behavior, privacy, and deployment, see
[`app-overview.md`](app-overview.md).
