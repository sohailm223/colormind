import React from "react";
import Link from "next/link";
import Image from "next/image";
import { headers } from "next/headers";
import { Clock3, Download, Eye, FileArchive, Shield } from "lucide-react";

import ExpiryCountdown from "@/components/filedrops/ExpiryCountdown";
import { FILEDROPS_PREVIEW_MAX_BYTES, FILEDROPS_ZIP_MAX_BYTES, FILEDROPS_ZIP_MAX_LABEL } from "@/lib/filedropsLimits";

export const metadata = {
  title: "FileDrops Beta Download",
  description: "Download files shared through a secure PixHolm.com FileDrops Beta link.",
  keywords: [
    "FileDrops download",
    "temporary file download",
    "expiring file link",
    "private file transfer",
  ],
  // Clear the public landing-page canonical inherited from the parent layout.
  // Share-token pages are private, temporary, and intentionally non-indexable.
  alternates: {
    canonical: null,
  },
  robots: {
    index: false,
    follow: true,
  },
};

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const v = bytes / Math.pow(1024, i);
  return `${v.toFixed(v >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

function formatDate(ts) {
  if (!ts) return "-";
  return new Date(ts).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

function getRequestOrigin() {
  const headerList = headers();
  const host = headerList.get("x-forwarded-host") || headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") || "http";
  return host ? `${proto}://${host}` : "";
}

async function fetchMeta(token) {
  const origin = getRequestOrigin();
  const res = await fetch(`${origin}/api/filedrops/metadata/${token}`, {
    cache: "no-store",
  });

  let json = null;
  try {
    json = await res.json();
  } catch {
    json = {};
  }

  return { ok: res.ok, json };
}

function UnavailableState({ title, description, message, icon: Icon = Shield }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f6f3ee] px-4 py-16 text-slate-950">
      <div className="mx-auto max-w-3xl bg-white/70 p-8 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-red-50 text-red-600">
          <Icon className="h-8 w-8" />
        </span>
        <h1 className="mt-6 font-heading text-5xl text-slate-950">{title}</h1>
        <p className="mt-4 text-base leading-7 text-slate-600">{description}</p>
        <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-sm font-semibold text-slate-600">
          {message}
        </div>
        <Link href="/tools/filedrops" className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">
          Create a new FileDrop
        </Link>
      </div>
    </div>
  );
}

function FilePreview({ file }) {
  if (file.previewKind === "image" && file.previewUrl) {
    return <Image src={file.previewUrl} alt={`${file.name} preview`} width={1200} height={800} sizes="(max-width: 1024px) 100vw, 900px" unoptimized className="max-h-[520px] w-full rounded-[1.25rem] bg-slate-100 object-contain" />;
  }

  if (file.previewKind === "video" && file.previewUrl) {
    return <video src={file.previewUrl} controls className="w-full rounded-[1.25rem] bg-slate-100" />;
  }

  if (file.previewKind === "audio" && file.previewUrl) {
    return <audio src={file.previewUrl} controls className="w-full" />;
  }

  if (file.previewKind === "pdf" && file.previewUrl) {
    return (
      <iframe
        src={file.previewUrl}
        title={file.name}
        className="h-[520px] w-full rounded-[1.25rem] bg-slate-100"
      />
    );
  }

  if (file.previewKind !== "none" && !file.previewUrl) {
    return (
      <div className="grid min-h-[320px] place-items-center rounded-[1.25rem] bg-slate-50 p-8 text-center">
        <div>
          <FileArchive className="mx-auto h-14 w-14 text-slate-300" />
          <p className="mt-4 text-sm font-semibold text-slate-500">
            This file is {formatBytes(file.size)}, above the {Math.round(FILEDROPS_PREVIEW_MAX_BYTES / (1024 * 1024))} MB preview limit. Download it to open it.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-[320px] place-items-center rounded-[1.25rem] bg-slate-50 p-8 text-center">
      <div>
        <FileArchive className="mx-auto h-14 w-14 text-slate-300" />
        <p className="mt-4 text-sm font-semibold text-slate-500">Preview is not supported for this file type.</p>
      </div>
    </div>
  );
}

export default async function FileDropsDownloadPage({ params }) {
  const token = params?.token;
  const { ok, json } = await fetchMeta(token);

  if (!ok || json?.expired) {
    return (
      <UnavailableState
        icon={json?.expired ? Clock3 : Shield}
        title={json?.expired ? "Expired" : "Download unavailable"}
        description="This shared drop is no longer available."
        message={json?.error || "This file has expired or has been permanently removed."}
      />
    );
  }

  const drop = json;
  const files = drop?.files || [];
  const totalBytes = files.reduce((sum, file) => sum + (file.size || 0), 0);
  const primaryFile = files[0];
  const maxDownloads = drop?.maxDownloads || 3;
  const totalDownloads = drop?.totalDownloads || 0;
  const downloadLimitReached = Boolean(drop?.downloadLimitReached || totalDownloads >= maxDownloads);
  const singleFile = files.length === 1;
  const bundleAsZip = !singleFile && totalBytes <= FILEDROPS_ZIP_MAX_BYTES;

  const downloadSummary = singleFile
    ? "Your file downloads straight from this link, in one stream, and a paused download can pick up where it stopped."
    : bundleAsZip
      ? `All ${files.length} files are bundled into one ZIP archive of ${formatBytes(totalBytes)}.`
      : `These ${files.length} files total ${formatBytes(totalBytes)}, above the ${FILEDROPS_ZIP_MAX_LABEL} bundle limit. Each file downloads on its own from the list.`;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#f6f3ee] pb-16 text-slate-950">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[620px] opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(rgba(6,78,59,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(6,78,59,0.055) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
          maskImage: "linear-gradient(to bottom, black, transparent 88%)",
        }}
      />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pt-10 md:px-6 md:pt-14">
        <section className="overflow-hidden bg-white/70">
          <div className="bg-[#fbfaf7]/70 p-5 md:p-7">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-[15px] font-semibold uppercase tracking-[0.18em] text-primary">
                  <Shield className="h-3.5 w-3.5" />
                  Trusted FileDrop
                </div>
                <h1 className="mt-5 max-w-3xl font-heading text-5xl leading-[0.92] text-slate-950 md:text-6xl">
                  Your files are ready to download.
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">
                  Preview supported files, check the expiry countdown, and download the full secure drop before it disappears.
                </p>
              </div>
              <div className="grid min-w-[260px] grid-cols-3 gap-2 rounded-[1.25rem] bg-white/85 p-3">
                {[
                  ["Files", files.length],
                  ["Size", formatBytes(totalBytes)],
                  ["Downloads", `${totalDownloads} / ${maxDownloads}`],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl bg-slate-50 px-3 py-3 text-center">
                    <div className="text-lg font-semibold text-slate-950">{value}</div>
                    <div className="mt-1 text-[15px] font-semibold uppercase tracking-[0.14em] text-slate-400">{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_360px]">
            <section className="p-5 md:p-7">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[15px] font-semibold uppercase tracking-[0.24em] text-primary">Preview</p>
                  <h2 className="mt-2 text-xl text-slate-950">{primaryFile?.name || "Shared files"}</h2>
                </div>
                {primaryFile?.previewUrl && (
                  <a
                    href={primaryFile.previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:text-primary"
                  >
                    <Eye className="h-4 w-4" />
                    Open preview
                  </a>
                )}
              </div>

              {primaryFile ? <FilePreview file={primaryFile} /> : null}

              {files.length > 1 && (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {files.map((file) => (
                    <article key={file.id} className="flex flex-col justify-between gap-3 rounded-2xl bg-slate-50 p-3">
                      <div>
                        <div className="truncate text-sm font-semibold text-slate-950">{file.name}</div>
                        <div className="mt-1 text-xs font-semibold text-slate-500">{formatBytes(file.size)} / {file.type || "unknown"}</div>
                      </div>
                      <a
                        href={file.downloadUrl || `/api/filedrops/download/${drop.token}/${file.id}`}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-primary transition hover:underline"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download this file
                      </a>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <aside className="flex flex-col gap-5 p-5 md:p-7">
              <ExpiryCountdown expiresAt={drop.expiresAt} createdAt={drop.createdAt} />

              <div className="rounded-[1.25rem] bg-white/85 p-5">
                <p className="text-[15px] font-semibold uppercase tracking-[0.24em] text-primary">Download drop</p>
                <h2 className="mt-2 font-heading text-3xl text-slate-950">Secure package</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {downloadLimitReached
                    ? "This FileDrop has reached the maximum download limit."
                    : downloadSummary}
                </p>

                {downloadLimitReached ? (
                  <div className="mt-5 rounded-2xl bg-red-50 p-4 text-sm font-semibold leading-6 text-red-700">
                    Download limit reached. This link allows a maximum of {maxDownloads} downloads.
                  </div>
                ) : singleFile || bundleAsZip ? (
                  <Link
                    href={`/api/filedrops/download/${drop.token}`}
                    className="mt-5 inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-sm font-semibold text-white transition hover:-translate-y-0.5"
                  >
                    <Download className="h-4 w-4" />
                    {singleFile ? "Download file" : "Download ZIP"}
                  </Link>
                ) : (
                  <div className="mt-5 rounded-2xl bg-white/85 p-4 text-sm font-semibold leading-6 text-slate-600">
                    Use the download link beside each file in the list.
                  </div>
                )}
              </div>

              <div className="rounded-[1.25rem] bg-slate-50 p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
                  <Shield className="h-4 w-4 text-primary" />
                  FileDrop trust notes
                </div>
                <div className="mt-4 space-y-3 text-xs font-semibold leading-5 text-slate-600">
                  <p>Expiry: {formatDate(drop.expiresAt)}</p>
                  <p>Status: Active</p>
                  <p>Download limit: {totalDownloads} of {maxDownloads} used</p>
                  {files.length > 1 && !bundleAsZip ? (
                    <p>Files downloaded one by one do not use the bundle allowance.</p>
                  ) : null}
                  <p>Files are removed automatically after expiration.</p>
                </div>
              </div>
            </aside>
          </div>
        </section>

        <p className="mt-6 text-center text-xs font-semibold text-slate-500">
          If the download fails, the link may have expired or been removed by the uploader.
        </p>
      </main>
    </div>
  );
}
