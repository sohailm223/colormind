import { useState } from "react";

export default function WooUploader({ selectedProducts }) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({});
  const [logs, setLogs] = useState([]);

  const log = (msg) => setLogs((prev) => [...prev, msg]);

  const handleUpload = async () => {
    setUploading(true);
    setLogs([]);
    let completed = 0;

    for (let i = 0; i < selectedProducts.length; i++) {
      const product = selectedProducts[i];
      const totalImages = product.images?.length || 0;
      let doneImages = 0;

      // progress initializer
      setProgress((p) => ({
        ...p,
        [product.sku]: { done: 0, total: totalImages, status: "Uploading..." },
      }));

      try {
        // upload product (with event tracking)
        const res = await fetch("/api/upload-to-woocommerce", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            product,
            onImageUpload: (count) => {
              doneImages = count;
              setProgress((p) => ({
                ...p,
                [product.sku]: {
                  done: doneImages,
                  total: totalImages,
                  status: `Uploading (${doneImages}/${totalImages})`,
                },
              }));
            },
          }),
        });

        const data = await res.json();
        if (data.success) {
          completed++;
          setProgress((p) => ({
            ...p,
            [product.sku]: {
              done: totalImages,
              total: totalImages,
              status: `✅ Done (${totalImages}/${totalImages})`,
            },
          }));
          log(`✅ Uploaded: ${product.name}`);
        } else {
          log(`❌ Failed: ${product.name} (${data.error})`);
        }
      } catch (err) {
        log(`⚠️ Error: ${product.name} (${err.message})`);
      }
    }

    setUploading(false);
    log(`🎉 All uploads complete (${completed}/${selectedProducts.length})`);
  };

  return (
    <div className="p-6 border rounded-xl bg-white shadow-md">
      <h2 className="text-lg font-bold mb-3">WooCommerce Bulk Uploader</h2>
      <button
        onClick={handleUpload}
        disabled={uploading}
        className={`px-4 py-2 rounded ${
          uploading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
        } text-white`}
      >
        {uploading ? "Uploading..." : "Upload Selected"}
      </button>

      <div className="mt-5 space-y-3">
        {selectedProducts.map((p) => (
          <div key={p.sku} className="flex items-center justify-between">
            <div>
              <span className="font-medium">{p.name}</span>
              <div className="text-sm text-gray-600">{p.sku}</div>
            </div>
            <div className="flex items-center gap-2">
              <progress
                value={progress[p.sku]?.done || 0}
                max={progress[p.sku]?.total || 1}
                className="w-24"
              />
              <span className="text-sm text-gray-700 w-32">
                {progress[p.sku]?.status || "Waiting"}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 border-t pt-3 text-sm text-gray-700 h-40 overflow-auto bg-gray-50 p-2 rounded">
        {logs.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </div>
  );
}
