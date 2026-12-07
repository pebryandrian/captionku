"use client";

import { useCallback, useEffect, useState } from "react";
import { Footer } from "@/components/Footer";
import { GeneratorForm } from "@/components/GeneratorForm";
import { HistoryPanel } from "@/components/HistoryPanel";
import { ResultsPanel } from "@/components/ResultsPanel";
import { ThemeToggle } from "@/components/ThemeToggle";
import { ToastProvider } from "@/components/ui/Toast";
import { addHistoryEntry, clearHistory, loadHistory, removeHistoryEntry } from "@/lib/history";
import type { GenerateInput, HistoryEntry, Length, Variation } from "@/types";

export default function HomePage() {
  return (
    <ToastProvider>
      <HomeContent />
    </ToastProvider>
  );
}

function HomeContent() {
  const [input, setInput] = useState<GenerateInput | null>(null);
  const [variations, setVariations] = useState<Variation[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Muat riwayat hanya di client (localStorage tidak tersedia saat SSR).
  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const requestCaptions = useCallback(async (payload: GenerateInput) => {
    setLoading(true);
    setError(null);
    // Simpan input sebelum request agar panel hasil (dan pesan error) tetap muncul walau gagal.
    setInput(payload);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          data && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Terjadi kesalahan. Silakan coba lagi.";
        throw new Error(message);
      }

      if (
        !data ||
        typeof data !== "object" ||
        !("variations" in data) ||
        !Array.isArray(data.variations)
      ) {
        throw new Error("Respons tidak dikenali. Silakan coba lagi.");
      }

      const result = data.variations as Variation[];
      setVariations(result);

      const entry: HistoryEntry = {
        id:
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : String(Date.now()),
        createdAt: Date.now(),
        input: payload,
        variations: result,
      };
      setHistory(addHistoryEntry(entry));

      // Gulir ke hasil agar pengguna langsung melihat keluaran (terutama di HP).
      window.setTimeout(() => {
        document.getElementById("hasil")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan. Silakan coba lagi.");
      // Gulir ke hasil juga saat gagal, supaya pesan error langsung terlihat (terutama di HP).
      scrollToResults();
    } finally {
      setLoading(false);
    }
  }, []);

  function scrollToResults() {
    window.setTimeout(() => {
      document.getElementById("hasil")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
  }

  function handleSubmit(nextInput: GenerateInput) {
    setVariations(null);
    void requestCaptions(nextInput);
  }

  function handleRegenerate(length: Length) {
    if (!input || loading) return;
    void requestCaptions({ ...input, length });
  }

  // Revisi satu variasi. Mengembalikan null jika gagal (kartu akan menampilkan pesan).
  const handleRequestEdit = useCallback(
    async (index: number, instruction: string): Promise<Variation | null> => {
      if (!input || !variations) return null;
      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "revise",
            instruction,
            variation: variations[index],
            // Foto tidak perlu dikirim ulang saat revisi: caption sudah ada.
            context: { ...input, image: undefined },
          }),
        });
        const data: unknown = await response.json().catch(() => null);
        if (!response.ok || !data || typeof data !== "object" || !("variation" in data)) {
          return null;
        }
        return data.variation as Variation;
      } catch {
        return null;
      }
    },
    [input, variations],
  );

  function handleApplyEdit(index: number, next: Variation) {
    setVariations((prev) => {
      if (!prev) return prev;
      const updated = prev.map((variation, i) => (i === index ? next : variation));
      // Sinkronkan ke entri riwayat teratas milik hasil yang sedang tampil.
      if (input) {
        const latest = loadHistory()[0];
        if (latest && latest.input.productName === input.productName) {
          setHistory(addHistoryEntry({ ...latest, variations: updated, createdAt: Date.now() }));
        }
      }
      return updated;
    });
  }

  function handleRetry() {
    if (!input) return;
    void requestCaptions(input);
  }

  function handleRemoveHistory(id: string) {
    setHistory(removeHistoryEntry(id));
  }

  function handleClearHistory() {
    setHistory(clearHistory());
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-stone-200/70 bg-white/80 backdrop-blur dark:border-stone-800/70 dark:bg-stone-950/80">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <a href="#" className="flex items-center gap-2 font-bold text-stone-900 dark:text-stone-50">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white">
              ✍️
            </span>
            CaptionKu
          </a>
          <div className="flex items-center gap-3">
            <a
              href="#hasil"
              className="hidden text-sm font-medium text-stone-600 hover:text-stone-900 sm:inline dark:text-stone-300 dark:hover:text-white"
            >
              Hasil
            </a>
            <a
              href="#riwayat"
              className="hidden text-sm font-medium text-stone-600 hover:text-stone-900 sm:inline dark:text-stone-300 dark:hover:text-white"
            >
              Riwayat
            </a>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-5xl px-4 pb-10">
        <section className="py-12 text-center sm:py-16">
          <p className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
            <span aria-hidden="true">🇮🇩</span> Gratis untuk coba-coba
          </p>
          <h1 className="mx-auto max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-stone-900 sm:text-5xl dark:text-white">
            Bikin caption apa pun <span className="text-brand-600 dark:text-brand-400">tanpa pusing</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base text-stone-600 sm:text-lg dark:text-stone-300">
            Jualan produk, postingan harian, atau ulasan endorse. Pilih jenisnya, isi sebentar, dapat 3
            variasi caption siap pakai.
          </p>
        </section>

        <div className="grid gap-8">
          <GeneratorForm onSubmit={handleSubmit} loading={loading} serverError={error} />

          <ResultsPanel
            variations={variations}
            loading={loading}
            error={error}
            contentType={input?.contentType ?? "produk"}
            platform={input?.platform ?? "instagram"}
            productName={input?.productName ?? ""}
            image={input?.image}
            onRegenerate={handleRegenerate}
            onRetry={handleRetry}
            onRequestEdit={handleRequestEdit}
            onApplyEdit={handleApplyEdit}
          />

          <HistoryPanel entries={history} onRemove={handleRemoveHistory} onClear={handleClearHistory} />
        </div>
      </main>

      <Footer />
    </div>
  );
}


