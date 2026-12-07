import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Part } from "@google/generative-ai";
import {
  aiOutputSchema,
  generateRequestSchema,
  reviseOutputSchema,
  reviseRequestSchema,
} from "@/lib/schema";
import type { AiOutput, ReviseRequest } from "@/lib/schema";
import {
  buildImageInstruction,
  buildRetryInstruction,
  buildReviseRetryInstruction,
  buildReviseSystemPrompt,
  buildReviseUserPrompt,
  buildSystemPrompt,
  buildUserPrompt,
} from "@/lib/prompt";
import { splitDataUrl } from "@/lib/image";
import type { Variation } from "@/types";

const DEFAULT_MODEL = "gemini-3.5-flash";
// Dicoba berurutan saat model utama kelebihan beban (503) atau timeout.
const FALLBACK_MODELS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
const TIMEOUT_MS = 25_000;
const FALLBACK_TIMEOUT_MS = 15_000;

export class AiServiceError extends Error {
  constructor(
    message: string,
    public readonly code:
      | "not_configured"
      | "timeout"
      | "invalid_output"
      | "overloaded"
      | "provider_error",
  ) {
    super(message);
    this.name = "AiServiceError";
  }
}

const globalForAI = globalThis as unknown as { genAI?: GoogleGenerativeAI };

function getClient(): GoogleGenerativeAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new AiServiceError(
      "Layanan AI belum dikonfigurasi. Pemilik situs perlu mengisi GEMINI_API_KEY.",
      "not_configured",
    );
  }
  // Reuse client antar request (dev hot-reload aman karena disimpan di globalThis).
  if (!globalForAI.genAI) {
    globalForAI.genAI = new GoogleGenerativeAI(apiKey);
  }
  return globalForAI.genAI;
}

/** Ambil blok JSON pertama dari respons yang mungkin dibungkus markdown/code fence. */
function extractJson(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Tidak ada objek JSON pada respons AI.");
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () =>
        reject(
          new AiServiceError(
            "Layanan AI terlalu lama merespons. Coba lagi sebentar lagi.",
            "timeout",
          ),
        ),
      ms,
    );
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/** Model utama dari env, lalu fallback. Deduplikasi bila env sama dengan fallback. */
function getModelChain(): string[] {
  const primary = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  return [...new Set([primary, ...FALLBACK_MODELS])];
}

/** True bila error berasal dari kapasitas provider (aman untuk dicoba di model lain). */
function isOverloaded(error: unknown): boolean {
  if (error instanceof AiServiceError) return error.code === "timeout";
  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : JSON.stringify(error);
  return /503|429|high demand|overloaded|unavailable|fetch failed|ECONNRESET|aborted/i.test(message);
}

async function callOnce(
  modelName: string,
  systemPrompt: string,
  content: string,
  timeoutMs: number,
  image?: string,
) {
  const genAI = getClient();
  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: systemPrompt,
    generationConfig: {
      temperature: 0.9,
      // 4096 memberi ruang agar JSON 3 variasi tidak terpotong (penyebab parse gagal).
      maxOutputTokens: 4096,
      responseMimeType: "application/json",
    },
  });

  // Gemini menerima teks dan gambar sekaligus dalam satu array part.
  const parts: Part[] = [{ text: content }];
  if (image) {
    const { mimeType, data } = splitDataUrl(image);
    parts.push({ inlineData: { mimeType, data } });
  }

  const result = await withTimeout(model.generateContent(parts), timeoutMs);
  return result.response.text();
}

async function callModel(
  systemPrompt: string,
  prompt: string,
  extraInstruction?: string,
  image?: string,
): Promise<string> {
  const content = extraInstruction ? `${prompt}\n\n${extraInstruction}` : prompt;
  const chain = getModelChain();
  let lastError: unknown = null;

  for (const [index, modelName] of chain.entries()) {
    // Model pertama diberi waktu lebih longgar, fallback lebih ketat agar total tidak terlalu lama.
    const timeout = index === 0 ? TIMEOUT_MS : FALLBACK_TIMEOUT_MS;
    try {
      return await callOnce(modelName, systemPrompt, content, timeout, image);
    } catch (error) {
      lastError = error;
      const next = chain[index + 1];
      if (!next || !isOverloaded(error)) break;
      console.warn(`[ai] ${modelName} sedang bermasalah, mencoba ${next}…`);
    }
  }

  if (lastError instanceof AiServiceError) throw lastError;
  console.error("[ai] Semua model gagal:", lastError);
  throw new AiServiceError(
    "Layanan AI sedang ramai atau menunggu terlalu lama. Coba lagi beberapa saat lagi.",
    "overloaded",
  );
}

function parseOutput(raw: string): AiOutput {
  const parsed = aiOutputSchema.safeParse(extractJson(raw));
  if (!parsed.success) {
    throw new Error(`Output AI tidak sesuai skema: ${parsed.error.message}`);
  }
  return parsed.data;
}

function parseVariation(raw: string): Variation {
  const parsed = reviseOutputSchema.safeParse(extractJson(raw));
  if (!parsed.success) {
    throw new Error(`Output revisi tidak sesuai skema: ${parsed.error.message}`);
  }
  return parsed.data.variation;
}

export async function generateCaptions(
  request: Parameters<typeof buildUserPrompt>[0],
): Promise<AiOutput> {
  // Validasi ulang di sini agar fungsi ini aman dipakai di luar route handler.
  const input = generateRequestSchema.parse(request);
  const systemPrompt = buildSystemPrompt();
  const basePrompt = input.image
    ? `${buildUserPrompt(input)}\n\n${buildImageInstruction()}`
    : buildUserPrompt(input);

  const firstRaw = await callModel(systemPrompt, basePrompt, undefined, input.image);
  try {
    return parseOutput(firstRaw);
  } catch (firstError) {
    console.warn("[ai] Parse gagal, mencoba ulang sekali:", (firstError as Error).message);
  }

  const retryRaw = await callModel(systemPrompt, basePrompt, buildRetryInstruction(), input.image);
  try {
    return parseOutput(retryRaw);
  } catch {
    throw new AiServiceError(
      "Hasil AI tidak bisa dibaca dengan benar. Silakan coba lagi dengan detail yang sedikit berbeda.",
      "invalid_output",
    );
  }
}

/** Revisi satu variasi sesuai instruksi bebas pengguna. */
export async function reviseVariation(request: ReviseRequest): Promise<Variation> {
  const input = reviseRequestSchema.parse(request);
  const systemPrompt = buildReviseSystemPrompt();
  const basePrompt = buildReviseUserPrompt(input);

  const firstRaw = await callModel(systemPrompt, basePrompt);
  try {
    return parseVariation(firstRaw);
  } catch (firstError) {
    console.warn("[ai] Revisi parse gagal, mencoba ulang sekali:", (firstError as Error).message);
  }

  const retryRaw = await callModel(systemPrompt, basePrompt, buildReviseRetryInstruction());
  try {
    return parseVariation(retryRaw);
  } catch {
    throw new AiServiceError(
      "Revisi gagal dibaca dengan benar. Coba tulis instruksi yang lebih singkat.",
      "invalid_output",
    );
  }
}
