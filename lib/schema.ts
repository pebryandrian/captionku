import { z } from "zod";
import { LIMITS } from "@/lib/constants";

// Bagian yang sama untuk generate dan revise, agar tidak duplikat.
export const contentMetaSchema = z.object({
  contentType: z.enum(["produk", "postingan", "endorse"]).default("produk"),
  productName: z
    .string()
    .trim()
    .min(3, "Nama produk/topik minimal 3 karakter.")
    .max(LIMITS.productNameMax, `Nama produk/topik maksimal ${LIMITS.productNameMax} karakter.`),
  category: z.enum(["kuliner", "fashion", "kecantikan", "kerajinan", "jasa", "lainnya"]),
  details: z.string().trim().max(LIMITS.detailsMax).optional().default(""),
  price: z.string().trim().max(LIMITS.priceMax).optional().default(""),
  target: z.string().trim().max(LIMITS.targetMax).optional().default(""),
  discloseAd: z.boolean().optional().default(false),
});

// Validasi request dari client.
export const generateRequestSchema = contentMetaSchema.extend({
  // Data URL foto dari browser; opsional dan sudah dikompres di sisi client.
  image: z
    .string()
    .max(3_000_000, "Foto terlalu besar. Coba foto dengan ukuran lebih kecil.")
    .regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, "Format foto tidak didukung.")
    .optional(),
  platform: z.enum(["instagram", "tiktok", "marketplace", "whatsapp"]),
  tone: z.enum(["santai", "profesional", "lucu", "persuasif", "islami"]),
  emoji: z.boolean(),
  length: z.enum(["short", "medium", "long"]),
});

export type GenerateRequest = z.infer<typeof generateRequestSchema>;

/** Konteks tanpa opsi platform/panjang; dipakai saat merevisi satu variasi. */
export const reviseRequestSchema = z.object({
  mode: z.literal("revise"),
  instruction: z
    .string()
    .trim()
    .min(3, "Tulis dulu apa yang ingin diubah (minimal 3 karakter).")
    .max(200, "Instruksi maksimal 200 karakter."),
  variation: z.object({
    text: z.string().trim().min(10).max(3000),
    hashtags: z.array(z.string().max(60)).max(12),
  }),
  context: generateRequestSchema,
});

export type ReviseRequest = z.infer<typeof reviseRequestSchema>;

// Request ke /api/generate: generate baru atau revisi satu variasi.
export const apiRequestSchema = z.union([
  generateRequestSchema.extend({ mode: z.literal("generate").optional() }),
  reviseRequestSchema,
]);

export type ApiRequest = z.infer<typeof apiRequestSchema>;

// Validasi output AI. Hashtag boleh kosong, tapi variasi wajib 3.
// Hashtag boleh memakai karakter seperti "#tips&trik" ataupun hasthtag bahasa.
const hashtagsSchema = z
  .array(z.string().trim().min(2).max(60))
  .max(12)
  .default([])
  .transform((tags) =>
    tags
      .map((t) => t.replace(/\s+/g, ""))
      .filter((t) => t.replace("#", "").length > 0)
      .map((t) => (t.startsWith("#") ? t : `#${t}`)),
  );

/**
 * AI kadang menaruh hashtag di akhir caption sekaligus di array hashtags.
 * Buang baris yang isinya murni hashtag, lalu buang ekor hashtag pada baris terakhir.
 */
function stripInlineHashtags(raw: string): string {
  const lines = raw.split("\n");
  const kept = lines.filter((line) => {
    const trimmed = line.trim();
    if (!trimmed) return true;
    // Baris dianggap "deretan hashtag" bila semua katanya diawali '#'.
    const words = trimmed.split(/\s+/);
    return !words.every((word) => word.startsWith("#"));
  });

  // Buang deretan hashtag di ujung baris terakhir, mis. "Yuk order! #kopi #promo".
  for (let i = kept.length - 1; i >= 0; i--) {
    const line = kept[i];
    if (!line.trim()) continue;
    const stripped = line.replace(/(\s*#[^\s#]+)+\s*$/, "").trimEnd();
    if (stripped !== line.trimEnd()) {
      // Hanya ubah bila masih ada kalimat tersisa.
      if (stripped.length > 0) kept[i] = stripped;
    }
    break;
  }

  const cleaned = kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return cleaned.length >= 10 ? cleaned : raw.trim();
}

export const variationSchema = z.object({
  text: z
    .string()
    .trim()
    .min(10, "Teks variasi terlalu pendek.")
    .transform(stripInlineHashtags),
  hashtags: hashtagsSchema,
});

export const aiOutputSchema = z.object({
  variations: z.array(variationSchema).length(3, "AI harus menghasilkan tepat 3 variasi."),
});

// Bentuk output untuk mode revisi satu variasi.
export const reviseOutputSchema = z.object({
  variation: variationSchema,
});

export type AiOutput = z.infer<typeof aiOutputSchema>;
