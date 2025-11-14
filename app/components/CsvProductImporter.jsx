// components/CsvProductImporter.jsx
"use client";

import React, { useState, useRef } from "react";
import Papa from "papaparse";

export default function CsvProductImporter() {
  const [rows, setRows] = useState([]); // parsed CSV rows
  const [imageCols, setImageCols] = useState([]); // guessed image columns
  const [progress, setProgress] = useState({}); // per-index: pending|uploading|done|failed
  const [results, setResults] = useState({}); // per-index result object
  const [isUploading, setIsUploading] = useState(false);
  const fileRef = useRef();

  function guessImageColumns(parsedRows) {
    if (!parsedRows?.length) return [];
    const keys = Object.keys(parsedRows[0] || {});
    // guess columns that contain 'image' or 'Product image' etc
    return keys.filter((k) => /image|img|picture|photo/i.test(k));
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        setRows(res.data || []);
        const guessed = guessImageColumns(res.data);
        setImageCols(guessed);
        // initialize progress
        const newProg = {};
        (res.data || []).forEach((_, i) => (newProg[i] = "pending"));
        setProgress(newProg);
        setResults({});
      },
      error: (err) => {
        alert("CSV parse error: " + err.message);
      },
    });
  }

  function removeRow(index) {
    const newRows = rows.slice();
    newRows.splice(index, 1);
    setRows(newRows);
    // adjust progress/results
    const newProg = {};
    newRows.forEach((_, i) => (newProg[i] = progress[i] || "pending"));
    setProgress(newProg);
    const newRes = {};
    newRows.forEach((_, i) => {
      if (results[i]) newRes[i] = results[i];
    });
    setResults(newRes);
  }

  function dedupeRows() {
    // dedupe by SKU or name+images
    const seen = new Set();
    const out = [];
    rows.forEach((r) => {
      const key = (r.SKU || r.sku || r["Product Name"] || r.name || "") + "|" + (r["Product image - Main"] || "");
      if (!seen.has(key)) {
        out.push(r);
        seen.add(key);
      }
    });
    setRows(out);
    // reset progress
    const newProg = {};
    out.forEach((_, i) => (newProg[i] = "pending"));
    setProgress(newProg);
    setResults({});
  }

  async function uploadRow(index) {
    const row = rows[index];
    if (!row) return;
    try {
      setProgress((p) => ({ ...p, [index]: "uploading" }));
      // gather image fields according to imageCols (if none selected, try common columns)
      const imageFields = [];
      if (imageCols?.length) {
        imageCols.forEach((col) => imageFields.push(row[col]));
      } else {
        // fallback: check columns that look like image fields
        Object.keys(row).forEach((k) => {
          if (/image|img|photo|picture/i.test(k)) imageFields.push(row[k]);
        });
      }
      // if none found try CSV columns that contain http
      if (imageFields.length === 0) {
        Object.values(row).forEach((v) => {
          if (v && typeof v === "string" && v.includes("http")) imageFields.push(v);
        });
      }

      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ row, imageFields, optimize: true }),
      });
      const data = await res.json();
      if (data.success) {
        setProgress((p) => ({ ...p, [index]: "done" }));
        setResults((r) => ({ ...r, [index]: data }));
      } else {
        setProgress((p) => ({ ...p, [index]: "failed" }));
        setResults((r) => ({ ...r, [index]: data }));
      }
      return data;
    } catch (err) {
      setProgress((p) => ({ ...p, [index]: "failed" }));
      setResults((r) => ({ ...r, [index]: { success: false, error: String(err) } }));
      return null;
    }
  }

  async function uploadAll() {
    setIsUploading(true);
    for (let i = 0; i < rows.length; i++) {
      // skip rows already done
      if (progress[i] === "done") continue;
      // upload in sequence to avoid rate limits; you can implement concurrency later
      // update UI
      // small delay to allow UI to update progression
      // eslint-disable-next-line no-await-in-loop
      await uploadRow(i);
    }
    setIsUploading(false);
  }

  function previewImageList(row) {
    // collect image urls like server does
    const items = [];
    imageCols.forEach((col) => {
      if (row[col]) items.push(row[col]);
    });
    if (items.length === 0) {
      // fallback to any http in row values
      Object.values(row).forEach((v) => {
        if (v && typeof v === "string" && v.includes("http")) items.push(v);
      });
    }
    // split each item by separators
    const final = items.flatMap((it) => String(it).split(/[\|\n,;]+/).map(s => s.trim()).filter(Boolean));
    return Array.from(new Set(final));
  }

  function copyUploadedUrlsJoined() {
    // gather all uploadedUrls from results
    const parts = [];
    Object.values(results).forEach((r) => {
      if (r?.uploadedUrls) parts.push(r.uploadedUrls);
      else if (r?.created?.images) {
        const urls = (r.created.images || []).map((im) => im.src || "").filter(Boolean);
        if (urls.length) parts.push(urls.join(" | "));
      }
    });
    const joined = parts.join(" | ");
    navigator.clipboard.writeText(joined);
    alert("Copied imported image URLs (| separated)");
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">CSV → WooCommerce Bulk Importer</h2>

      <div className="mb-4">
        <input ref={fileRef} type="file" accept=".csv,text/csv" onChange={handleFile} />
        <button className="ml-2 px-3 py-1 bg-yellow-500 text-white rounded" onClick={dedupeRows}>
          Remove Duplicates
        </button>
      </div>

      <div className="mb-4">
        <strong>Detected image columns:</strong>
        <div className="flex gap-2 mt-2 flex-wrap">
          {imageCols.length ? (
            imageCols.map((c) => <span key={c} className="px-2 py-1 bg-gray-100 rounded">{c}</span>)
          ) : (
            <span className="text-sm text-gray-500">No image columns detected — the importer will try to auto-find URLs in each row.</span>
          )}
        </div>
      </div>

      <div className="mb-6 flex gap-2">
        <button className="px-4 py-2 bg-green-600 text-white rounded" onClick={uploadAll} disabled={!rows.length || isUploading}>
          {isUploading ? "Uploading..." : "Upload All"}
        </button>
        <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={copyUploadedUrlsJoined}>
          Copy | Separated Uploaded Image URLs
        </button>
      </div>

      <div>
        <p className="mb-2">{rows.length} rows loaded</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rows.map((row, idx) => (
            <div key={idx} className="border rounded p-3">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm font-medium">{row["Product Name"] || row.Product || row.name || "Untitled"}</div>
                  <div className="text-xs text-gray-500">{row.SKU || row.sku || ""}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm">{progress[idx]}</div>
                  <div className="flex gap-2 mt-1">
                    <button onClick={() => uploadRow(idx)} className="px-2 py-1 bg-indigo-600 text-white rounded text-xs">Upload</button>
                    <button onClick={() => removeRow(idx)} className="px-2 py-1 bg-red-500 text-white rounded text-xs">Remove</button>
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <strong>Images:</strong>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {previewImageList(row).map((img, i) => (
                    <div key={i} className="text-center text-xs">
                      <img src={img.trim().replace(/\s/g,"%20")} alt={`img-${i}`} className="w-full h-20 object-contain border bg-white" onError={(e)=>{e.target.style.opacity=0.4}}/>
                      <div className="mt-1 break-all text-[11px]">{img.split("/").pop()}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-3">
                {results[idx] && (
                  <div className="text-sm">
                    <strong>Result:</strong>
                    <pre className="text-xs bg-gray-50 p-2 rounded max-h-40 overflow-auto">{JSON.stringify(results[idx],null,2)}</pre>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
