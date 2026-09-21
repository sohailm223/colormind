const filenameFromDisposition = (value) => {
  const match = /filename\*?=(?:UTF-8''|")?([^";]+)/i.exec(value || "");
  return match ? decodeURIComponent(match[1].replace(/"/g, "")) : "";
};

const filenameFromUrl = (value) => {
  try {
    const url = new URL(value);
    return decodeURIComponent(url.pathname.split("/").filter(Boolean).pop() || "remote-image.jpg");
  } catch {
    return "remote-image.jpg";
  }
};

export async function imageUrlToFile(url) {
  const response = await fetch("/api/image-from-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Could not import this image URL.");
  }

  const blob = await response.blob();
  const filename =
    filenameFromDisposition(response.headers.get("content-disposition")) ||
    filenameFromUrl(url);

  return new File([blob], filename, {
    type: blob.type || response.headers.get("content-type") || "image/jpeg",
    lastModified: Date.now(),
  });
}
