import React from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { Clock3, Download, Shield } from "lucide-react";

import ToolPageHeader from "@/components/tools/ToolPageHeader";

export const metadata = {
  title: "FileDrops Beta Download",
  description: "Download files shared through a secure ColorMind.space FileDrops Beta link.",
  robots: {
    index: false,
    follow: false,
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
    <div className="relative min-h-screen overflow-hidden pb-20 pt-4 text-slate-950 md:pt-5">
      <ToolPageHeader
        icon={Icon}
        label="FileDrops"
        title={title}
        description={description}
        meta={
          <span className="inline-flex rounded-full border border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-600">
            Expired or removed
          </span>
        }
      />
      <div className="mx-auto mt-8 max-w-3xl px-4 md:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
          {message}
        </div>
      </div>
    </div>
  );
}

function FilePreview({ file }) {
  if (file.previewKind === "image" && file.previewUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={file.previewUrl} alt={file.name} className="w-full rounded-xl border border-slate-200 bg-slate-100" />;
  }

  if (file.previewKind === "video" && file.previewUrl) {
    return <video src={file.previewUrl} controls className="w-full rounded-xl border border-slate-200 bg-slate-100" />;
  }

  if (file.previewKind === "audio" && file.previewUrl) {
    return <audio src={file.previewUrl} controls className="w-full" />;
  }

  if (file.previewKind === "pdf" && file.previewUrl) {
    return (
      <iframe
        src={file.previewUrl}
        title={file.name}
        className="h-64 w-full rounded-xl border border-slate-200 bg-slate-100"
      />
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 text-xs text-slate-500">
      Preview is not supported for this file type.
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
        title={json?.expired ? "Expired" : "Download Unavailable"}
        description="This shared drop is no longer available."
        message={json?.error || "This file has expired or has been permanently removed."}
      />
    );
  }

  const drop = json;
  const files = drop?.files || [];

  return (
    <div className="relative min-h-screen overflow-hidden pb-20 pt-4 text-slate-950 md:pt-5">
      <ToolPageHeader
        icon={Download}
        label="FileDrops"
        title="Your Download Page"
        description="Preview supported files or download the entire shared drop."
        meta={
          <span className="inline-flex rounded-full border border-slate-200 px-3 py-1 text-[11px] font-medium text-slate-600">
            Expires: {formatDate(drop?.expiresAt)}
          </span>
        }
        action={
          <span className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-blue-700">
            <Clock3 className="h-4 w-4 text-blue-700" />
            {formatDate(drop?.expiresAt)}
          </span>
        }
      />

      <div className="mx-auto mt-8 max-w-5xl px-4 md:px-6">
        <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 backdrop-blur-xl md:p-6">
            <h2 className="text-lg font-semibold text-slate-950">Files</h2>
            <p className="mt-1 text-xs text-slate-500">
              Total downloads: <span className="font-semibold text-slate-700">{drop?.totalDownloads ?? 0}</span>
            </p>

            <div className="mt-4 space-y-4">
              {files.map((file) => (
                <article key={file.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-slate-950">{file.name}</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatBytes(file.size)} - {file.type || "unknown"}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500">
                        Uploaded: {formatDate(file.uploadedAt)}
                      </p>
                    </div>
                    {file.previewUrl ? (
                      <a
                        href={file.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-blue-700 transition hover:text-blue-700"
                      >
                        Open preview
                      </a>
                    ) : null}
                  </div>

                  <div className="mt-4">
                    <FilePreview file={file} />
                  </div>
                </article>
              ))}
            </div>
          </section>

          <aside className="rounded-2xl border border-slate-200 bg-white p-5 backdrop-blur-xl md:p-6">
            <h2 className="text-sm font-semibold text-slate-950">Download Drop</h2>
            <p className="mt-2 text-xs leading-5 text-slate-500">
              Download all shared files. Multiple files are bundled as a ZIP archive.
            </p>

            <Link
              href={`/api/filedrops/download/${drop.token}`}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-blue-300/40 bg-blue-500/15 px-6 py-4 text-sm font-bold text-blue-700 transition hover:bg-blue-500/25"
            >
              <Download className="h-4 w-4" />
              Download All
            </Link>

            <div className="mt-5 space-y-2 text-[11px] text-slate-500">
              <div>
                <span className="font-semibold text-slate-600">Expiry:</span> {formatDate(drop.expiresAt)}
              </div>
              <div>
                <span className="font-semibold text-slate-600">Status:</span> Active
              </div>
            </div>

            <p className="mt-5 text-xs leading-5 text-slate-500">
              This is a secure share link. Files are removed automatically after expiration.
            </p>
          </aside>
        </div>

        <p className="mt-6 text-center text-xs text-zinc-600">
          If the download fails, the link may have expired.
        </p>
      </div>
    </div>
  );
}
