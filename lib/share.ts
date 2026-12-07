import { PLATFORM_LIMITS } from "@/lib/constants";
import type { Platform, Variation } from "@/types";

/** Teks lengkap yang siap tempel: caption + hashtag. */
export function composeCaption(variation: Variation): string {
  return variation.hashtags.length > 0
    ? `${variation.text}\n\n${variation.hashtags.join(" ")}`
    : variation.text;
}

/** Tautan wa.me untuk mengirim caption ke WhatsApp. */
export function buildWhatsAppLink(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export interface CharacterInfo {
  count: number;
  max: number;
  note: string;
  level: "safe" | "near" | "over";
}

export function getCharacterInfo(variation: Variation, platform: Platform): CharacterInfo {
  const { max, note } = PLATFORM_LIMITS[platform];
  const count = composeCaption(variation).length;
  const level = count > max ? "over" : count > max * 0.9 ? "near" : "safe";
  return { count, max, note, level };
}

export function formatCount(value: number): string {
  return value.toLocaleString("id-ID");
}
