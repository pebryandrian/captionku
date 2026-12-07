// Tipe bersama antara client dan server.

export type Category =
  | "kuliner"
  | "fashion"
  | "kecantikan"
  | "kerajinan"
  | "jasa"
  | "lainnya";

export type ContentType = "produk" | "postingan" | "endorse";

export type Platform = "instagram" | "tiktok" | "marketplace" | "whatsapp";

export type Tone = "santai" | "profesional" | "lucu" | "persuasif" | "islami";

export type Length = "short" | "medium" | "long";

export interface GenerateInput {
  contentType: ContentType;
  /** Nama produk, topik postingan, atau brand yang di-endorse. */
  productName: string;
  category: Category;
  details?: string;
  price?: string;
  target?: string;
  /** Khusus endorse: tambahkan tanda sponsor seperti #ad. */
  discloseAd: boolean;
  /** Foto (data URL). Tidak disimpan ke localStorage agar kuota tidak penuh. */
  image?: string;
  platform: Platform;
  tone: Tone;
  emoji: boolean;
  length: Length;
}

export interface Variation {
  text: string;
  hashtags: string[];
}

export interface HistoryEntry {
  id: string;
  createdAt: number;
  input: GenerateInput;
  variations: Variation[];
}
