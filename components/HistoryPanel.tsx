"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  CONTENT_TYPE_OPTIONS,
  PLATFORM_OPTIONS,
  TONE_OPTIONS,
} from "@/lib/constants";
import { formatTimeAgo } from "@/lib/utils";
import type { HistoryEntry } from "@/types";

interface Props {
  entries: HistoryEntry[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function HistoryPanel({ entries, onRemove, onClear }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (entries.length === 0) {
    return (
      <section id="riwayat" aria-labelledby="riwayat-title" className="scroll-mt-24">
        <h2 id="riwayat-title" className="mb-1 text-lg font-semibold text-stone-900 dark:text-stone-50">
          Riwayat
        </h2>
        <p className="text-sm text-stone-500 dark:text-stone-400">
          Hasil yang kamu buat akan tersimpan di browser ini (maksimal 20 item).
        </p>
      </section>
    );
  }

  return (
    <section id="riwayat" aria-labelledby="riwayat-title" className="scroll-mt-24">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 id="riwayat-title" className="text-lg font-semibold text-stone-900 dark:text-stone-50">
            Riwayat
          </h2>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            {entries.length} hasil tersimpan di browser ini.
          </p>
        </div>
        <Button type="button" variant="danger" size="sm" onClick={onClear}>
          Hapus semua
        </Button>
      </div>

      <ul className="space-y-2.5">
        {entries.map((entry) => {
          const platform = PLATFORM_OPTIONS.find((p) => p.value === entry.input.platform);
          const tone = TONE_OPTIONS.find((t) => t.value === entry.input.tone);
          // Entri lama dari sebelum fitur jenis konten tidak punya contentType.
          const type = CONTENT_TYPE_OPTIONS.find(
            (t) => t.value === (entry.input.contentType ?? "produk"),
          );
          const isOpen = openId === entry.id;
          return (
            <li key={entry.id} className="card overflow-hidden">
              <div className="flex items-center justify-between gap-3 p-4">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : entry.id)}
                  aria-expanded={isOpen}
                  aria-controls={`history-${entry.id}`}
                  className="flex-1 text-left"
                >
                  <p className="font-medium text-stone-900 dark:text-stone-100">{entry.input.productName}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
                    <span>{type?.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{platform?.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tone?.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatTimeAgo(entry.createdAt)}</span>
                  </p>
                </button>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setOpenId(isOpen ? null : entry.id)}
                    aria-label={isOpen ? `Tutup ${entry.input.productName}` : `Buka ${entry.input.productName}`}
                  >
                    {isOpen ? "Tutup" : "Lihat"}
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => onRemove(entry.id)}
                    aria-label={`Hapus ${entry.input.productName}`}
                  >
                    Hapus
                  </Button>
                </div>
              </div>

              {isOpen && (
                <div id={`history-${entry.id}`} className="space-y-3 border-t border-stone-200 p-4 dark:border-stone-800">
                  {entry.variations.map((variation, index) => (
                    <div key={index} className="rounded-lg bg-stone-50 p-3 dark:bg-stone-950">
                      <div className="mb-1.5">
                        <Badge tone="brand">Variasi {index + 1}</Badge>
                      </div>
                      <p className="whitespace-pre-wrap text-sm text-stone-700 dark:text-stone-300">
                        {variation.text}
                      </p>
                      {variation.hashtags.length > 0 && (
                        <p className="mt-2 text-xs text-brand-700 dark:text-brand-300">
                          {variation.hashtags.join(" ")}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
