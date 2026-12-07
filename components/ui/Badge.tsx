import { cn } from "@/lib/utils";

type Tone = "brand" | "neutral" | "success" | "error";

const tones: Record<Tone, string> = {
  brand: "bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300",
  neutral: "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300",
  success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
  error: "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
