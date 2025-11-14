"use client";

import React, { useState } from "react";
import JSZip from "jszip";
import { saveAs } from "file-saver";

const BulkImageUploader = () => {
  const [urls, setUrls] = useState("");
  const [fixedUrls, setFixedUrls] = useState([]);
  const [imageStatus, setImageStatus] = useState({});
  const [uploadedUrls, setUploadedUrls] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [optimize, setOptimize] = useState(true);
  const [completedCount, setCompletedCount] = useState(0);

  // 🧹 Clean & normalize URLs
  const cleanUrl = (url) =>
    url?.trim().replace(/ /g, "%20").replace(/[,|]+$/, "") || "";

  // 👁️ Preview images
  const handlePreview = () => {
    const urlArray = urls
      .split("|")
      .map((u) => cleanUrl(u))
      .filter((u) => u.length > 0);

    const uniqueUrls = [...new Set(urlArray)]; // remove duplicates

    const initialStatus = {};
    uniqueUrls.forEach((url) => (initialStatus[url] = "pending"));

    setFixedUrls(uniqueUrls);
    setImageStatus(initialStatus);
    setUploadedUrls(Array(uniqueUrls.length).fill(""));
    setCompletedCount(0);
  };

  // 🗑 Remove image from list before uploading
  const handleRemove = (url) => {
    setFixedUrls((prev) => prev.filter((u) => u !== url));
    setUploadedUrls((prev) => prev.filter((u, i) => fixedUrls[i] !== url));
    const newStatus = { ...imageStatus };
    delete newStatus[url];
    setImageStatus(newStatus);
  };

  // ⬆️ Upload single image
  const uploadSingle = async (url) => {
    try {
      setImageStatus((prev) => ({ ...prev, [url]: "uploading" }));

      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, optimize }),
      });

      const data = await res.json();
      if (data.success) {
        setImageStatus((prev) => ({ ...prev, [url]: "done" }));
        setUploadedUrls((prev) => {
          const newUrls = [...prev];
          const index = fixedUrls.indexOf(url);
          if (index !== -1) newUrls[index] = data.wpUrl;
          return newUrls;
        });
        setCompletedCount((prev) => prev + 1);
        return data.wpUrl;
      } else {
        setImageStatus((prev) => ({ ...prev, [url]: "failed" }));
        return null;
      }
    } catch (err) {
      console.error("Error uploading:", url, err);
      setImageStatus((prev) => ({ ...prev, [url]: "failed" }));
      return null;
    }
  };

  // 🚀 Upload all
  const handleUploadAll = async () => {
    if (fixedUrls.length === 0) {
      alert("Please preview first!");
      return;
    }
    setUploading(true);
    setCompletedCount(0);

    for (const url of fixedUrls) {
      await uploadSingle(url);
    }

    setUploading(false);
  };

  // 🔁 Retry a single failed image
  const handleRetry = async (url) => {
    await uploadSingle(url);
  };

  // 📦 Download all uploaded images as ZIP
  const handleDownloadZip = async () => {
    const validUrls = uploadedUrls.filter((u) => u);
    if (validUrls.length === 0) {
      alert("No uploaded images yet!");
      return;
    }

    setDownloading(true);
    const zip = new JSZip();

    for (const url of validUrls) {
      try {
        const response = await fetch(url);
        const blob = await response.blob();
        const name = url.split("/").pop();
        zip.file(name, blob);
      } catch (err) {
        console.error("Failed to download:", url);
      }
    }

    const zipBlob = await zip.generateAsync({ type: "blob" });
    saveAs(zipBlob, "wordpress-images.zip");
    setDownloading(false);
  };

  // 📋 Copy uploaded URLs
  const handleCopyPipe = () => {
    const validUrls = uploadedUrls.filter((u) => u);
    navigator.clipboard.writeText(validUrls.join(" | "));
    alert("✅ Copied all WordPress URLs (| separated)!");
  };

  // 🎨 Render upload status for each image
  const renderStatus = (url, status) => {
    switch (status) {
      case "pending":
        return <span className="text-gray-500 text-sm">🕓 Pending</span>;
      case "uploading":
        return (
          <div className="flex flex-col items-center gap-1">
            <div className="w-full bg-gray-200 h-2 rounded">
              <div className="h-2 bg-blue-500 rounded animate-pulse w-full"></div>
            </div>
            <span className="text-blue-600 text-xs">Uploading...</span>
          </div>
        );
      case "done":
        return <span className="text-green-600 text-sm font-semibold">✅ Done</span>;
      case "failed":
        return (
          <div className="flex flex-col items-center gap-1">
            <span className="text-primary text-sm font-semibold">❌ Failed</span>
            <button
              onClick={() => handleRetry(url)}
              className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded hover:bg-red-200"
            >
              🔁 Retry
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  const total = fixedUrls.length;
  const done = completedCount;
  const progress = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto bg-white shadow-lg rounded-2xl p-8">
        <h1 className="text-3xl font-bold mb-6 text-center text-blue-700">
          🖼 Plytix → WordPress Image Uploader
        </h1>

        {/* URL input */}
        <textarea
          rows={6}
          className="w-full border border-gray-300 rounded-md p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Paste image URLs separated by |"
          value={urls}
          onChange={(e) => setUrls(e.target.value)}
        />

        {/* Optimize toggle */}
        <div className="flex justify-center gap-6 mb-6">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="optimize"
              checked={optimize}
              onChange={() => setOptimize(true)}
            />
            <span className="text-green-700 font-medium">Optimize Before Upload</span>
          </label>

          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="optimize"
              checked={!optimize}
              onChange={() => setOptimize(false)}
            />
            <span className="text-gray-700 font-medium">Upload Original</span>
          </label>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap justify-center gap-4 mb-6">
          <button
            onClick={handlePreview}
            className="bg-green-600 text-white px-5 py-2 rounded hover:bg-green-700"
          >
            👀 Preview
          </button>
          <button
            onClick={handleUploadAll}
            disabled={uploading}
            className={`px-5 py-2 rounded text-white ${
              uploading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {uploading
              ? `Uploading ${done}/${total}...`
              : optimize
              ? "⬆️ Import (Optimized)"
              : "⬆️ Import (Original)"}
          </button>
          <button
            onClick={handleDownloadZip}
            disabled={downloading}
            className={`px-5 py-2 rounded text-white ${
              downloading ? "bg-gray-400" : "bg-purple-600 hover:bg-purple-700"
            }`}
          >
            {downloading ? "Preparing ZIP..." : "💾 Download All"}
          </button>
        </div>

        {/* Global progress bar */}
        {uploading && (
          <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* Preview grid */}
        {fixedUrls.length > 0 && (
          <>
            <h2 className="text-lg font-semibold mb-3">
              {done}/{total} Images Ready:
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
              {fixedUrls.map((url, i) => (
                <div
                  key={i}
                  className="border rounded-md overflow-hidden shadow-sm flex flex-col"
                >
                  <div className="relative">
                    <img
                      src={url}
                      alt={`img-${i}`}
                      className="w-full h-40 object-cover"
                    />
                    <button
                      onClick={() => handleRemove(url)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-700"
                      title="Remove this image"
                    >
                      ×
                    </button>
                  </div>
                  <div className="p-2 text-xs break-all bg-gray-50 text-gray-600 flex-1">
                    {url.split("/").pop()}
                  </div>
                  <div className="p-2 bg-gray-100 text-center">
                    {renderStatus(url, imageStatus[url])}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Uploaded URLs */}
        {uploadedUrls.filter((u) => u).length > 0 && (
          <div className="mt-6">
            <h2 className="text-lg font-semibold mb-2 text-green-700">
              ✅ Imported to WordPress ({uploadedUrls.filter((u) => u).length} of{" "}
              {fixedUrls.length}):
            </h2>

            <textarea
              rows={3}
              readOnly
              value={uploadedUrls.filter((u) => u).join(",")}
              className="w-full border p-2 rounded-md mb-3 text-sm text-gray-700"
            />
            <div className="flex justify-center">
              <button
                onClick={handleCopyPipe}
                className="bg-blue-700 text-white px-4 py-2 rounded hover:bg-blue-800"
              >
                📋 Copy | Separated URLs
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BulkImageUploader;
