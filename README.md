# PixHolm.com

PixHolm.com is a browser toolkit for creators and developers, built with Next.js App Router. It includes image, colour, gradient, file-sharing, password, and code-comparison tools. The public Analysis page was intentionally removed; the repository analyzer remains available as a developer script.

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Add the environment values needed for the features you want to run; `.env.example` describes local FileDrops storage and the remote production backend.

## Useful scripts

```bash
npm test                         # Node built-in unit tests
npm run lint                     # ESLint
npm run build                    # optimized production build
npm run analyze:repo             # refresh data/analysis/repo-analysis.json
npm run verify                   # tests, lint, build, and route/sitemap smoke checks
npm i --no-save @php-wasm/node       # optional PHP runtime for the self-test
node scripts/filedrops-php-selftest.mjs  # validate the PHP FileDrops service
```

`npm run verify` expects a running site at `SMOKE_BASE_URL` (default `http://127.0.0.1:3000`) for the route and sitemap checks. Start the production build with `npm start` after `npm run build`.

## Important architecture notes

- `proxy.js` rate-limits API requests and blocks local FileDrops storage routes on Vercel.
- Image Optimizer and Image Converter stream uploads to private temporary files for processing; results stream back and temporary files are removed after the response.
- Production FileDrops uses the durable PHP backend in `hostinger-filedrops/`, defaulting to `https://filedrop.pixholm.com`. The built-in Node filesystem backend is for local development or self-hosting with persistent storage.
- `tests/` contains unit coverage using Node's built-in test runner.

See [`docs/app-overview.md`](docs/app-overview.md) for current product, architecture, privacy, and deployment details.
