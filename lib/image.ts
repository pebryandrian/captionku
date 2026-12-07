// Utilitas foto: kompres di browser sebelum dikirim agar payload kecil.
// Data URL base64 dipakai supaya tidak perlu storage/upload terpisah.

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // batas file asli
const MAX_DIMENSION = 1024; // sisi terpanjang setelah dikompres
const JPEG_QUALITY = 0.82;

export interface ImagePayload {
  mimeType: string;
  data: string;
}

export function splitDataUrl(dataUrl: string): ImagePayload {
  const match = dataUrl.match(/^data:(image\/[a-z+]+);base64,(.+)$/i);
  if (!match) throw new Error("Format foto tidak dikenali.");
  return { mimeType: match[1], data: match[2] };
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Gagal membaca file foto."));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Foto tidak bisa dibuka. Coba file lain."));
    image.src = src;
  });
}

/**
 * Baca file foto, perkecil, lalu kembalikan data URL JPEG.
 * Mengembalikan null bila browser tidak mendukung canvas.
 */
export async function compressImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("File yang dipilih bukan gambar.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Ukuran foto maksimal 8 MB. Coba foto lain.");
  }

  const original = await readAsDataUrl(file);
  const image = await loadImage(original);

  const scale = Math.min(1, MAX_DIMENSION / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));

  const context = canvas.getContext("2d");
  if (!context) return original;

  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
}
