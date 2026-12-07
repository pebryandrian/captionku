"use client";

import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { compressImage } from "@/lib/image";

interface Props {
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  disabled?: boolean;
  label: string;
  hint: string;
}

/**
 * Input foto dengan pratinjau. Foto dikompres di browser sebelum dikirim,
 * sehingga payload ke server tetap kecil.
 */
export function ImageUpload({ value, onChange, disabled, label, hint }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    setProcessing(true);
    try {
      const dataUrl = await compressImage(file);
      onChange(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Foto gagal diproses.");
      onChange(null);
    } finally {
      setProcessing(false);
      // Reset agar file yang sama bisa dipilih ulang.
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function clear() {
    onChange(null);
    setError(null);
  }

  return (
    <div>
      <span className="label">{label}</span>

      {value ? (
        <div className="flex items-start gap-3 rounded-xl border border-stone-200 p-3 dark:border-stone-700">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Pratinjau foto yang diunggah"
            className="h-20 w-20 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-stone-700 dark:text-stone-200">Foto siap dipakai</p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              AI akan membaca isi foto ini saat menulis caption.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => inputRef.current?.click()} disabled={disabled}>
                Ganti foto
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={clear} disabled={disabled}>
                Hapus
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!disabled) void handleFile(event.dataTransfer.files?.[0]);
          }}
          className={`rounded-xl border border-dashed p-4 transition-colors ${
            dragging
              ? "border-brand-500 bg-brand-50/60 dark:bg-brand-950/30"
              : "border-stone-300 dark:border-stone-700"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p id={hintId} className="text-xs text-stone-500 dark:text-stone-400">
              {hint} Maksimal 8 MB, format JPG/PNG.
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              loading={processing}
              onClick={() => inputRef.current?.click()}
              disabled={disabled}
            >
              {processing ? "Memproses…" : "Pilih foto"}
            </Button>
          </div>
        </div>
      )}

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(event) => void handleFile(event.target.files?.[0])}
        aria-describedby={error ? `${hintId} ${errorId}` : hintId}
        aria-invalid={error ? true : undefined}
        disabled={disabled}
        tabIndex={-1}
      />

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
