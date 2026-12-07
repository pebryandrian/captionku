"use client";

import { Button } from "@/components/ui/Button";
import { ResultCard } from "@/components/ResultCard";
import { ResultSkeleton } from "@/components/ui/Skeleton";
import { LENGTH_OPTIONS } from "@/lib/constants";
import type { ContentType, Length, Platform, Variation } from "@/types";

interface Props {
  variations: Variation[] | null;
  loading: boolean;
  error: string | null;
  contentType: ContentType;
  platform: Platform;
  productName: string;
  image?: string;
  onRegenerate: (length: Length) => void;
  onRetry: () => void;
  onRequestEdit: (index: number, instruction: string) => Promise<Variation | null>;
  onApplyEdit: (index: number, next: Variation) => void;
}

export function ResultsPanel({
  variations,
  loading,
  error,
  contentType,
  platform,
  productName,
  image,
  onRegenerate,
  onRetry,
  onRequestEdit,
  onApplyEdit,
}: Props) {
  // Section selalu ada di DOM agar anchor #hasil bisa digulir kapan pun,
  // termasuk saat dibuka langsung dari URL sebelum ada permintaan.
  const hasOutput = Boolean(variations?.length) || loading || Boolean(error);

  return (
    <section id="hasil" aria-labelledby="hasil-title" className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="hasil-title" className="text-lg font-semibold text-stone-900 dark:text-stone-50">
            Hasil caption
          </h2>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            {hasOutput
              ? "Pilih yang paling cocok, salin, atau edit sesuai selera."
              : "Belum ada hasil. Isi form di atas lalu tekan “Buat caption”."}
          </p>
        </div>

        {variations && hasOutput && !loading && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Ubah hasil">
            {LENGTH_OPTIONS.map((option) => (
              <Button
                key={option.value}
                type="button"
                variant={option.value === "medium" ? "primary" : "secondary"}
                size="sm"
                onClick={() => onRegenerate(option.value)}
              >
                {option.value === "medium" ? "↻ " : ""}
                {option.label}
              </Button>
            ))}
          </div>
        )}
      </div>

      {error && !loading && (
        <div
          role="alert"
          className="mb-4 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
        >
          <p>{error}</p>
          <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
            Coba lagi
          </Button>
        </div>
      )}

      {loading && (
        <>
          <p className="sr-only" role="status">
            Sedang membuat caption, mohon tunggu.
          </p>
          <div className="grid gap-4 md:grid-cols-3" aria-hidden="true">
            <ResultSkeleton />
            <ResultSkeleton />
            <ResultSkeleton />
          </div>
        </>
      )}

      {!loading && variations && variations.length > 0 && (
        <div className="grid animate-fade-up gap-4 md:grid-cols-3">
          {variations.map((variation, index) => (
            <ResultCard
              key={`${index}-${variation.text.slice(0, 24)}`}
              variation={variation}
              index={index}
              contentType={contentType}
              platform={platform}
              productName={productName}
              image={image}
              onRequestEdit={onRequestEdit}
              onApplyEdit={onApplyEdit}
            />
          ))}
        </div>
      )}
    </section>
  );
}
