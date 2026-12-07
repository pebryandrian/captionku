import type { Platform } from "@/types";
import { PLATFORM_OPTIONS } from "@/lib/constants";

interface Props {
  selected: Platform;
  onChange: (platform: Platform) => void;
}

// Radio grup berbentuk kartu. Menggunakan input radio asli agar navigasi keyboard (arrow keys) bekerja.
export function PlatformPicker({ selected, onChange }: Props) {
  return (
    <fieldset>
      <legend className="label">Jenis hasil</legend>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {PLATFORM_OPTIONS.map((option) => {
          const active = selected === option.value;
          return (
            <label
              key={option.value}
              className={`cursor-pointer rounded-xl border px-3 py-2.5 text-center transition-colors ${
                active
                  ? "border-brand-500 bg-brand-50 text-brand-800 dark:border-brand-500 dark:bg-brand-950/50 dark:text-brand-200"
                  : "border-stone-300 bg-white hover:border-stone-400 dark:border-stone-700 dark:bg-stone-900 dark:hover:border-stone-600"
              }`}
            >
              <input
                type="radio"
                name="platform"
                value={option.value}
                checked={active}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span className="block text-sm font-medium">{option.label}</span>
              <span className="mt-0.5 block text-[11px] text-stone-500 dark:text-stone-400">
                {option.hint}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
