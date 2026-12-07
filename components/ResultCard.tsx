"use client";

import { useEffect, useId, useRef, useState } from "react";
import { PhonePreview } from "@/components/PhonePreview";
import { Button, buttonStyles } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { QUICK_EDIT_SUGGESTIONS_BY_TYPE } from "@/lib/constants";
import { buildWhatsAppLink, composeCaption, formatCount, getCharacterInfo } from "@/lib/share";
import type { ContentType, Platform, Variation } from "@/types";

type EditPhase = "idle" | "editing" | "loading" | "preview";

interface Props {
  variation: Variation;
  index: number;
  disabled?: boolean;
  contentType: ContentType;
  platform: Platform;
  productName: string;
  image?: string;
  onApplyEdit: (index: number, next: Variation) => void;
  onRequestEdit: (
    index: number,
    instruction: string,
  ) => Promise<Variation | null>;
}

export function ResultCard({
  variation,
  index,
  disabled,
  contentType,
  platform,
  productName,
  image,
  onApplyEdit,
  onRequestEdit,
}: Props) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [phase, setPhase] = useState<EditPhase>("idle");
  const [instruction, setInstruction] = useState("");
  const [draft, setDraft] = useState<Variation | null>(null);
  const [editError, setEditError] = useState<string | null>(null);
  const [showPhone, setShowPhone] = useState(false);
  const inputId = useId();
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const charInfo = getCharacterInfo(variation, platform);

  // Fokus otomatis ke kotak instruksi saat panel edit terbuka (aksesibilitas keyboard).
  useEffect(() => {
    if (phase === "editing") inputRef.current?.focus();
  }, [phase]);

  async function copy(target: Variation = variation) {
    const fullText = composeCaption(target);
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      toast("Teks berhasil disalin.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("Gagal menyalin. Coba salin manual dengan menyeleksi teks.", "error");
    }
  }

  function openEditor() {
    setPhase("editing");
    setEditError(null);
  }

  function cancelEditor() {
    setPhase("idle");
    setInstruction("");
    setDraft(null);
    setEditError(null);
  }

  async function submitEdit() {
    if (instruction.trim().length < 3) {
      setEditError("Tulis dulu apa yang ingin diubah (minimal 3 karakter).");
      inputRef.current?.focus();
      return;
    }
    setEditError(null);
    setPhase("loading");
    const result = await onRequestEdit(index, instruction.trim());
    if (result) {
      setDraft(result);
      setPhase("preview");
    } else {
      // Permintaan gagal: kembalikan form agar pengguna bisa mencoba lagi.
      setPhase("editing");
      setEditError("Revisi belum berhasil. Coba lagi atau ubah instruksinya.");
    }
  }

  function applyDraft() {
    if (!draft) return;
    onApplyEdit(index, draft);
    toast("Revisi diterapkan.");
    setPhase("idle");
    setInstruction("");
    setDraft(null);
  }

  return (
    <article className="card flex h-full flex-col p-5">
      <header className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          Variasi {index + 1}
        </span>
        <div className="flex items-center gap-1">
          {phase === "idle" && (
            <>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowPhone(true)}
                disabled={disabled}
                aria-label={`Pratinjau variasi ${index + 1} di ponsel`}
              >
                Pratinjau
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={openEditor}
                disabled={disabled}
                aria-label={`Edit variasi ${index + 1}`}
              >
                Edit
              </Button>
            </>
          )}
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => copy()}
            disabled={disabled || phase === "loading"}
            aria-label={`Salin variasi ${index + 1}`}
          >
            {copied ? "✓ Tersalin" : "Salin"}
          </Button>
        </div>
      </header>

      {phase === "idle" && (
        <>
          <VariationBody variation={variation} />

          <div className="mt-auto pt-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span
                className={
                  charInfo.level === "over"
                    ? "font-medium text-red-600 dark:text-red-400"
                    : charInfo.level === "near"
                      ? "font-medium text-amber-600 dark:text-amber-400"
                      : "text-stone-500 dark:text-stone-400"
                }
              >
                {formatCount(charInfo.count)} / {formatCount(charInfo.max)} karakter
                {charInfo.level === "over" ? " · terlalu panjang" : charInfo.level === "near" ? " · hampir batas" : ""}
              </span>
              <a
                href={buildWhatsAppLink(composeCaption(variation))}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonStyles({ variant: "ghost", size: "sm", className: "!h-7 !px-2 !text-xs" })}
              >
                Kirim ke WhatsApp
              </a>
            </div>
          </div>
        </>
      )}

      {phase !== "idle" && (
        <div className="space-y-3">
          <EditPanel
            inputId={inputId}
            inputRef={inputRef}
            instruction={instruction}
            setInstruction={(value) => {
              setInstruction(value);
              if (editError) setEditError(null);
            }}
            suggestions={QUICK_EDIT_SUGGESTIONS_BY_TYPE[contentType]}
            loading={phase === "loading"}
            error={editError}
            onSubmit={submitEdit}
            onCancel={cancelEditor}
          />

          {phase === "loading" && (
            <div className="rounded-xl bg-stone-50 p-3 text-sm text-stone-500 dark:bg-stone-950 dark:text-stone-400">
              Sedang menulis ulang…
            </div>
          )}

          {phase === "preview" && draft && (
            <div className="space-y-3">
              <div className="rounded-xl border border-dashed border-brand-300 bg-brand-50/50 p-3 dark:border-brand-800 dark:bg-brand-950/20">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-brand-700 dark:text-brand-300">
                  Pratinjau revisi
                </p>
                <VariationBody variation={draft} compact />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" size="sm" onClick={applyDraft}>
                  Pakai hasil ini
                </Button>
                <Button type="button" variant="secondary" size="sm" onClick={() => copy(draft)}>
                  Salin
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={submitEdit}>
                  Coba lagi
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={cancelEditor}>
                  Batal
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {showPhone && (
        <PhonePreview
          variation={variation}
          platform={platform}
          productName={productName}
          image={image}
          onClose={() => setShowPhone(false)}
        />
      )}
    </article>
  );
}

function VariationBody({ variation, compact }: { variation: Variation; compact?: boolean }) {
  return (
    <>
      <p
        className={`whitespace-pre-wrap break-words leading-relaxed text-stone-700 dark:text-stone-200 ${
          compact ? "text-sm" : "text-[15px]"
        }`}
      >
        {variation.text}
      </p>
      {variation.hashtags.length > 0 && <HashtagList hashtags={variation.hashtags} className="mt-3" />}
    </>
  );
}

function HashtagList({ hashtags, className }: { hashtags: string[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className ?? ""}`} aria-label="Hashtag">
      {hashtags.map((tag) => (
        <li
          key={tag}
          className="rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-600 dark:bg-stone-800 dark:text-stone-300"
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}

interface EditPanelProps {
  inputId: string;
  inputRef: React.RefObject<HTMLTextAreaElement | null>;
  instruction: string;
  setInstruction: (value: string) => void;
  suggestions: readonly string[];
  loading: boolean;
  error: string | null;
  onSubmit: () => void;
  onCancel: () => void;
}

function EditPanel({
  inputId,
  inputRef,
  instruction,
  setInstruction,
  suggestions,
  loading,
  error,
  onSubmit,
  onCancel,
}: EditPanelProps) {
  const remaining = 200 - instruction.length;
  return (
    <div className="rounded-xl border border-stone-200 p-3 dark:border-stone-700">
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-stone-700 dark:text-stone-300">
        Apa yang ingin diubah?
      </label>
      <textarea
        ref={inputRef}
        id={inputId}
        rows={2}
        maxLength={200}
        value={instruction}
        onChange={(event) => setInstruction(event.target.value)}
        onKeyDown={(event) => {
          // Ctrl/Cmd + Enter untuk langsung kirim.
          if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
            event.preventDefault();
            onSubmit();
          }
        }}
        placeholder="Misal: lebih ramah untuk ibu-ibu, ajakan order lebih jelas"
        className="input resize-y text-sm"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${inputId}-error` : `${inputId}-hint`}
        disabled={loading}
      />
      <p id={`${inputId}-hint`} className="mt-1 text-right text-[11px] text-stone-400 dark:text-stone-500">
        {remaining} karakter tersisa · Ctrl+Enter untuk kirim
      </p>
      {error && (
        <p id={`${inputId}-error`} role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="mt-2 flex flex-wrap gap-1.5">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => setInstruction(suggestion)}
            disabled={loading}
            className="rounded-full border border-stone-200 px-2.5 py-1 text-[11px] text-stone-600 transition-colors hover:border-brand-400 hover:text-brand-700 disabled:opacity-50 dark:border-stone-700 dark:text-stone-300 dark:hover:border-brand-600 dark:hover:text-brand-300"
          >
            {suggestion}
          </button>
        ))}
      </div>

      <div className="mt-3 flex gap-2">
        <Button type="button" size="sm" onClick={onSubmit} loading={loading}>
          {loading ? "Menulis…" : "Revisi"}
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={loading}>
          Batal
        </Button>
      </div>
    </div>
  );
}
