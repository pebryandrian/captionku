"use client";

import { useEffect, useRef } from "react";
import { PLATFORM_OPTIONS } from "@/lib/constants";
import { composeCaption } from "@/lib/share";
import type { Platform, Variation } from "@/types";

interface Props {
  variation: Variation;
  platform: Platform;
  productName: string;
  image?: string;
  onClose: () => void;
}

/**
 * Pratinjau caption di dalam bingkai ponsel, supaya pengguna bisa membayangkan
 * hasilnya sebelum diposting. Ditutup dengan Escape atau klik latar.
 */
export function PhonePreview({ variation, platform, productName, image, onClose }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    // Cegah halaman di belakang ikut tergulir saat modal terbuka.
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  const platformLabel = PLATFORM_OPTIONS.find((p) => p.value === platform)?.label ?? "Instagram";
  const handle = "@tokokamu";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau caption di ponsel"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[360px]">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-medium text-white">{platformLabel} · pratinjau</p>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-lg bg-white/15 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/25"
          >
            Tutup
          </button>
        </div>

        {/* Bingkai ponsel */}
        <div className="overflow-hidden rounded-[2rem] border-[6px] border-stone-800 bg-white shadow-2xl dark:border-stone-700">
          <div className="flex items-center justify-center bg-stone-900 py-1.5">
            <span className="h-1.5 w-16 rounded-full bg-stone-700" aria-hidden="true" />
          </div>

          <div className="max-h-[70vh] overflow-y-auto">
            {/* Kepala postingan */}
            <div className="flex items-center gap-2.5 px-3 py-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-amber-400 via-rose-500 to-purple-600 text-[10px] font-bold text-white">
                TK
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-stone-900">{handle}</p>
                <p className="text-[11px] text-stone-500">Jakarta</p>
              </div>
              <span className="text-stone-400" aria-hidden="true">
                •••
              </span>
            </div>

            {/* Media */}
            <div className="aspect-square w-full bg-stone-100">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt={`Foto ${productName}`} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-brand-100 to-brand-200 text-brand-800">
                  <span className="text-3xl" aria-hidden="true">
                    🖼️
                  </span>
                  <p className="px-6 text-center text-xs font-medium">{productName}</p>
                  <p className="text-[10px] text-brand-700/70">Belum ada foto</p>
                </div>
              )}
            </div>

            {/* Aksi */}
            <div className="flex items-center gap-3 px-3 py-2 text-stone-800">
              <HeartIcon />
              <CommentIcon />
              <SendIcon />
              <span className="ml-auto">
                <BookmarkIcon />
              </span>
            </div>

            {/* Caption */}
            <div className="px-3 pb-4">
              <p className="whitespace-pre-wrap break-words text-[12.5px] leading-relaxed text-stone-800">
                <span className="mr-1 font-semibold">{handle}</span>
                {variation.text}
              </p>
              {variation.hashtags.length > 0 && (
                <p className="mt-1.5 break-words text-[12.5px] leading-relaxed text-sky-700">
                  {variation.hashtags.join(" ")}
                </p>
              )}
              <p className="mt-2 text-[10px] uppercase text-stone-400">Baru saja</p>
            </div>
          </div>
        </div>

        <p className="mt-3 text-center text-xs text-white/70">
          Gambaran kasar. Tampilan asli bisa berbeda.
        </p>
      </div>
    </div>
  );
}

function HeartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 21s-7-4.6-7-9.5A4.5 4.5 0 0 1 12 8a4.5 4.5 0 0 1 7 3.5C19 16.4 12 21 12 21z" />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H8l-4 3v-4.2A8.5 8.5 0 1 1 21 11.5z" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
    </svg>
  );
}

function BookmarkIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </svg>
  );
}
