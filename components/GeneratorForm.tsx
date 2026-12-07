"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, describedBy } from "@/components/ui/Field";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { PlatformPicker } from "@/components/ui/PlatformPicker";
import { Toggle } from "@/components/ui/Toggle";
import {
  CATEGORY_OPTIONS,
  CONTENT_TYPE_COPY,
  CONTENT_TYPE_OPTIONS,
  EXAMPLE_INPUTS,
  LIMITS,
  TONE_OPTIONS,
} from "@/lib/constants";
import type { Category, ContentType, GenerateInput, Platform, Tone } from "@/types";

interface Props {
  onSubmit: (input: GenerateInput) => void;
  loading: boolean;
  serverError?: string | null;
}

const DEFAULT_FORM = {
  contentType: "produk" as ContentType,
  productName: "",
  category: "kuliner" as Category,
  details: "",
  price: "",
  target: "",
  discloseAd: true,
  image: null as string | null,
  platform: "instagram" as Platform,
  tone: "santai" as Tone,
  emoji: true,
};

export function GeneratorForm({ onSubmit, loading, serverError }: Props) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [error, setError] = useState<string | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const copy = CONTENT_TYPE_COPY[form.contentType];

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function changeContentType(next: ContentType) {
    setForm((prev) => ({ ...prev, contentType: next }));
    setError(null);
  }

  function fillExample() {
    const example = EXAMPLE_INPUTS[form.contentType];
    setForm((prev) => ({ ...prev, ...example }));
    setError(null);
    titleInputRef.current?.focus();
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const name = form.productName.trim();
    // Dengan foto, nama boleh kosong: AI membaca produknya dari gambar.
    if (name.length < 3 && !form.image) {
      setError(`${copy.titleField} minimal 3 karakter, atau lampirkan foto.`);
      titleInputRef.current?.focus();
      return;
    }
    setError(null);
    onSubmit({
      contentType: form.contentType,
      productName: name.length >= 3 ? name : "produk pada foto",
      category: form.category,
      details: form.details.trim(),
      // Harga hanya relevan untuk jualan produk.
      price: copy.showPrice ? form.price.trim() : "",
      target: form.target.trim(),
      discloseAd: copy.showDisclosure ? form.discloseAd : false,
      image: form.image ?? undefined,
      platform: form.platform,
      tone: form.tone,
      emoji: form.emoji,
      length: "medium",
    });
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 sm:p-7" noValidate>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50">Mau menulis apa?</h2>
          <p className="text-sm text-stone-500 dark:text-stone-400">
            Pilih jenisnya dulu, form akan menyesuaikan sendiri.
          </p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={fillExample} disabled={loading}>
          ✨ Coba contoh
        </Button>
      </div>

      {/* Pilih jenis konten: menentukan label dan field yang tampil */}
      <fieldset className="mb-6">
        <legend className="label">Jenis konten</legend>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {CONTENT_TYPE_OPTIONS.map((option) => {
            const active = form.contentType === option.value;
            return (
              <label
                key={option.value}
                className={`cursor-pointer rounded-xl border px-3.5 py-3 transition-colors ${
                  active
                    ? "border-brand-500 bg-brand-50 dark:border-brand-500 dark:bg-brand-950/50"
                    : "border-stone-300 hover:border-stone-400 dark:border-stone-700 dark:hover:border-stone-600"
                }`}
              >
                <input
                  type="radio"
                  name="contentType"
                  value={option.value}
                  checked={active}
                  onChange={() => changeContentType(option.value)}
                  className="sr-only"
                />
                <span
                  className={`block text-sm font-medium ${
                    active ? "text-brand-800 dark:text-brand-200" : "text-stone-800 dark:text-stone-200"
                  }`}
                >
                  {option.label}
                </span>
                <span className="mt-0.5 block text-[11px] text-stone-500 dark:text-stone-400">
                  {option.hint}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="productName"
          label={copy.titleField}
          error={error ?? undefined}
          optional={Boolean(form.image)}
          className="sm:col-span-2"
        >
          <input
            ref={titleInputRef}
            id="productName"
            name="productName"
            type="text"
            required={!form.image}
            maxLength={LIMITS.productNameMax}
            value={form.productName}
            onChange={(event) => {
              update("productName", event.target.value);
              if (error) setError(null);
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "productName-error" : undefined}
            placeholder={form.image ? "Boleh dikosongkan, AI membaca dari foto" : copy.titlePlaceholder}
            className="input"
            autoComplete="off"
          />
        </Field>

        <div className="sm:col-span-2">
          <ImageUpload
            value={form.image}
            onChange={(dataUrl) => update("image", dataUrl)}
            disabled={loading}
            label={copy.imageField}
            hint={copy.imageHint}
          />
        </div>

        <Field id="category" label="Kategori">
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={(event) => update("category", event.target.value as Category)}
            className="input"
          >
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>

        <Field id="target" label={copy.targetField} optional>
          <input
            id="target"
            name="target"
            type="text"
            maxLength={LIMITS.targetMax}
            value={form.target}
            onChange={(event) => update("target", event.target.value)}
            placeholder={copy.targetPlaceholder}
            className="input"
            autoComplete="off"
          />
        </Field>

        <Field id="details" label={copy.detailsField} optional className="sm:col-span-2">
          <textarea
            id="details"
            name="details"
            rows={4}
            maxLength={LIMITS.detailsMax}
            value={form.details}
            onChange={(event) => update("details", event.target.value)}
            placeholder={copy.detailsPlaceholder}
            className="input resize-y"
          />
        </Field>

        {copy.showPrice && (
          <Field id="price" label={copy.priceField} optional hint="Contoh: Rp18.000, promo beli 2 gratis 1" className="sm:col-span-2">
            <input
              id="price"
              name="price"
              type="text"
              maxLength={LIMITS.priceMax}
              value={form.price}
              onChange={(event) => update("price", event.target.value)}
              aria-describedby={describedBy("price", "hint")}
              placeholder={copy.pricePlaceholder}
              className="input"
              autoComplete="off"
            />
          </Field>
        )}

        {copy.showDisclosure && (
          <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-3.5 sm:col-span-2 dark:border-brand-900 dark:bg-brand-950/30">
            <Toggle
              id="discloseAd"
              label="Sertakan tanda sponsor"
              description="Menambahkan '— kerja sama dengan brand' di akhir caption. Sebaiknya tetap aktif."
              checked={form.discloseAd}
              onChange={(checked) => update("discloseAd", checked)}
            />
          </div>
        )}

        <div className="sm:col-span-2">
          <PlatformPicker selected={form.platform} onChange={(value) => update("platform", value)} />
        </div>

        <fieldset>
          <legend className="label">Gaya bahasa</legend>
          <div className="flex flex-wrap gap-2">
            {TONE_OPTIONS.map((option) => {
              const active = form.tone === option.value;
              return (
                <label
                  key={option.value}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-sm transition-colors ${
                    active
                      ? "border-brand-500 bg-brand-50 font-medium text-brand-800 dark:border-brand-500 dark:bg-brand-950/50 dark:text-brand-200"
                      : "border-stone-300 text-stone-600 hover:border-stone-400 dark:border-stone-700 dark:text-stone-300 dark:hover:border-stone-600"
                  }`}
                >
                  <input
                    type="radio"
                    name="tone"
                    value={option.value}
                    checked={active}
                    onChange={() => update("tone", option.value)}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex items-end">
          <div className="w-full rounded-xl border border-stone-200 p-3.5 dark:border-stone-700">
            <Toggle
              id="emoji"
              label="Pakai emoji"
              description="Matikan untuk teks yang lebih formal."
              checked={form.emoji}
              onChange={(checked) => update("emoji", checked)}
            />
          </div>
        </div>
      </div>

      <div className="mt-7 flex flex-col gap-2">
        <Button type="submit" size="lg" loading={loading} className="w-full sm:w-auto sm:min-w-[240px]">
          {loading ? "Sedang menulis…" : "Buat caption ✨"}
        </Button>
        {serverError && !loading ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {serverError}
          </p>
        ) : (
          <p className="text-xs text-stone-500 dark:text-stone-400">Hasil akan muncul di bawah form ini.</p>
        )}
      </div>
    </form>
  );
}
