import { NextResponse } from "next/server";
import { AiServiceError, generateCaptions, reviseVariation } from "@/lib/ai";
import { LIMITS } from "@/lib/constants";
import { checkRateLimit } from "@/lib/rate-limit";
import { apiRequestSchema } from "@/lib/schema";
import { getClientIp } from "@/lib/utils";

// Node runtime diperlukan karena memakai SDK Google Generative AI.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rate = checkRateLimit(ip, LIMITS.rateLimitPerHour);

  if (!rate.allowed) {
    const retryAfter = Math.max(1, Math.ceil((rate.resetAt - Date.now()) / 1000));
    return NextResponse.json(
      {
        error:
          "Kamu sudah mencapai batas 10 permintaan per jam. Coba lagi sebentar lagi ya.",
      },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400 },
    );
  }

  const parsed = apiRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Data yang dikirim belum lengkap.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const headers = { "X-RateLimit-Remaining": String(rate.remaining) };

    if (parsed.data.mode === "revise") {
      const variation = await reviseVariation(parsed.data);
      return NextResponse.json({ variation }, { headers });
    }

    const result = await generateCaptions(parsed.data);
    return NextResponse.json(result, { headers });
  } catch (error) {
    if (error instanceof AiServiceError) {
      const status =
        error.code === "not_configured"
          ? 503
          : error.code === "timeout" || error.code === "overloaded"
            ? 504
            : 502;
      return NextResponse.json({ error: error.message }, { status });
    }
    console.error("[api/generate] error tak terduga:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan tak terduga. Silakan coba lagi." },
      { status: 500 },
    );
  }
}
