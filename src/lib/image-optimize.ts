/**
 * Client-side image resizer & JPEG compressor to keep prescription uploads fast
 * and minimize Gemini multimodal input token usage while preserving label text clarity.
 */
export async function optimizePrescriptionImage(
  file: File,
  maxDimension = 1024,
  quality = 0.82
): Promise<{ dataUrl: string; mimeType: string }> {
  const originalDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Could not read image file."));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });

  // Skip canvas compression if already small (< 180 KB) and standard JPEG/PNG/WEBP
  if (
    file.size <= 180 * 1024 &&
    ["image/jpeg", "image/png", "image/webp"].includes(file.type)
  ) {
    return { dataUrl: originalDataUrl, mimeType: file.type };
  }

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Image decode failed"));
      image.src = originalDataUrl;
    });

    const { naturalWidth: w, naturalHeight: h } = img;
    if (!w || !h) {
      return { dataUrl: originalDataUrl, mimeType: file.type || "image/jpeg" };
    }

    const scale = Math.min(1, maxDimension / Math.max(w, h));
    const targetW = Math.max(1, Math.round(w * scale));
    const targetH = Math.max(1, Math.round(h * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { dataUrl: originalDataUrl, mimeType: file.type || "image/jpeg" };
    }

    // White background prevents transparent PNGs from turning black in JPEG
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const compressedDataUrl = canvas.toDataURL("image/jpeg", quality);
    // Use compressed only if it actually reduced payload size
    if (compressedDataUrl.length < originalDataUrl.length) {
      return { dataUrl: compressedDataUrl, mimeType: "image/jpeg" };
    }

    return { dataUrl: originalDataUrl, mimeType: file.type || "image/jpeg" };
  } catch {
    return { dataUrl: originalDataUrl, mimeType: file.type || "image/jpeg" };
  }
}
