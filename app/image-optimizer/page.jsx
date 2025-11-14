"use client";

import { useState, useEffect } from "react";
import JSZip from "jszip";
import Image from "next/image";

export default function ImageOptimizer() {
  const [files, setFiles] = useState([]);
  const [isOptimizing, setIsOptimizing] = useState(false);

  const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

  const readable = (bytes) => {
    if (bytes === 0) return "0 B";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  // Convert File -> Blob using canvas
  const compressTo = async (
    file,
    outputType = "image/webp",
    quality = 0.75
  ) => {
    const bitmap = await createImageBitmap(file);

    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0);

    return new Promise((resolve) =>
      canvas.toBlob((b) => resolve(b), outputType, quality)
    );
  };

  // Upload / Drag-drop
  const handleUpload = (event) => {
    const uploaded = event.target.files || event.dataTransfer.files;
    if (!uploaded) return;

    const arr = [];
    for (let f of uploaded) {
      if (!allowed.includes(f.type)) continue;

      arr.push({
        id: crypto.randomUUID(),
        file: f,
        preview: URL.createObjectURL(f),
        name: f.name,
        size: f.size,
        output: "same",
        optimizedBlob: null,
        optimizedSize: null,
        status: "pending",
      });
    }
    setFiles((prev) => [...prev, ...arr]);
  };

  // Map output type to MIME
  const getMime = (format) => {
    switch (format) {
      case "png":
        return "image/png";
      case "jpg":
        return "image/jpeg";
      case "webp":
        return "image/webp";
      case "same":
      default:
        return null;
    }
  };

  // Optimization Queue
  const startOptimization = async () => {
    if (isOptimizing) return;
    setIsOptimizing(true);

    for (let i = 0; i < files.length; i++) {
      setFiles((prev) => {
        const u = [...prev];
        u[i].status = "optimizing";
        return u;
      });

      const item = files[i];
      const outMime =
        item.output === "same" ? item.file.type : getMime(item.output);
      const blob = await compressTo(item.file, outMime);

      setFiles((prev) => {
        const u = [...prev];
        u[i].optimizedBlob = blob;
        u[i].optimizedSize = blob.size;
        u[i].status = "done";
        return u;
      });
    }

    setIsOptimizing(false);
  };

  // Download Single
  const downloadSingle = (index) => {
    const item = files[index];
    if (!item.optimizedBlob) return;

    const base = item.name.replace(/\.[^/.]+$/, "");
    const ext =
      item.output === "same" ? item.file.name.split(".").pop() : item.output;

    const url = URL.createObjectURL(item.optimizedBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${base}-optimized.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Download All as ZIP
  const downloadAll = async () => {
    const zip = new JSZip();
    let hasAny = false;

    files.forEach((item) => {
      if (!item.optimizedBlob) return;

      hasAny = true;
      const base = item.name.replace(/\.[^/.]+$/, "");
      const ext =
        item.output === "same" ? item.file.name.split(".").pop() : item.output;
      zip.file(`${base}-optimized.${ext}`, item.optimizedBlob);
    });

    if (!hasAny) {
      alert("No optimized files to download.");
      return;
    }

    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "george-panda-optimized.zip";
    a.click();
    URL.revokeObjectURL(url);
  };

  // Calculate total savings
  const totalOriginal = files.reduce((sum, f) => sum + f.size, 0);
  const totalOptimized = files.reduce(
    (sum, f) => sum + (f.optimizedSize || f.size),
    0
  );
  const totalSaved = totalOriginal - totalOptimized;
  const savingsPercent =
    totalOriginal > 0 ? ((totalSaved / totalOriginal) * 100).toFixed(0) : 0;
  const optimizedCount = files.filter((f) => f.status === "done").length;
  const pendingCount = files.filter((f) => f.status === "pending").length;

  useEffect(() => {
    return () => {
      files.forEach((f) => URL.revokeObjectURL(f.preview));
    };
  }, [files]);

  return (
    <div className="min-h-screen bg-black white px-4 py-8">
      {/* HEADER */}
      <div className="max-w-4xl mx-auto text-center mb-8">
        <div className="flex justify-center items-center mb-3 animate-bounce relative">
          <Image 
          src="/logo.png" 
          alt="ColorMind Logo" 
          width={220}
          height={220}
              className="object-contain"

          />
        </div>
        <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 text-transparent bg-clip-text mb-2">
          ColorMind Image Lab
        </h1>
        <p className="text-purple-200 text-sm md:text-base">
          Compress images like a pro • Zero quality loss
        </p>
      </div>

      {/* SUMMARY BANNER */}
      {optimizedCount > 0 && (
        <div className="max-w-4xl mx-auto mb-6 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-4 md:p-6 flex flex-col md:flex-row items-center justify-between shadow-2xl">
          <div className="mb-4 md:mb-0">
            <h2 className="text-2xl md:text-3xl font-black text-white mb-1">
              🎉 Saved {savingsPercent}% Space!
            </h2>
            <p className="text-green-50 text-sm">
              {optimizedCount} image{optimizedCount > 1 ? "s" : ""} •{" "}
              {readable(totalOptimized)} total
            </p>
          </div>
          <button
            onClick={downloadAll}
            className="px-6 py-3 bg-white hover:bg-yellow-50 text-green-700 font-bold rounded-lg transition-all shadow-lg text-sm md:text-base"
          >
            📦 Download ZIP
          </button>
        </div>
      )}

      {/* Upload Box */}
      <div
        onDrop={(e) => {
          e.preventDefault();
          handleUpload(e);
        }}
        onDragOver={(e) => e.preventDefault()}
        className="max-w-4xl mx-auto border-3 border-dashed border-purple-400 hover:border-yellow-300 transition-all rounded-xl p-10 md:p-12 text-center cursor-pointer bg-white/5 backdrop-blur-sm hover:bg-white/10"
      >
        <input
          id="uploadBox"
          type="file"
          multiple
          accept="image/png, image/jpeg, image/jpg, image/webp"
          className="hidden"
          onChange={handleUpload}
        />
        <label htmlFor="uploadBox" className="block cursor-pointer">
          <div className="text-5xl mb-3">🖼️</div>
          <p className="text-xl md:text-2xl font-bold mb-1 text-yellow-200">
            Drop Images Here
          </p>
          <p className="text-purple-200 text-sm">PNG • JPG • WEBP supported</p>
        </label>
      </div>

      {/* FILE LIST */}
      {files.length > 0 && (
        <div className="max-w-4xl mx-auto mt-6 space-y-3">
          {files.map((item, idx) => (
            <div
              key={item.id}
              className="flex relative items-center gap-3 md:gap-4 p-3 md:p-4 border border-purple-500/30 rounded-lg bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-all"
            >
              <Image
                src={item.preview}
                alt="ColorMind Logo"
                width={100}
    height={100}
                className="w-12 h-12 md:w-14 md:h-14 object-cover rounded-lg border border-purple-400/50"
              />

              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white text-sm md:text-base truncate">
                  {item.name}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs px-2 py-0.5 bg-gradient-to-r from-pink-500 to-purple-500 rounded-full text-white font-bold uppercase">
                    {item.file.type.split("/")[1]}
                  </span>
                  <span className="text-purple-200 text-xs">
                    {readable(item.size)}
                  </span>
                </div>
              </div>

              {/* SAVINGS */}
              <div className="text-right min-w-[60px] md:min-w-[80px]">
                {item.status === "done" && (
                  <>
                    <p className="text-xl md:text-2xl font-black text-green-400">
                      {((1 - item.optimizedSize / item.size) * 100).toFixed(0)}%
                    </p>
                    <p className="text-xs text-purple-300">
                      {readable(item.optimizedSize)}
                    </p>
                  </>
                )}
                {item.status === "optimizing" && (
                  <p className="text-yellow-300 text-xs md:text-sm animate-pulse font-semibold">
                    ⏳
                  </p>
                )}
                {item.status === "pending" && (
                  <p className="text-purple-400 text-xs">⏸️</p>
                )}
              </div>

              {/* FORMAT & DOWNLOAD */}
              <div className="flex items-center gap-2">
                <select
                  disabled={item.status !== "pending"}
                  value={item.output}
                  onChange={(e) => {
                    const v = e.target.value;
                    setFiles((prev) => {
                      const u = [...prev];
                      u[idx].output = v;
                      return u;
                    });
                  }}
                  className="bg-purple-900/50 text-white px-2 py-1 rounded border border-purple-500/50 text-xs font-medium disabled:opacity-50 hidden md:block"
                >
                  <option value="same">Same</option>
                  <option value="png">PNG</option>
                  <option value="jpg">JPG</option>
                  <option value="webp">WebP</option>
                </select>

                {item.status === "done" && (
                  <button
                    onClick={() => downloadSingle(idx)}
                    className="p-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-lg transition-all shadow-md text-lg"
                    title="Download"
                  >
                    ⬇️
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ACTION BUTTONS */}
      {files.length > 0 && pendingCount > 0 && (
        <div className="max-w-4xl mx-auto mt-6">
          <button
            onClick={startOptimization}
            disabled={isOptimizing}
            className="w-full py-4 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 rounded-lg text-white font-black text-lg transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isOptimizing
              ? "🐼 Working Magic..."
              : `✨ Optimize ${pendingCount} Image${
                  pendingCount > 1 ? "s" : ""
                }`}
          </button>
        </div>
      )}

      {/* BOTTOM DOWNLOAD ALL */}
      {optimizedCount > 0 && (
        <div className="max-w-4xl mx-auto mt-6 flex justify-center">
          <button
            onClick={downloadAll}
            className="px-8 py-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold rounded-lg transition-all shadow-lg"
          >
            📦 Download All as ZIP
          </button>
        </div>
      )}
    </div>
  );
}
