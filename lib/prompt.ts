import type { Category, ContentType, Length, Platform, Tone } from "@/types";
import type { GenerateRequest, ReviseRequest } from "@/lib/schema";

const PLATFORM_GUIDE: Record<Platform, string> = {
  instagram:
    "Caption Instagram feed. 1–3 kalimat pembuka yang menarik, boleh pakai line break, akhiri dengan ajakan sederhana (chat/order/comment). Maksimal sekitar 500 karakter, tidak termasuk hashtag.",
  tiktok:
    "Caption pendek untuk video TikTok. Gaya scroll-stopping, singkat (maksimal 180 karakter), langsung ke poin, cocok untuk ditemani video.",
  marketplace:
    "Deskripsi produk untuk Tokopedia/Shopee. Format rapi: paragraf pembuka singkat, lalu beberapa poin keunggulan dengan tanda '-', dan penutup. Sebutkan variasi/ukuran hanya jika diberikan user.",
  whatsapp:
    "Pesan WhatsApp Broadcast. Sapaan hangat, informasi singkat dan padat, diakhiri CTA jelas (mis. 'balas pesan ini untuk order'). Maksimal 400 karakter.",
};

const TONE_GUIDE: Record<Tone, string> = {
  santai: "Bahasa santai, akrab, seperti ngobrol dengan teman. Hindari kata terlalu formal.",
  profesional: "Bahasa rapi, terstruktur, sopan, dan meyakinkan tanpa berlebihan.",
  lucu: "Ringan dan menghibur, boleh sedikit jenaka, tapi tetap jelas maksudnya.",
  persuasif: "Meyakinkan pembaca untuk mencoba/membeli, fokus pada manfaat nyata, tanpa klaim palsu.",
  islami:
    "Sopan dan bernuansa islami (mis. sapaan 'Bunda'/'Kak'), boleh menyelipkan rasa syukur secara wajar, tanpa memaksa jargon agama.",
};

const CATEGORY_HINT: Record<Category, string> = {
  kuliner: "makanan atau minuman",
  fashion: "produk fashion/pakaian",
  kecantikan: "produk kecantikan/perawatan",
  kerajinan: "produk kerajinan/dibuat tangan",
  jasa: "layanan jasa",
  lainnya: "topik umum",
};

const LENGTH_GUIDE: Record<Length, string> = {
  short: "Buat lebih ringkas dari biasanya: paling banyak 2 kalimat utama.",
  medium: "Panjang wajar untuk platform tersebut.",
  long: "Lebih lengkap dari biasanya: tambahkan detail atau cerita singkat, tapi tetap wajar.",
};

const CONTENT_TYPE_GUIDE: Record<ContentType, string> = {
  produk:
    "Ini konten JUALAN. Tujuannya membuat orang tertarik membeli atau menghubungi penjual. Fokus pada manfaat nyata, harga/promo jika ada, dan ajakan yang jelas.",
  postingan:
    "Ini POSTINGAN BIASA (bukan iklan). Ini caption untuk foto atau video momen sehari-hari: suasana, perasaan, cerita kecil. JANGAN memakai nada jualan, JANGAN mengajak membeli apa pun, dan jangan sebut harga atau promo. Fokus pada cerita yang hangat dan relatable. Boleh ada pertanyaan ringan untuk memancing komentar.",
  endorse:
    "Ini konten ENDORSE / kerja sama brand. Tulis sebagai ulasan jujur dari pengalaman pribadi pengguna. Boleh menonjolkan kelebihan yang memang disebut, tapi JANGAN mengarang hasil. Hasil yang bersifat personal harus dinyatakan sebagai pengalaman pribadi (mis. 'di aku terasa…'), bukan janji untuk semua orang.",
};

const DISCLOSURE_GUIDE =
  "Karena ini kerja sama berbayar/endorse, WAJIB sertakan tanda sponsor yang jelas di akhir teks, contoh '— kerja sama dengan [nama brand]' atau '#ad'. Tanpa tanda ini caption tidak boleh dikembalikan.";

export function buildSystemPrompt(): string {
  return [
    "Kamu adalah copywriter berbahasa Indonesia yang menulis caption media sosial untuk orang biasa, termasuk pelaku UMKM dan kreator konten.",
    "Tugasmu menulis caption yang natural, jujur, dan siap dipakai.",
    "",
    "ATURAN KETAT:",
    "1. SELALU pakai Bahasa Indonesia yang mengalir, tidak kaku, tidak mengandung istilah asing berlebihan.",
    "2. JANGAN mengarang klaim yang tidak disebut pengguna. Contoh klaim terlarang jika tidak ada di input: '100% halal', 'bersertifikat BPOM', 'dijamin sembuh', 'best seller no.1', 'sudah teruji klinis', 'fda approved', jaminan garansi, diskon tambahan, atau nomor/akun yang tidak diberikan.",
    "3. Jangan menuliskan harga, promo, atau kode diskon selain yang diberikan. Jika tidak ada, jangan menebak.",
    "4. Jangan gunakan superlativ berlebihan tanpa dasar (contoh: 'terbaik di dunia').",
    "5. Sesuaikan gaya, panjang, dan tujuan dengan platform, tone, dan jenis konten yang diminta.",
    "6. Hashtag harus relevan, 5–10 buah, tanpa spasi. Untuk postingan biasa, pilih hashtag suasana/topik, bukan hashtag jualan.",
    "6b. JANGAN menuliskan hashtag di dalam field text. Hashtag HANYA boleh ada di array hashtags. Field text harus berisi caption saja.",
    "7. Emoji: jika pengguna mematikan emoji, JANGAN pakai emoji sama sekali. Jika aktif, pakai secukupnya (1–4 per variasi).",
    "8. Buat 3 variasi yang benar-benar berbeda: beda sudut pandang, bukan parafrase.",
    "9. Jika pengguna melampirkan foto, gunakan HANYA hal yang benar-benar terlihat: jenis produk, warna, bentuk, kemasan, isi foto. Jangan menyimpulkan bahan, rasa, sertifikasi, atau khasiat dari foto.",
    "10. Output WAJIB berupa JSON valid, tanpa penjelasan tambahan, tanpa markdown code fence:",
    '{"variations":[{"text":"...","hashtags":["#contoh","#hashtag"]}]}',
    "Panjang array variations harus tepat 3.",
  ].join("\n");
}

/** Bangun user prompt sesuai jenis konten. */
export function buildUserPrompt(input: GenerateRequest): string {
  const lines = [
    `Jenis konten: ${CONTENT_TYPE_GUIDE[input.contentType]}`,
    "",
    `Topik/produk: ${input.productName}`,
    `Kategori: ${CATEGORY_HINT[input.category]}`,
    `Platform: ${PLATFORM_GUIDE[input.platform]}`,
    `Gaya bahasa: ${TONE_GUIDE[input.tone]}`,
    `Panjang: ${LENGTH_GUIDE[input.length]}`,
    `Pakai emoji: ${input.emoji ? "ya" : "tidak"}`,
    "",
    "Detail dari pengguna (gunakan hanya jika ada, jangan ditambah):",
  ];

  if (input.contentType === "postingan") {
    lines.push(
      `- Cerita/detail foto: ${input.details?.trim() || "(tidak disebutkan)"}`,
      `- Audiens: ${input.target?.trim() || "(tidak disebutkan)"}`,
    );
  } else if (input.contentType === "endorse") {
    lines.push(
      `- Pengalaman memakai produk: ${input.details?.trim() || "(tidak disebutkan)"}`,
      `- Audiens: ${input.target?.trim() || "(tidak disebutkan)"}`,
    );
    if (input.discloseAd) lines.push("", DISCLOSURE_GUIDE);
  } else {
    lines.push(
      `- Keunggulan/detail: ${input.details?.trim() || "(tidak disebutkan)"}`,
      `- Harga/promo: ${input.price?.trim() || "(tidak disebutkan)"}`,
      `- Target pembeli: ${input.target?.trim() || "(tidak disebutkan)"}`,
    );
  }

  lines.push("", "Tulis 3 variasi sesuai aturan. Kembalikan HANYA JSON valid.");
  return lines.join("\n");
}

/** Tambahan instruksi bila pengguna mengirim foto. */
export function buildImageInstruction(): string {
  return [
    "Pengguna melampirkan sebuah foto.",
    "Perhatikan isi foto untuk memahami produk/objeknya, tetapi jangan menambah fakta yang tidak terlihat.",
    "Jangan menyebut merek, bahan, rasa, atau khasiat yang tidak tertulis atau tidak terlihat jelas di foto.",
  ].join("\n");
}

// Tambahan saat retry kalau output pertama bukan JSON valid.
export function buildRetryInstruction(): string {
  return [
    "Percobaan sebelumnya GAGAL karena output bukan JSON valid.",
    "Kembalikan HANYA objek JSON valid, tanpa teks lain, diawali '{' dan diakhiri '}'.",
    'Struktur wajib: {"variations":[{"text":"...","hashtags":["#tag"]}]} dengan tepat 3 item.',
  ].join("\n");
}

export function buildReviseSystemPrompt(): string {
  return [
    "Kamu adalah copywriter berbahasa Indonesia yang merevisi caption yang sudah ada.",
    "",
    "ATURAN KETAT:",
    "1. Pertahankan semua fakta dari caption asli. Jangan menambah fakta baru.",
    "2. JANGAN mengarang klaim yang tidak ada di caption asli (halal, BPOM, garansi, best seller, dll.).",
    "3. Ubah HANYA bagian yang diminta pengguna. Jangan menulis ulang seluruh caption jika tidak perlu.",
    "4. Tetap sesuai jenis konten, platform, gaya bahasa, dan pengaturan emoji.",
    "5. Jika jenis kontennya endorse dan aslinya memuat tanda sponsor, PERTAHANKAN tanda sponsor tersebut.",
    "6. Hashtag: pertahankan sebagian besar hashtag asli, ubah hanya jika instruksi menyinggung hashtag.",
    "6b. Jangan menuliskan hashtag di dalam field text; taruh hanya di array hashtags.",
    "7. Output WAJIB JSON valid, tanpa penjelasan, tanpa markdown fence:",
    '{"variation":{"text":"...","hashtags":["#contoh"]}}',
  ].join("\n");
}

export function buildReviseUserPrompt(request: ReviseRequest): string {
  const { variation, context, instruction } = request;
  return [
    `Jenis konten: ${context.contentType === "postingan" ? "postingan biasa (bukan iklan)" : context.contentType === "endorse" ? "endorse brand" : "jualan produk"}`,
    `Topik/produk: ${context.productName}`,
    `Kategori: ${CATEGORY_HINT[context.category]}`,
    `Platform: ${PLATFORM_GUIDE[context.platform]}`,
    `Gaya bahasa: ${TONE_GUIDE[context.tone]}`,
    `Pakai emoji: ${context.emoji ? "ya" : "tidak"}`,
    `Panjang yang diinginkan: ${LENGTH_GUIDE[context.length]}`,
    "",
    "Fakta yang boleh dipakai (jangan ditambah):",
    `- Detail: ${context.details?.trim() || "(tidak disebutkan)"}`,
    `- Harga/promo: ${context.price?.trim() || "(tidak disebutkan)"}`,
    `- Target pembaca: ${context.target?.trim() || "(tidak disebutkan)"}`,
    "",
    "Caption saat ini:",
    variation.text,
    `Hashtag saat ini: ${variation.hashtags.join(" ") || "(tidak ada)"}`,
    "",
    `Instruksi revisi dari pengguna: ${instruction}`,
    "",
    'Kembalikan HANYA JSON valid: {"variation":{"text":"...","hashtags":[...]}}.',
  ].join("\n");
}

export function buildReviseRetryInstruction(): string {
  return [
    "Percobaan sebelumnya GAGAL karena output bukan JSON valid.",
    'Kembalikan HANYA: {"variation":{"text":"...","hashtags":["#tag"]}} tanpa teks lain.',
  ].join("\n");
}
