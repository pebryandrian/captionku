import type { Category, ContentType, Length, Platform, Tone } from "@/types";

// Semua opsi dropdown terpusat di sini agar form dan validasi selalu sinkron.

export const CATEGORY_OPTIONS: ReadonlyArray<{ value: Category; label: string }> = [
  { value: "kuliner", label: "Kuliner" },
  { value: "fashion", label: "Fashion" },
  { value: "kecantikan", label: "Kecantikan" },
  { value: "kerajinan", label: "Kerajinan" },
  { value: "jasa", label: "Jasa" },
  { value: "lainnya", label: "Lainnya" },
];

export const PLATFORM_OPTIONS: ReadonlyArray<{
  value: Platform;
  label: string;
  hint: string;
}> = [
  { value: "instagram", label: "Caption Instagram", hint: "Feed & carousel" },
  { value: "tiktok", label: "Caption TikTok", hint: "Video pendek" },
  { value: "marketplace", label: "Deskripsi Marketplace", hint: "Tokopedia / Shopee" },
  { value: "whatsapp", label: "WhatsApp Broadcast", hint: "Pesan ke pelanggan" },
];

export const TONE_OPTIONS: ReadonlyArray<{ value: Tone; label: string }> = [
  { value: "santai", label: "Santai" },
  { value: "profesional", label: "Profesional" },
  { value: "lucu", label: "Lucu" },
  { value: "persuasif", label: "Persuasif" },
  { value: "islami", label: "Islami / Sopan" },
];

export const LENGTH_OPTIONS: ReadonlyArray<{ value: Length; label: string }> = [
  { value: "short", label: "Lebih pendek" },
  { value: "medium", label: "Buat ulang" },
  { value: "long", label: "Lebih panjang" },
];

// Teks field berubah mengikuti jenis konten yang dipilih.
export interface ContentTypeCopy {
  label: string;
  hint: string;
  titleField: string;
  titlePlaceholder: string;
  detailsField: string;
  detailsPlaceholder: string;
  priceField: string;
  pricePlaceholder: string;
  targetField: string;
  targetPlaceholder: string;
  imageField: string;
  imageHint: string;
  showPrice: boolean;
  showDisclosure: boolean;
}

export const CONTENT_TYPE_OPTIONS: ReadonlyArray<{
  value: ContentType;
  label: string;
  hint: string;
}> = [
  { value: "produk", label: "Jualan produk", hint: "Warung, toko online, kafe" },
  { value: "postingan", label: "Postingan biasa", hint: "Foto harian, cerita, momen" },
  { value: "endorse", label: "Endorse / kerja sama", hint: "Ulasan brand berbayar" },
];

export const CONTENT_TYPE_COPY: Record<ContentType, ContentTypeCopy> = {
  produk: {
    label: "Jualan produk",
    hint: "Caption untuk menjual produk atau jasa",
    titleField: "Nama produk",
    titlePlaceholder: "Misal: Kopi Susu Gula Aren",
    detailsField: "Keunggulan / detail produk",
    detailsPlaceholder:
      "Bahan, rasa, ukuran, cara pakai, cerita singkat. Semakin jelas, hasil makin pas.",
    priceField: "Harga & promo",
    pricePlaceholder: "Rp25.000, diskon 20% minggu ini",
    targetField: "Target pembeli",
    targetPlaceholder: "Mahasiswa, pekerja kantoran…",
    imageField: "Foto produk",
    imageHint: "Opsional. AI akan membaca isi foto untuk melengkapi caption.",
    showPrice: true,
    showDisclosure: false,
  },
  postingan: {
    label: "Postingan biasa",
    hint: "Caption untuk foto atau video sehari-hari",
    titleField: "Tentang apa fotonya?",
    titlePlaceholder: "Misal: Senja di Pantai Parangtritis",
    detailsField: "Cerita atau detail di balik foto",
    detailsPlaceholder:
      "Suasana, perasaan, orang yang ikut, momen lucu, atau hal yang ingin disampaikan.",
    priceField: "",
    pricePlaceholder: "",
    targetField: "Siapa yang kamu ajak bicara?",
    targetPlaceholder: "Teman-teman, followers, keluarga…",
    imageField: "Foto yang mau diposting",
    imageHint: "Opsional. AI membaca suasana foto untuk membantu menulis.",
    showPrice: false,
    showDisclosure: false,
  },
  endorse: {
    label: "Endorse / kerja sama",
    hint: "Caption ulasan untuk brand yang bekerja sama",
    titleField: "Brand & produk yang di-endorse",
    titlePlaceholder: "Misal: Somethinc Niacinamide Serum",
    detailsField: "Pengalamanmu memakai produk ini",
    detailsPlaceholder:
      "Sudah berapa lama dipakai, teksturnya, hasil yang kamu rasakan, apa yang paling kamu suka.",
    priceField: "",
    pricePlaceholder: "",
    targetField: "Audiens yang kamu sasar",
    targetPlaceholder: "Anak kuliahan, new mom, pekerja kantoran…",
    imageField: "Foto produk yang di-endorse",
    imageHint: "Opsional. AI akan menyebut hal yang terlihat di foto, tanpa mengarang klaim.",
    showPrice: false,
    showDisclosure: true,
  },
};

// Data contoh, satu set per jenis konten.
export const EXAMPLE_INPUTS: Record<
  ContentType,
  Pick<
    import("@/types").GenerateInput,
    "productName" | "category" | "details" | "price" | "target" | "discloseAd"
  >
> = {
  produk: {
    productName: "Kopi Susu Gula Aren",
    category: "kuliner",
    details:
      "Dibuat dari biji kopi robusta lokal Lampung, dipadukan susu fresh milk dan gula aren asli. Disajikan dingin, cocok diminum siang hari. Bisa request less sugar.",
    price: "Rp18.000 per cup, beli 2 gratis 1 setiap hari Jumat",
    target: "anak muda dan mahasiswa sekitar kampus",
    discloseAd: false,
  },
  postingan: {
    productName: "Sentuhan sore di Pantai Parangtritis",
    category: "lainnya",
    details:
      "Sore tadi langitnya oranye banget, ombaknya tenang, dan anginnya sejuk. Sambil duduk di pasir aku mikir betapa banyak hal kecil yang layak disyukuri.",
    price: "",
    target: "teman-teman yang suka travel dan healing",
    discloseAd: false,
  },
  endorse: {
    productName: "Somethinc Niacinamide Serum",
    category: "kecantikan",
    details:
      "Sudah pakai sekitar 3 minggu. Teksturnya ringan, tidak lengket, cepat meresap. Bekas jerawat di pipi mulai memudar, tapi penting diingat hasil tiap orang beda-beda.",
    price: "",
    target: "anak kuliahan yang punya masalah jerawat",
    discloseAd: true,
  },
};

/** Contoh lama; dipertahankan untuk kompatibilitas. */
export const EXAMPLE_INPUT = EXAMPLE_INPUTS.produk;

export const LIMITS = {
  productNameMax: 100,
  detailsMax: 600,
  priceMax: 200,
  targetMax: 120,
  historyMax: 20,
  rateLimitPerHour: 10,
} as const;

// Batas karakter resmi/umum per platform, dipakai untuk indikator di kartu hasil.
export const PLATFORM_LIMITS: Record<Platform, { max: number; note: string }> = {
  instagram: { max: 2200, note: "Batas caption Instagram" },
  tiktok: { max: 2200, note: "Batas caption TikTok" },
  marketplace: { max: 5000, note: "Batas deskripsi marketplace" },
  whatsapp: { max: 1000, note: "Agar pesan tidak terpotong" },
};

// Instruksi cepat untuk merevisi satu variasi; user tetap bisa menulis sendiri.
export const QUICK_EDIT_SUGGESTIONS_BY_TYPE: Record<ContentType, readonly string[]> = {
  produk: [
    "Lebih ramah untuk ibu-ibu",
    "Buat ajakan order lebih jelas",
    "Hilangkan kata lebay",
    "Tekankan soal promo",
    "Sebut pelanggan bisa DM",
  ],
  postingan: [
    "Lebih puitis dan tenang",
    "Tambahkan cerita singkat",
    "Buat lebih lucu dan santai",
    "Tambahkan pertanyaan untuk followers",
    "Lebih singkat saja",
  ],
  endorse: [
    "Lebih jujur dan tidak berlebihan",
    "Tekankan pengalaman pribadi",
    "Sebutkan kapan mulai dipakai",
    "Tetap pertahankan tanda sponsor",
    "Lebih santai seperti cerita teman",
  ],
} as const;

/** Daftar lama; dipertahankan untuk kompatibilitas. */
export const QUICK_EDIT_SUGGESTIONS = QUICK_EDIT_SUGGESTIONS_BY_TYPE.produk;
